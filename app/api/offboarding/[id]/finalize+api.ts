import { verifySession } from "@/lib/server/auth/session";
import { createServerClient, getTeams } from "@/lib/server/appwrite";
import { TablesDB, Query } from "node-appwrite";
import { StatusError } from "expo-server";

const DB_ID = "69930d6100289effdb90";

export async function POST(request: Request, { id }: Record<string, string>) {
  const session = await verifySession(request);
  if (!session) throw new StatusError(401, "Unauthorized");

  try {
    const client = createServerClient();
    const tablesDB = new TablesDB(client);
    const teams = getTeams();

    const caseResult = await tablesDB.listRows({
      databaseId: DB_ID,
      tableId: "offboarding_cases",
      queries: [Query.equal("$id", id), Query.limit(1)],
    });

    if (caseResult.rows.length === 0) {
      throw new StatusError(404, "Offboarding case not found");
    }

    const offboardingCase = caseResult.rows[0] as any;
    const companyId = offboardingCase.company_id;
    const targetUserId = offboardingCase.user_id;

    const teamList = await teams.list({});
    const team = teamList.teams.find((t: any) => t.$id === companyId);
    if (!team) throw new StatusError(404, "Company team not found");

    const membershipList = await teams.listMemberships({ teamId: companyId });
    const membership = membershipList.memberships.find((m: any) => m.userId === targetUserId);

    let membershipDeleted = false;
    if (membership) {
      try {
        await teams.deleteMembership({ teamId: companyId, membershipId: membership.$id });
        membershipDeleted = true;
      } catch {}
    }

    const { Users } = await import("node-appwrite");
    const users = new Users(client);
    let sessionsDeleted = false;
    try {
      await users.deleteSessions({ userId: targetUserId });
      sessionsDeleted = true;
    } catch {}

    await tablesDB.updateRow({
      databaseId: DB_ID,
      tableId: "offboarding_cases",
      rowId: id,
      data: { status: "completed", current_step: "complete", completed_at: new Date().toISOString() },
    });

    return Response.json({
      ok: true,
      membershipDeleted,
      sessionsDeleted,
      message: sessionsDeleted
        ? "Offboarding finalized: team membership removed + sessions killed."
        : "Offboarding case marked complete. Sessions may still be active.",
    });
  } catch (err: any) {
    if (err instanceof StatusError) throw err;
    throw new StatusError(500, err.message || "Failed to finalize offboarding");
  }
}
