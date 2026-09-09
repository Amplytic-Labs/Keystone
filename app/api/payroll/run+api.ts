/**
 * POST /api/payroll/run
 *
 * Tier 1 endpoint (per docs §3.0) — heavy batch operation that fetches all
 * employees, computes pay, writes `payslips` rows with `breakdown_json` (data,
 * NOT PDFs — PDFs are generated client-side per docs §2.3).
 *
 * Hybrid pattern (per docs §10):
 *   - Small company (≤50 employees) → run synchronously in this Expo API route
 *   - Large company (>50 employees) → delegate to Appwrite Cloud Function
 *     `runPayroll` (CF has 15-min limit vs Worker's 30s)
 *
 * Includes the `verifyPayroll` step (recompute totals independently + compare
 * to stored values before finalizing). If mismatch → status='failed' +
 * error_message='verifyPayroll mismatch'.
 *
 * Input: { companyId, payPeriodStart, payPeriodEnd, payDate }
 * Output: { ok, payrollRunId, payslipCount, totalGross, totalNet, status }
 */
import { verifySession } from "@/lib/server/auth/session";
import { createServerClient, getTeams } from "@/lib/server/appwrite";
import { TablesDB, Query, ID, Permission, Role } from "node-appwrite";
import { StatusError } from "expo-server";

const DB_ID = "69930d6100289effdb90";
const CF_RUN_PAYROLL = process.env.APPWRITE_CF_RUN_PAYROLL || "runPayroll";
const SMALL_COMPANY_THRESHOLD = 50;

interface UsersRow {
  $id: string;
  company_id: string;
  full_name: string;
  level: number | null;
  employment_status: string;
}

interface UsersSensitiveRow {
  $id: string;
  salary: number | null;
  salary_currency: string | null;
}

interface PayComponentRow {
  $id: string;
  company_id: string;
  name: string;
  type: "earning" | "deduction";
  calculation_type: "fixed" | "percentage";
  value: number;
  is_active: boolean;
}

