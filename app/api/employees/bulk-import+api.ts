/**
 * POST /api/employees/bulk-import
 *
 * Tier 1 endpoint (per docs §3.0) — heavy batch: parses CSV, creates many
 * Appwrite Auth accounts + team memberships + label syncs. Always delegates to
 * the Appwrite Cloud Function `bulkImportEmployees` per docs §10.
 *
 * Why always CF (vs runPayroll's small-company inline path):
 *   - Each row requires `account.create()` (Auth API, slow)
 *   - Each row requires `teams.createMembership()` (sends invite email)
 *   - Each row requires `users.updateLabels()` (label sync — server-only)
 *   - 50 employees = 150+ network round-trips, easily 30+ seconds
 *
 * Input: {
 *   companyId, rows: [{ email, full_name, job_title, department_id, level,
 *                       reports_to, employment_type, salary? }],
 *   sendInvitations: boolean
 * }
 * Output: { ok, success, skipped, failed, errors: string[] }
 *
 * The CF returns its result synchronously (CF has 15-min limit). For >500-row
 * imports the CF should be invoked with async=true and the client polls a
 * status endpoint (left to Phase B).
 */
import { verifySession } from "@/lib/server/auth/session";
import { createServerClient, getTeams } from "@/lib/server/appwrite";
import { StatusError } from "expo-server";

const CF_BULK_IMPORT = process.env.APPWRITE_CF_BULK_IMPORT || "bulkImportEmployees";
const MAX_ROWS_PER_REQUEST = 500;

interface ImportRow {
  email?: string;
  full_name?: string;
  job_title?: string;
  department_id?: string;
  level?: number;
  reports_to?: string;
  employment_type?: string;
  salary?: number;
}

export async function POST(request: Request) {
  const session = await verifySession(request);
  if (!session) throw new StatusError(401, "Unauthorized");

  const body = await request.json().catch(() => null);
  if (!body) throw new StatusError(400, "Invalid JSON");

  const { companyId, rows, sendInvitations = true } = body as {
    companyId?: string;
    rows?: ImportRow[];
    sendInvitations?: boolean;
  };

  if (!companyId) throw new StatusError(400, "companyId is required");
  if (!Array.isArray(rows)) throw new StatusError(400, "rows must be an array");
  if (rows.length === 0) throw new StatusError(400, "rows cannot be empty");
  if (rows.length > MAX_ROWS_PER_REQUEST) {
    throw new StatusError(
      413,
      `Too many rows: ${rows.length}. Max ${MAX_ROWS_PER_REQUEST} per request — split into batches.`
    );
  }

  // Validate each row shape
  const errors: string[] = [];
  rows.forEach((row, i) => {
    if (!row.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) {
      errors.push(`Row ${i + 1}: invalid email`);
    }
    if (!row.full_name || row.full_name.trim().length < 2) {
      errors.push(`Row ${i + 1}: full_name is required (min 2 chars)`);
    }
  });
  if (errors.length > 0) {
    throw new StatusError(422, `Validation errors:\n${errors.join("\n")}`);
  }

  try {
    const client = createServerClient();
    const teams = getTeams();

    // ─── 1. Verify caller role (HR/admin/owner) ──────────────────────────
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
    const canImport = callerRoles.some((r) =>
      ["hr", "administrator", "owner"].includes(r)
    );
    if (!canImport) {
      throw new StatusError(403, "Only HR, administrator, or owner can bulk-import employees");
    }

    // ─── 2. Delegate to Appwrite CF `bulkImportEmployees` ────────────────
    // Always CF — even small imports have too many network round-trips for the
    // 30s Worker limit (each row needs account.create + teams.createMembership
    // + users.updateLabels = 3 sequential SDK calls per row).
    const { Functions } = await import("node-appwrite");
    const functions = new Functions(client);

    let execution;
    try {
      execution = await functions.createExecution({
        functionId: CF_BULK_IMPORT,
        body: JSON.stringify({
          companyId,
          rows,
          sendInvitations,
          callerUserId: session.userId,
        }),
        async: false, // wait (CF has 15 min limit)
      });
    } catch (err: any) {
      throw new StatusError(
        502,
        `Failed to invoke bulkImportEmployees CF: ${err?.message}. ` +
          `Verify the CF is deployed in Appwrite and APPWRITE_CF_BULK_IMPORT env var matches.`
      );
    }

    if (execution.status !== "completed") {
      throw new StatusError(
        500,
        `bulkImportEmployees CF failed: ${execution.status} — ${execution.responseBody}`
      );
    }

    let cfResult: any = {};
    try {
      cfResult = JSON.parse(execution.responseBody || "{}");
    } catch {
      cfResult = { rawResponse: execution.responseBody };
    }

    return Response.json({
      ok: cfResult.ok ?? true,
      delegated: true,
      ...cfResult,
    });
  } catch (err: any) {
    if (err instanceof StatusError) throw err;
    throw new StatusError(500, err.message || "Failed to bulk-import employees");
  }
}
