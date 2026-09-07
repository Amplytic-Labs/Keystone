import { jwtVerify } from "jose";

const SECRET = new TextEncoder().encode(process.env.APPWRITE_JWT_SECRET || "");

export interface SessionPayload {
  userId: string;
  email: string;
}

export async function verifySession(request: Request): Promise<SessionPayload | null> {
  const auth = request.headers.get("authorization") || "";
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  try {
    const { payload } = await jwtVerify(match[1], SECRET, { algorithms: ["HS256"] });
    return { userId: payload.sub as string, email: (payload.email as string) || "" };
  } catch {
    return null;
  }
}