export async function POST(request: Request) {
  const session = await verifySession(request);
  if (!session) throw new StatusError(401, "Unauthorized");

  const body = await request.json().catch(() => null);
  if (!body) throw new StatusError(400, "Invalid JSON");

  const { companyId, payPeriodStart, payPeriodEnd, payDate } = body as {
    companyId?: string;
    payPeriodStart?: string;
    payPeriodEnd?: string;
    payDate?: string;
  };

  if (!companyId || !payPeriodStart || !payPeriodEnd || !payDate) {
    throw new StatusError(400, "companyId, payPeriodStart, payPeriodEnd, payDate are required");
  }

  try {
    const client = createServerClient();
    const tablesDB = new TablesDB(client);
    const teams = getTeams();

    // ─── 1. Verify caller role (HR/admin/owner in this company) ──────────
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
    const canRun = callerRoles.some((r) => ["hr", "administrator", "owner"].includes(r));
    if (!canRun) {
      throw new StatusError(403, "Only HR, administrator, or owner can run payroll");
    }

    // ─── 2. Count active employees ───────────────────────────────────────
    const employeeCountRes = await tablesDB.listRows({
      databaseId: DB_ID,
      tableId: "users",
      queries: [
        Query.equal("company_id", companyId),
        Query.equal("employment_status", "active"),
        Query.limit(1),
      ],
    });
    const employeeCount = employeeCountRes.total;

    // ─── 3. Large company → delegate to Appwrite CF ──────────────────────
    if (employeeCount > SMALL_COMPANY_THRESHOLD) {
      try {
        const { Functions } = await import("node-appwrite");
        const functions = new Functions(client);
        const execution = await functions.createExecution({
          functionId: CF_RUN_PAYROLL,
          body: JSON.stringify({
            companyId,
            payPeriodStart,
            payPeriodEnd,
            payDate,
            initiatedBy: session.userId,
          }),
          async: false, // wait (CF has 15 min limit)
        });
        if (execution.status === "completed") {
          const cfResult = JSON.parse(execution.responseBody || "{}");
          return Response.json({ ok: true, delegated: true, ...cfResult });
        }
        throw new StatusError(
          500,
          `runPayroll CF failed: ${execution.status} — ${execution.responseBody}`
        );
      } catch (err: any) {
        if (err instanceof StatusError) throw err;
        throw new StatusError(500, `CF invocation failed: ${err?.message}`);
      }
    }

    // ─── 4. Small company → run inline ───────────────────────────────────
    const now = new Date().toISOString();

    // Create payroll_runs row (status='in_progress')
    const payrollRunId = ID.unique();
    await tablesDB.createRow({
      databaseId: DB_ID,
      tableId: "payroll_runs",
      rowId: payrollRunId,
      data: {
        company_id: companyId,
        pay_period_start: new Date(payPeriodStart).toISOString(),
        pay_period_end: new Date(payPeriodEnd).toISOString(),
        pay_date: new Date(payDate).toISOString(),
        status: "in_progress",
        total_employees: 0,
        total_gross: 0,
        total_net: 0,
        initiated_by: session.userId,
        created_at: now,
      },
      permissions: [
        Permission.read(Role.team(companyId, "hr")),
        Permission.read(Role.team(companyId, "administrator")),
        Permission.read(Role.team(companyId, "owner")),
        Permission.update(Role.team(companyId, "hr")),
        Permission.update(Role.team(companyId, "administrator")),
        Permission.update(Role.team(companyId, "owner")),
        Permission.delete(Role.team(companyId, "owner")),
      ],
    });

    // Fetch employees + their sensitive rows + pay components IN PARALLEL.
    // Previously these were 3 sequential listRows calls — ~600ms total
    // latency. Parallel cuts to ~200ms. Same read quota (3 reads).
    const [employeesRes, sensitiveRes, componentsRes] = await Promise.all([
      tablesDB.listRows({
        databaseId: DB_ID,
        tableId: "users",
        queries: [
          Query.equal("company_id", companyId),
          Query.equal("employment_status", "active"),
          Query.limit(SMALL_COMPANY_THRESHOLD),
        ],
      }),
      tablesDB.listRows({
        databaseId: DB_ID,
        tableId: "users_sensitive",
        queries: [Query.equal("company_id", companyId), Query.limit(SMALL_COMPANY_THRESHOLD)],
      }),
      tablesDB.listRows({
        databaseId: DB_ID,
        tableId: "pay_components",
        queries: [
          Query.equal("company_id", companyId),
          Query.equal("is_active", true),
          Query.limit(50),
        ],
      }),
    ]);
    const employees = employeesRes.rows as unknown as UsersRow[];
    const sensitiveByUserId = new Map<string, UsersSensitiveRow>();
    for (const row of sensitiveRes.rows as any[]) {
      // users_sensitive.$id === users.$id per docs
      sensitiveByUserId.set(row.$id, row as unknown as UsersSensitiveRow);
    }
    const components = componentsRes.rows as unknown as PayComponentRow[];

    // ─── Fetch all team memberships so we can use Role.member(membershipId)
    //     for payslip permissions (auto-revoked when membership is deleted,
    //     instead of needing to rewrite millions of payslip rows on
    //     offboarding).
    //
    //     REUSE the membershipList from step 1 — don't call
    //     teams.listMemberships a second time (was a redundant read).
    // ──────────────────────────────────────────────────────────────────────
    const membershipByUserId = new Map<string, string>();
    for (const m of membershipList.memberships as any[]) {
      if (m.userId) membershipByUserId.set(m.userId, m.$id);
    }

    // Compute payslips
    let totalGross = 0;
    let totalNet = 0;
    let payslipCount = 0;
    for (const emp of employees) {
      const sensitive = sensitiveByUserId.get(emp.$id);
      const baseSalary = sensitive?.salary ?? 0;
      if (baseSalary <= 0) continue; // skip owners / unpaid

      // Monthly salary = annual / 12 (assumes monthly pay cycle)
      const monthlyBase = Math.round(baseSalary / 12);

      let totalEarnings = monthlyBase;
      let totalDeductions = 0;
      const earnings: { name: string; amount: number }[] = [
        { name: "Base", amount: monthlyBase },
      ];
      const deductions: { name: string; amount: number }[] = [];

      for (const comp of components) {
        const amount =
          comp.calculation_type === "percentage"
            ? Math.round((monthlyBase * comp.value) / 100)
            : comp.value;
        if (comp.type === "earning") {
          totalEarnings += amount;
          earnings.push({ name: comp.name, amount });
        } else {
          totalDeductions += amount;
          deductions.push({ name: comp.name, amount });
        }
      }

      const lopAmount = 0; // LOP computed by attendance CF — placeholder
      const netPay = totalEarnings - totalDeductions - lopAmount;

      totalGross += totalEarnings;
      totalNet += netPay;
      payslipCount++;

      await tablesDB.createRow({
        databaseId: DB_ID,
        tableId: "payslips",
        rowId: ID.unique(),
        data: {
          company_id: companyId,
          user_id: emp.$id,
          payroll_run_id: payrollRunId,
          pay_period_start: new Date(payPeriodStart).toISOString(),
          pay_period_end: new Date(payPeriodEnd).toISOString(),
          pay_date: new Date(payDate).toISOString(),
          gross_pay: totalEarnings,
          total_earnings: totalEarnings,
          total_deductions: totalDeductions,
          lop_amount: lopAmount,
          net_pay: netPay,
          breakdown_json: JSON.stringify({ earnings, deductions }),
          status: "pending",
          created_at: now,
        },
        permissions: [
          // Self-only read via Role.member(membershipId) — auto-revoked when
          // the team membership is deleted (offboarding). This is critical
          // for payslips because employees accumulate them over years —
          // rewriting millions of row permissions on offboarding is infeasible.
          // Falls back to Role.user only if membership lookup failed above.
          ...(membershipByUserId.has(emp.$id)
            ? [Permission.read(Role.member(membershipByUserId.get(emp.$id)!))]
            : [Permission.read(Role.user(emp.$id))]),
          Permission.read(Role.team(companyId, "hr")),
          Permission.read(Role.team(companyId, "administrator")),
          Permission.read(Role.team(companyId, "owner")),
          Permission.update(Role.team(companyId, "hr")),
          Permission.update(Role.team(companyId, "administrator")),
          Permission.update(Role.team(companyId, "owner")),
          Permission.delete(Role.team(companyId, "owner")),
        ],
      });
    }

    // ─── 5. verifyPayroll step — recompute totals independently ──────────
    const verifyRes = await tablesDB.listRows({
      databaseId: DB_ID,
      tableId: "payslips",
      queries: [
        Query.equal("payroll_run_id", payrollRunId),
        Query.limit(SMALL_COMPANY_THRESHOLD + 10),
      ],
    });
    let verifyGross = 0;
    let verifyNet = 0;
    let verifyCount = 0;
    for (const row of verifyRes.rows as any[]) {
      verifyGross += row.gross_pay || 0;
      verifyNet += row.net_pay || 0;
      verifyCount++;
    }
    const mismatch =
      verifyGross !== totalGross ||
      verifyNet !== totalNet ||
      verifyCount !== payslipCount;

    if (mismatch) {
      // Mark run failed — HR must investigate
      await tablesDB.updateRow({
        databaseId: DB_ID,
        tableId: "payroll_runs",
        rowId: payrollRunId,
        data: {
          status: "failed",
          total_employees: payslipCount,
          total_gross: totalGross,
          total_net: totalNet,
          completed_at: new Date().toISOString(),
        },
      });
      // Notify caller
      try {
        await tablesDB.createRow({
          databaseId: DB_ID,
          tableId: "notifications",
          rowId: ID.unique(),
          data: {
            company_id: companyId,
            target_user_id: session.userId,
            type: "payroll_processed",
            title: "Payroll run failed",
            body: "verifyPayroll mismatch detected — investigate before retrying.",
            is_read: false,
            created_at: now,
          },
          permissions: [
            // Self-only via Role.member(membershipId) — auto-revoked on
            // offboarding. Falls back to Role.user if membership lookup failed.
            ...(membershipByUserId.has(session.userId)
              ? [
                  Permission.read(Role.member(membershipByUserId.get(session.userId)!)),
                  Permission.update(Role.member(membershipByUserId.get(session.userId)!)),
                ]
              : [
                  Permission.read(Role.user(session.userId)),
                  Permission.update(Role.user(session.userId)),
                ]),
          ],
        });
      } catch {}
      return Response.json(
        {
          ok: false,
          payrollRunId,
          status: "failed",
          error: "verifyPayroll mismatch",
          expected: { gross: totalGross, net: totalNet, count: payslipCount },
          actual: { gross: verifyGross, net: verifyNet, count: verifyCount },
        },
        { status: 500 }
      );
    }

    // ─── 6. Mark run completed ───────────────────────────────────────────
    await tablesDB.updateRow({
      databaseId: DB_ID,
      tableId: "payroll_runs",
      rowId: payrollRunId,
      data: {
        status: "completed",
        total_employees: payslipCount,
        total_gross: totalGross,
        total_net: totalNet,
        completed_at: new Date().toISOString(),
      },
    });

    return Response.json({
      ok: true,
      delegated: false,
      payrollRunId,
      payslipCount,
      totalGross,
      totalNet,
      status: "completed",
    });
  } catch (err: any) {
    if (err instanceof StatusError) throw err;
    throw new StatusError(500, err.message || "Failed to run payroll");
  }
}
