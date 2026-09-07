import { verifySession } from "@/lib/server/auth/session";
import { createServerClient } from "@/lib/server/appwrite";
import { TablesDB, ID, Permission, Role, Query } from "node-appwrite";
import { StatusError } from "expo-server";

const DB_ID = "69930d6100289effdb90";

export async function POST(request: Request) {
  const session = await verifySession(request);
  if (!session) throw new StatusError(401, "Unauthorized");

  const body = await request.json().catch(() => null);
  if (!body) throw new StatusError(400, "Invalid JSON");

  const { userId, newSalary, effectiveDate, reason, notes } = body;
  if (!userId || !newSalary || !effectiveDate || !reason) {
    throw new StatusError(400, "userId, newSalary, effectiveDate, and reason are required");
  }

  try {
    const client = createServerClient();
    const tablesDB = new TablesDB(client);

    const profileResult = await tablesDB.listRows({
      databaseId: DB_ID,
      tableId: "users",
      queries: [Query.equal("$id", userId), Query.limit(1)],
    });

    if (profileResult.rows.length === 0) {
      throw new StatusError(404, "User not found");
    }

    const profile = profileResult.rows[0] as any;
    const companyId = profile.company_id;

    const prefsResult = await tablesDB.listRows({
      databaseId: DB_ID,
      tableId: "payscale_config",
      queries: [Query.equal("company_id", companyId), Query.limit(1)],
    });
    const threshold = prefsResult.rows.length > 0 ? (prefsResult.rows[0] as any).auto_approval_threshold : 0;

    const currentSalary = 0;
    const raiseAmount = newSalary - currentSalary;
    const raisePercent = currentSalary > 0 ? (raiseAmount / currentSalary) * 100 : 0;

    await tablesDB.createRow({
      databaseId: DB_ID,
      tableId: "salary_changes",
      rowId: ID.unique(),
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
        created_at: new Date().toISOString(),
      },
      permissions: [
        Permission.read(Role.user(userId)),
        Permission.read(Role.team(companyId, "owner")),
        Permission.read(Role.team(companyId, "administrator")),
        Permission.read(Role.team(companyId, "hr")),
        Permission.update(Role.team(companyId, "owner")),
        Permission.update(Role.team(companyId, "administrator")),
      ],
    });

    return Response.json({ ok: true, message: "Salary change request created" });
  } catch (err: any) {
    if (err instanceof StatusError) throw err;
    throw new StatusError(500, err.message || "Failed to create salary change");
  }
}
