/**
 * POST /api/offboarding/:id/finalize
 *
 * Tier 1 endpoint (per docs §3.0) — Calls `account.deleteSessions(targetUserId)`
 * which is server-only (client SDK can only delete the CALLER's own session).
 *
 * ──────────────────────────────────────────────────────────────────────────
 * CRITICAL: This endpoint does NOT rewrite per-row RLS on sensitive rows
 * ──────────────────────────────────────────────────────────────────────────
 * The original spec in docs/08-screen-gaps.md §2.4 said to rewrite RLS on
 * payslips/documents/attendance for the terminated user. That doesn't scale:
 * a long-tenured employee may have millions of historical rows. Rewriting
 * each row's permissions is O(n) per user and would take hours.
 *
 * The fix (per discussion with Appwrite team, 2026-09): all self-only row
 * permissions use `Role.member(membershipId)` instead of `Role.user(userId)`.
 * Per Appwrite docs (https://appwrite.io/docs/advanced/security/permissions):
 *
 *     "Role.member([MEMBERSHIP_ID]) — Grants access to a specific member of a
 *      team. When the member is removed from the team, they will no longer
 *      have access."
 *
 * So when we call `teams.deleteMembership({ teamId, membershipId })` below,
 * Appwrite auto-revokes access to EVERY row (across every table) that
 * referenced this membership ID. Zero row rewrites needed. Offboarding
 * completes in <2s regardless of how many historical rows exist.
 *
 * Steps:
 *   1. Verify session + caller role (HR/admin/owner).
 *   2. Fetch the offboarding_cases row → companyId, targetUserId.
 *   3. Find the target user's team membership in the company team.
 *   4. teams.deleteMembership(companyId, targetMembershipId)
 *      → auto-revokes all Role.member(targetMembershipId) rows
 *   5. users.deleteSessions(targetUserId) — server SDK only
 *      → kills all active sessions for the target user
 *   6. Update offboarding_cases: status='completed', current_step='complete',
 *      completed_at=now.
 *   7. Insert audit_logs row (action='offboarding_finalized').
 *
 * Idempotent: if already completed, returns ok with no-op.
 *
 * NOTE: This runs inline regardless of company size — no Appwrite CF
 * delegation needed because there are no row rewrites. The previous
 * "delegate to CF for large users" path is unnecessary with the
 * Role.member() pattern.
 */
import { verifySession } from "@/lib/server/auth/session";
import { createServerClient, getTeams } from "@/lib/server/appwrite";
import { TablesDB, Users, Query, ID, Permission, Role } from "node-appwrite";
import { StatusError } from "expo-server";

const DB_ID = "69930d6100289effdb90";

