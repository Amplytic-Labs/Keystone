import { ID, Permission, Role, Teams, Users, TablesDB } from "node-appwrite";
import { verifySession } from "@/lib/server/auth/session";
import { createServerClient } from "@/lib/server/appwrite";

const DATABASE_ID = "69930d6100289effdb90";
const PLAN_LIMITS: Record<string, { employeeCap: number; storageCapBytes: number }> = {
  free: { employeeCap: 5, storageCapBytes: 104857600 },
  starter: { employeeCap: 50, storageCapBytes: 2147483648 },
  pro: { employeeCap: 200, storageCapBytes: 10737418240 },
  enterprise: { employeeCap: 500, storageCapBytes: 107374182400 },
};
const INDUSTRIES = new Set(["technology", "healthcare", "finance", "education", "retail", "manufacturing", "consulting", "other"]);
const SIZES = new Set(["1-10", "11-50", "51-200", "200+"]);

function jsonError(status: number, error: string) {
  return Response.json({ error }, { status });
}

export async function POST(request: Request) {
  const session = await verifySession(request);
  if (!session) return jsonError(401, "Unauthorized");

  const body = await request.json().catch(() => null) as Record<string, any> | null;
  if (!body) return jsonError(400, "Invalid JSON");

  const { companyName, industry: rawIndustry, size, country, planTier, ownershipMode, ownerEmail, myRole, adminUserId, adminEmail, adminFullName } = body;
  const industry = typeof rawIndustry === "string" ? rawIndustry.trim().toLowerCase() : "";
  if (adminUserId !== session.userId) return jsonError(403, "The account does not match the session");
  if (!companyName?.trim() || !INDUSTRIES.has(industry) || !SIZES.has(size) || !PLAN_LIMITS[planTier]) {
    return jsonError(422, "Invalid company details");
  }
  if (!adminEmail || !adminFullName?.trim()) return jsonError(422, "Admin details are required");
  if (ownershipMode !== "myself" && ownershipMode !== "behalf_of") return jsonError(422, "Invalid ownership mode");
  if (ownershipMode === "behalf_of" && !ownerEmail?.trim()) return jsonError(422, "Owner email is required");
  if (ownershipMode === "behalf_of" && !["administrator", "hr", "manager", "employee"].includes(myRole)) return jsonError(422, "Invalid role");

  const client = createServerClient();
  const teams = new Teams(client);
  const tablesDB = new TablesDB(client);
  const users = new Users(client);
  const companyId = ID.unique();
  const now = new Date().toISOString();
  const limits = PLAN_LIMITS[planTier];
  const role = ownershipMode === "behalf_of" ? (myRole || "administrator") : "owner";

  try {
    await teams.create({ teamId: companyId, name: companyName.trim(), roles: ["owner", "administrator", "hr", "manager", "employee"] });
    await teams.createMembership({ teamId: companyId, roles: [role], userId: adminUserId });
    if (ownershipMode === "behalf_of") {
      await teams.createMembership({
        teamId: companyId,
        roles: ["owner"],
        email: ownerEmail.trim(),
        url: new URL(request.url).origin,
      });
    }

    await tablesDB.createRow({
      databaseId: DATABASE_ID,
      tableId: "companies",
      rowId: companyId,
      data: {
        name: companyName.trim(), industry, size, country: country?.trim() || null,
        plan_tier: planTier, plan_status: "active", employee_cap: limits.employeeCap,
        storage_cap_bytes: limits.storageCapBytes, storage_used_bytes: 0,
        owner_user_id: ownershipMode === "behalf_of" ? null : adminUserId,
        owner_pending_email: ownershipMode === "behalf_of" ? ownerEmail.trim() : null,
        setup_status: "pending", setup_completed_at: null, created_at: now, updated_at: now,
      },
      permissions: [Permission.read(Role.team(companyId)), Permission.update(Role.team(companyId, "administrator")), Permission.update(Role.team(companyId, "owner")), Permission.delete(Role.team(companyId, "owner"))],
    });
    await tablesDB.createRow({
      databaseId: DATABASE_ID,
      tableId: "users",
      rowId: adminUserId,
      data: {
        email: adminEmail, full_name: adminFullName.trim(), company_id: companyId,
        level: role === "owner" ? 11 : 5, employment_type: "full_time",
        employment_status: "active", join_date: now, created_at: now, updated_at: now,
      },
      permissions: [Permission.read(Role.team(companyId)), Permission.update(Role.user(adminUserId))],
    });
    await tablesDB.createRow({
      databaseId: DATABASE_ID,
      tableId: "company_preferences",
      rowId: companyId,
      data: {
        company_id: companyId, enabled_features: JSON.stringify(["dashboard", "announcements", "employees_directory", "calendar", "profile", "attendance", "payroll", "documents", "self_service", "time_off"]),
        enabled_levels: JSON.stringify([0, 3, 5, 11]), level_labels: JSON.stringify({}),
        auto_approve_expense_threshold: 5000, late_grace_period_minutes: 15, created_at: now, updated_at: now,
      },
      permissions: [Permission.read(Role.team(companyId)), Permission.update(Role.team(companyId, "owner"))],
    });
    await tablesDB.createRow({
      databaseId: DATABASE_ID,
      tableId: "departments",
      rowId: ID.unique(),
      data: { company_id: companyId, name: "General", color: "#FF5A1F", created_at: now, updated_at: now },
      permissions: [Permission.read(Role.team(companyId)), Permission.update(Role.team(companyId, "administrator")), Permission.update(Role.team(companyId, "owner")), Permission.delete(Role.team(companyId, "owner"))],
    });
    await tablesDB.createRow({
      databaseId: DATABASE_ID,
      tableId: "audit_logs",
      rowId: ID.unique(),
      data: { company_id: companyId, actor_user_id: adminUserId, action: "company_registered", target_type: "company", target_id: companyId, payload: JSON.stringify({ planTier, ownershipMode }), created_at: now },
      permissions: [Permission.read(Role.team(companyId, "administrator")), Permission.read(Role.team(companyId, "owner"))],
    });
    await users.updateLabels(adminUserId, role === "owner" ? ["keystoneOwner", "keystoneEmployee"] : [`keystone${role[0].toUpperCase()}${role.slice(1)}`, "keystoneEmployee"]);
    return Response.json({ ok: true, companyId, teamId: companyId });
  } catch (error: any) {
    return jsonError(error?.code === 409 ? 409 : 500, error?.message || "Failed to create company");
  }
}