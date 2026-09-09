import { verifySession } from "@/lib/server/auth/session";

/**
 * Expo Router server middleware — runs on every server request under /api/*.
 *
 * Per docs §2.0.1, the client (RN app or web build) calls Appwrite Cloud directly.
 * The Appwrite JWT is forwarded in the Authorization header; we verify it here
 * and inject x-user-id / x-user-email as downstream headers for the +api.ts handlers.
 *
 * ALL API routes require auth — including /api/auth/register-company (which
 * needs the just-created session to match the adminUserId field in the body).
 *
 * The 5 Appwrite Cloud Functions (autoAccrueLeave, sendPendingReminderEmails,
 * revokeAccessForTerminatedSafetyNet, runPayroll, bulkImportEmployees,
 * finalizeOffboarding) are NOT routed through here — they're invoked directly
 * via the Appwrite Functions API (server-key auth) from inside the +api.ts
 * handlers and via Appwrite's cron scheduler.
 */
export default async function middleware(request: Request) {
  // Only /api/* routes hit middleware — screen renders are client-side.
  if (!new URL(request.url).pathname.startsWith("/api/")) {
    return;
  }

  const session = await verifySession(request);
  if (!session) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }
  const headers = new Headers(request.headers);
  headers.set("x-user-id", session.userId);
  headers.set("x-user-email", session.email);
  return new Request(request, { headers });
}