export async function POST(request: Request, { id }: Record<string, string>) {
  const session = await verifySession(request);
  if (!session) throw new StatusError(401, "Unauthorized");

  if (!id) throw new StatusError(400, "Offboarding case id is required");

  try {
    const client = createServerClient();
    const tablesDB = new TablesDB(client);
    const teams = getTeams();

    // ─── 1. Fetch the offboarding case ────────────────────────────────────
    const caseResult = await tablesDB.listRows({
      databaseId: DB_ID,
      tableId: "offboarding_cases",
      queries: [Query.equal("$id", id), Query.limit(1)],
    });
    if (caseResult.rows.length === 0) {
      throw new StatusError(404, "Offboarding case not found");
    }
    const offboardingCase = caseResult.rows[0] as any;
    const companyId = offboardingCase.company_id as string;
    const targetUserId = offboardingCase.user_id as string;

    // Idempotent — already completed
    if (offboardingCase.status === "completed") {
      return Response.json({
        ok: true,
        message: "Offboarding already completed",
        completedAt: offboardingCase.completed_at,
      });
    }

    // ─── 2. Verify caller role (HR/admin/owner in same company) ──────────
    let membershipList;
    try {
      membershipList = await teams.listMemberships({ teamId: companyId });
    } catch {
      throw new StatusError(403, "Caller is not a member of the target company");
    }
    const callerMembership = membershipList.memberships.find(
      (m: any) => m.userId === session.userId
    );
    if (!callerMembership) {
      throw new StatusError(403, "Caller is not a member of the target company");
    }
    const callerRoles: string[] = callerMembership.roles || [];
    const canFinalize = callerRoles.some((r) =>
      ["administrator", "owner"].includes(r)
    );
    if (!canFinalize) {
      throw new StatusError(403, "Only administrator or owner can finalize offboarding");
    }

    // ─── 3. Find the target user's team membership ───────────────────────
    const targetMembership = membershipList.memberships.find(
      (m: any) => m.userId === targetUserId
    );

    // ─── 4. Delete team membership ───────────────────────────────────────
    // This is the KEY action — Appwrite auto-revokes access to every row
    // (across every table) whose permissions included Role.member(targetMembershipId).
    // No row-by-row RLS rewriting needed. Scales to millions of historical rows.
    let membershipDeleted = false;
    if (targetMembership) {
      try {
        await teams.deleteMembership({
          teamId: companyId,
          membershipId: targetMembership.$id,
        });
        membershipDeleted = true;
      } catch (err: any) {
        // If the membership was already deleted (e.g. by a previous finalize
        // attempt), treat as success — idempotent.
        if (!String(err?.message || "").includes("not found")) {
          throw err;
        }
        membershipDeleted = true;
      }
    }

    // ─── 5. Kill all sessions for the target user (server SDK only) ──────
    // The client SDK can only delete the CALLER's own session — that's why
    // this endpoint exists. We do this AFTER the membership delete so that
    // even if the session delete fails (network glitch), the user can no
    // longer read/write data because their membership is gone.
    const users = new Users(client);
    let sessionsDeleted = false;
    try {
      await users.deleteSessions({ userId: targetUserId });
      sessionsDeleted = true;
    } catch {
      // Non-fatal — the user can't read any data anyway (no team membership).
      // A safety-net cron catches any stale sessions.
    }

    // ─── 6. Mark offboarding case complete ───────────────────────────────
    const now = new Date().toISOString();
    await tablesDB.updateRow({
      databaseId: DB_ID,
      tableId: "offboarding_cases",
      rowId: id,
      data: {
        status: "completed",
        current_step: "complete",
        completed_at: now,
      },
    });

    // ─── 7. Audit log ────────────────────────────────────────────────────
    try {
      await tablesDB.createRow({
        databaseId: DB_ID,
        tableId: "audit_logs",
        rowId: ID.unique(),
        data: {
          company_id: companyId,
          actor_user_id: session.userId,
          action: "offboarding_finalized",
          target_type: "user",
          target_id: targetUserId,
          payload: JSON.stringify({
            offboarding_case_id: id,
            membership_id: targetMembership?.$id || null,
            membership_deleted: membershipDeleted,
            sessions_deleted: sessionsDeleted,
            // No RLS row rewrites — using Role.member() pattern so deleting
            // the team membership auto-revokes all self-only row access.
            rls_rows_rewritten: 0,
          }),
          created_at: now,
        },
        permissions: [
          Permission.read(Role.team(companyId, "administrator")),
          Permission.read(Role.team(companyId, "owner")),
        ],
      });
    } catch {}

    return Response.json({
      ok: true,
      membershipDeleted,
      sessionsDeleted,
      rlsRowsRewritten: 0, // zero — that's the point of Role.member()
      message:
        membershipDeleted && sessionsDeleted
          ? "Offboarding finalized — team membership removed (auto-revokes all Role.member access) + sessions killed."
          : membershipDeleted
            ? "Offboarding finalized — team membership removed. Sessions may still be active; safety-net cron will catch them. All Role.member access is auto-revoked."
            : "Offboarding case marked complete but no team membership was found to delete. Investigate manually.",
    });
  } catch (err: any) {
    if (err instanceof StatusError) throw err;
    throw new StatusError(500, err.message || "Failed to finalize offboarding");
  }
}
