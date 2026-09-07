import { Client, Account } from "node-appwrite";

export interface SessionPayload {
  userId: string;
  email: string;
}

export async function verifySession(request: Request): Promise<SessionPayload | null> {
  const auth = request.headers.get("authorization") || "";
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;

  try {
    const endpoint = process.env.APPWRITE_ENDPOINT || "https://fra.cloud.appwrite.io/v1";
    const projectId = process.env.APPWRITE_PROJECT_ID || "698a0975000d2b5a47df";

    const client = new Client()
      .setEndpoint(endpoint)
      .setProject(projectId)
      .setJWT(match[1]);

    const account = new Account(client);
    const user = await account.get();

    return {
      userId: user.$id,
      email: user.email || "",
    };
  } catch {
    return null;
  }
}
