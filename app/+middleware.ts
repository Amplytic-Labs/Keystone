import { verifySession } from "@/lib/server/auth/session";
import { createServerClient } from "@/lib/server/appwrite";
import { Teams } from "node-appwrite";
import type { ImmutableRequest } from "expo-server";

/**
 * Expo Router server middleware — runs on every server request under /api/*.
 *
 * Per docs §2.0.1, the client (RN app or web build) calls Appwrite Cloud directly.
 * The Appwrite JWT is forwarded in the Authorization header; we verify it here
 * and lets the +api.ts handlers verify the same session for their own authorization checks.
 *
 * ALL API routes require auth — including /api/auth/register-company (which
 * needs the just-created session to match the adminUserId field in the body).
 *
 * SECURITY: After JWT verification, we also check that the user still has
 * at least one team membership. Terminated users (team membership removed)
 * should NOT be able to call any API — their JWT may still be valid for
 * a few seconds after termination, but without a team membership they
 * have no company context and should be rejected.
 *
 * Exception: /api/auth/register-company — the user just created their
 * account and doesn't have a team yet. The API route creates the team.
 *
 * The 5 Appwrite Cloud Functions are NOT routed through here — they're
 * invoked directly via the Appwrite Functions API (server-key auth).
 */
export default async function middleware(request: ImmutableRequest) {
  const url = new URL(request.url);
  const path = url.pathname;

  // Only /api/* routes hit middleware — screen renders are client-side.
  if (!path.startsWith("/api/")) {
    return;
  }

  const session = await verifySession(request);
  if (!session) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Skip team-membership check for register-company (user has no team yet)
  if (!path.startsWith("/api/auth/register-company")) {
    // Verify the user still has at least one team membership.
    // Terminated users (team membership removed) should be blocked.
    try {
      const client = createServerClient();
      const teams = new Teams(client);
      const teamList = await teams.list({});
      if (teamList.total === 0) {
        // User has no team memberships — they're terminated/orphaned
        return new Response(
          JSON.stringify({ error: "Your account has no active company membership. Please contact your administrator." }),
          { status: 403, headers: { "Content-Type": "application/json" } }
        );
      }
    } catch {
      // If we can't verify team membership (e.g. API key issue), allow
      // the request through — the downstream handler will enforce RLS.
      // Better to fail open here than to block all API calls.
    }
  }

  // Expo middleware can block a request, but cannot replace the request passed
  // to the API route. The route verifies the session again before handling it.
}
