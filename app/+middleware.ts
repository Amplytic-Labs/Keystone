import { verifySession } from "@/lib/server/auth/session";

export default async function middleware(request: Request) {
  const path = new URL(request.url).pathname;
  if (path.startsWith("/api/auth/register-company")) {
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
