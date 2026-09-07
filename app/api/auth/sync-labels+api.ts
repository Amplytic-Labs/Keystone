import { verifySession } from "@/lib/server/auth/session";
import { getUsers, getTeams } from "@/lib/server/appwrite";
import { StatusError } from "expo-server";

export async function POST(request: Request) {
  const session = await verifySession(request);
  if (!session) throw new StatusError(401, "Unauthorized");

  const body = await request.json().catch(() => null);
  if (!body) throw new StatusError(400, "Invalid JSON");

  const { userId } = body;
  if (!userId) throw new StatusError(400, "userId is required");

  try {
    const users = getUsers();
    const teams = getTeams();

    const teamList = await teams.list({});
    if (teamList.total === 0) {
      return Response.json({ ok: true, labels: [], message: "No team membership" });
    }

    const teamId = teamList.teams[0].$id;
    const membershipList = await teams.listMemberships({ teamId });
    const membership = membershipList.memberships.find((m: any) => m.userId === userId);

    if (!membership) {
      return Response.json({ ok: true, labels: [], message: "Not a team member" });
    }

    const roles = membership.roles || [];
    const labels: string[] = [];

    if (roles.includes("owner")) labels.push("keystoneOwner");
    if (roles.includes("administrator")) labels.push("keystoneAdministrator");
    if (roles.includes("hr")) labels.push("keystoneHr");
    if (roles.includes("manager")) labels.push("keystoneManager");
    if (roles.includes("employee") || roles.length === 0) labels.push("keystoneEmployee");

    if (labels.length > 0) {
      await users.updateLabels(userId, labels);
    }

    return Response.json({ ok: true, labels, roles });
  } catch (err: any) {
    throw new StatusError(500, err.message || "Failed to sync labels");
  }
}
