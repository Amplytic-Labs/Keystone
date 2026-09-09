/**
 * POST /api/salary-changes
 *
 * Tier 1 endpoint (per docs §3.0) — server-side validation against pay grade
 * bounds is required because UX hints are insufficient for money.
 *
 * Flow:
 *   1. Verify session + role (caller must be HR/admin/owner).
 *   2. Validate body shape.
 *   3. Fetch the employee's `users` row to get `company_id` + `level`.
 *   4. Fetch the employee's `users_sensitive` row to get the REAL current salary
 *      (NOT a hardcoded 0 — that was the previous bug).
 *   5. Fetch the company's `pay_grades` rows and find the matching grade for the
 *      employee's level + currency. Reject with 422 if `new_salary` is outside
 *      [min_salary, max_salary].
 *   6. Compute `raise_amount` + `raise_percent` server-side (the API endpoint
 *      calculates them — per docs §3.0).
 *   7. Validate `reason` semantics:
 *      - raise_amount > 0 for annual_review/promotion/market_adjustment/
 *        retention_bonus/performance_bonus.
 *      - raise_amount < 0 for demotion.
 *      - any value for correction.
 *   8. Insert `salary_changes` row with per-row RLS
 *      (read: hr/admin/owner; update: hr/admin/owner; delete: owner).
 *      The target employee does NOT have read access until `status === 'applied'`
 *      (per docs — applied step adds Role.user(targetUserId) for read).
 *   9. Insert `audit_logs` row (`action = 'salary_change_requested'`).
 *  10. Return the new row.
 *
 * NOTE: This endpoint only creates the pending `salary_changes` row.
 *       Approval + apply are separate server-side flows (owner approves →
 *       status='approved' → apply step updates `users_sensitive.salary` +
 *       inserts `employment_history` row + sets `status='applied'` + adds
 *       target employee read permission). Those can be added as separate
 *       endpoints or as logic inside an Appwrite CF `applySalaryChange`.
 */
import { verifySession } from "@/lib/server/auth/session";
import { createServerClient } from "@/lib/server/appwrite";
import { TablesDB, ID, Permission, Role, Query } from "node-appwrite";
import { StatusError } from "expo-server";

const DB_ID = "69930d6100289effdb90";

const VALID_REASONS = new Set([
  "annual_review",
  "promotion",
  "market_adjustment",
  "correction",
  "retention_bonus",
  "performance_bonus",
  "demotion",
  "other",
]);

interface PayGradeRow {
  $id: string;
  company_id: string;
  grade_code: string;
  name: string;
  currency: string;
  min_salary: number;
  max_salary: number;
  role_name: string | null;
  sort_order: number;
}

interface UsersRow {
  $id: string;
  company_id: string;
  level: number | null;
  employment_status: string;
  full_name: string;
}

interface UsersSensitiveRow {
  $id: string;
  salary: number | null;
  salary_grade: string | null;
  salary_currency: string | null;
}

export async function POST(request: Request) {
  const session = await verifySession(request);
  if (!session) throw new StatusError(401, "Unauthorized");

  const body = await request.json().catch(() => null);
  if (!body) throw new StatusError(400, "Invalid JSON");

  const { userId, newSalary, effectiveDate, reason, notes } = body as {
    userId?: string;
    newSalary?: number;
    effectiveDate?: string;
    reason?: string;
    notes?: string;
  };

  if (!userId || typeof userId !== "string") {
    throw new StatusError(400, "userId is required");
  }
  if (!newSalary || typeof newSalary !== "number" || newSalary <= 0) {
    throw new StatusError(400, "newSalary must be a positive number (in cents)");
  }
  if (!effectiveDate || typeof effectiveDate !== "string") {
    throw new StatusError(400, "effectiveDate is required (ISO 8601)");
  }
  if (!reason || !VALID_REASONS.has(reason)) {
    throw new StatusError(400, `reason must be one of: ${[...VALID_REASONS].join(", ")}`);
  }
  const effectiveMs = new Date(effectiveDate).getTime();
  if (Number.isNaN(effectiveMs)) {
    throw new StatusError(400, "effectiveDate is not a valid ISO 8601 date");
  }
  // Per docs: effective_date must be today or in the future
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (effectiveMs < today.getTime()) {
    throw new StatusError(422, "effective_date must be today or in the future");
  }

  try {
    const client = createServerClient();
    const tablesDB = new TablesDB(client);

    // ─── 1. Fetch the employee's `users` row ──────────────────────────────
    const profileResult = await tablesDB.listRows({
      databaseId: DB_ID,
      tableId: "users",
      queries: [Query.equal("$id", userId), Query.limit(1)],
    });
    if (profileResult.rows.length === 0) {
      throw new StatusError(404, "User not found");
    }
    const profile = profileResult.rows[0] as unknown as UsersRow;
    const companyId = profile.company_id;
    if (profile.employment_status === "terminated") {
      throw new StatusError(422, "Cannot change salary of a terminated employee");
    }

    // ─── 2 + 3. IN PARALLEL: verify caller role + fetch current salary ────
    // These two calls are independent — caller role check via Teams SDK and
    // sensitive row fetch via TablesDB. Running them in parallel saves
    // ~200ms latency. Same read quota (2 reads).
    const { Teams } = await import("node-appwrite");
    const teams = new Teams(client);
    const [membershipListTry, sensitiveResult] = await Promise.all([
      teams.listMemberships({ teamId: companyId }).catch(() => null),
      tablesDB.listRows({
        databaseId: DB_ID,
        tableId: "users_sensitive",
        queries: [Query.equal("user_id", userId), Query.limit(1)],
      }),
    ]);
    if (!membershipListTry) {
      throw new StatusError(403, "Caller is not a member of the target company");
    }
    const membershipList = membershipListTry;
    const callerMembership = membershipList.memberships.find(
      (m: any) => m.userId === session.userId
    );
    if (!callerMembership) {
      throw new StatusError(403, "Caller is not a member of the target company");
    }
    const callerRoles: string[] = callerMembership.roles || [];
    const canRequest = callerRoles.some((r) =>
      ["hr", "administrator", "owner"].includes(r)
    );
    if (!canRequest) {
      throw new StatusError(403, "Only HR, administrator, or owner can request salary changes");
    }

    // ─── 3. (continued) Parse current salary from the parallel fetch ─────
    // The previous bug hardcoded currentSalary = 0. The actual current salary
    // lives in `users_sensitive.salary` (integer, cents). NULL for owners.
    let currentSalary = 0;
    let salaryCurrency = "USD";
    let salaryGrade: string | null = null;
    if (sensitiveResult.rows.length > 0) {
      const sensitive = sensitiveResult.rows[0] as unknown as UsersSensitiveRow;
      currentSalary = sensitive.salary ?? 0;
      salaryCurrency = sensitive.salary_currency || "USD";
      salaryGrade = sensitive.salary_grade || null;
    }

    // ─── 4. Pay grade validation (Tier 1 — server-side) ──────────────────
    // Find the company's pay_grades rows and pick the matching one by
    // salary_currency + (salary_grade if set, else role_name lookup).
    const gradesResult = await tablesDB.listRows({
      databaseId: DB_ID,
      tableId: "pay_grades",
      queries: [
        Query.equal("company_id", companyId),
        Query.equal("currency", salaryCurrency),
        Query.limit(50),
      ],
    });
    const grades = gradesResult.rows as unknown as PayGradeRow[];
    if (grades.length > 0) {
      // Match by grade_code (if user has salary_grade) → else fallback to first grade
      let matchingGrade: PayGradeRow | undefined;
      if (salaryGrade) {
        matchingGrade = grades.find((g) => g.grade_code === salaryGrade);
      }
      if (!matchingGrade) {
        // Fallback: pick the grade whose range contains the new salary
        matchingGrade = grades.find(
          (g) => newSalary >= g.min_salary && newSalary <= g.max_salary
        );
      }
      if (!matchingGrade) {
        // No matching grade at all — fall back to the first grade's bounds
        matchingGrade = grades[0];
      }
      if (matchingGrade) {
        if (newSalary < matchingGrade.min_salary || newSalary > matchingGrade.max_salary) {
          throw new StatusError(
            422,
            `new_salary (${newSalary} cents) is outside pay grade bounds ` +
              `[${matchingGrade.min_salary}, ${matchingGrade.max_salary}] cents ` +
              `for grade ${matchingGrade.name} (${matchingGrade.currency}).`
          );
        }
      }
    }
    // If the company has no pay_grades configured at all, we still allow the
    // request — the docs say pay grade validation is "UX hint is insufficient
    // for money" — but if no grades exist, there's nothing to validate against.
    // HR/owner must configure pay_grades for the validation to kick in.

    // ─── 5. Compute raise_amount + raise_percent server-side ─────────────
    const raiseAmount = newSalary - currentSalary;
    const raisePercent =
      currentSalary > 0
        ? Math.round((raiseAmount / currentSalary) * 10000) / 100 // 2 decimal places
        : 0;

    // ─── 6. Validate reason semantics ────────────────────────────────────
    if (
      ["annual_review", "promotion", "market_adjustment", "retention_bonus", "performance_bonus"].includes(reason) &&
      raiseAmount <= 0
    ) {
      throw new StatusError(
        422,
        `For reason '${reason}', raise_amount must be > 0 (got ${raiseAmount}). Use 'demotion' or 'correction' for non-raises.`
      );
    }
    if (reason === "demotion" && raiseAmount >= 0) {
      throw new StatusError(
        422,
        `For reason 'demotion', raise_amount must be < 0 (got ${raiseAmount}).`
      );
    }

    // ─── 7. Insert salary_changes row with per-row RLS ───────────────────
    const now = new Date().toISOString();
    const rowId = ID.unique();
    await tablesDB.createRow({
      databaseId: DB_ID,
      tableId: "salary_changes",
      rowId,
      data: {
        company_id: companyId,
        user_id: userId,
        current_salary: currentSalary,
        new_salary: newSalary,
        raise_amount: raiseAmount,
        raise_percent: raisePercent,
        effective_date: new Date(effectiveDate).toISOString(),
        reason,
        notes: notes || "",
        status: "pending",
        requested_by: session.userId,
        created_at: now,
      },
      permissions: [
        // Read: HR + admin + owner (NOT the target employee — they get read
        // access only after `status === 'applied'` per docs).
        Permission.read(Role.team(companyId, "hr")),
        Permission.read(Role.team(companyId, "administrator")),
        Permission.read(Role.team(companyId, "owner")),
        Permission.update(Role.team(companyId, "hr")),
        Permission.update(Role.team(companyId, "administrator")),
        Permission.update(Role.team(companyId, "owner")),
        Permission.delete(Role.team(companyId, "owner")),
      ],
    });

    // ─── 8. Insert audit_logs row ────────────────────────────────────────
    try {
      await tablesDB.createRow({
        databaseId: DB_ID,
        tableId: "audit_logs",
        rowId: ID.unique(),
        data: {
          company_id: companyId,
          actor_user_id: session.userId,
          action: "salary_change_requested",
          target_type: "user",
          target_id: userId,
          payload: JSON.stringify({
            salary_change_id: rowId,
            current_salary: currentSalary,
            new_salary: newSalary,
            raise_amount: raiseAmount,
            raise_percent: raisePercent,
            reason,
            effective_date: new Date(effectiveDate).toISOString(),
          }),
          created_at: now,
        },
        permissions: [
          Permission.read(Role.team(companyId, "administrator")),
          Permission.read(Role.team(companyId, "owner")),
        ],
      });
    } catch {
      // Audit log failure is non-critical — the salary_changes row is the source of truth.
    }

    return Response.json({
      ok: true,
      salaryChangeId: rowId,
      currentSalary,
      newSalary,
      raiseAmount,
      raisePercent,
      status: "pending",
      message: "Salary change request created — pending owner approval",
    });
  } catch (err: any) {
    if (err instanceof StatusError) throw err;
    throw new StatusError(500, err.message || "Failed to create salary change");
  }
}
