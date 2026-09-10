import { Client, Account } from "node-appwrite";

export interface SessionPayload {
  userId: string;
  email: string;
}

/**
 * In-memory JWT → session cache. Each API request would otherwise trigger
 * an `account.get()` call to Appwrite Cloud (~150-300ms). For an endpoint
 * like /api/payroll/run that the client polls for status, or for any endpoint
 * called in a loop, this adds up fast.
 *
 * JWTs issued by Appwrite Cloud are valid for 15 minutes by default. We cache
 * the verification result for 60 seconds — short enough that a revoked JWT
 * stops working within a minute, long enough to deduplicate back-to-back
 * calls from the same client.
 *
 * The cache is a simple Map — no LRU eviction needed because:
 *   - Each entry is tiny (~100 bytes)
 *   - The cache naturally churns as JWTs expire (we prune on miss)
 *   - Worst case (10k active JWTs) = 1MB, well within Worker memory limits
 */
const SESSION_CACHE_TTL_MS = 60_000;
const sessionCache = new Map<string, { payload: SessionPayload; expiresAt: number }>();

interface CacheEntry {
  payload: SessionPayload | null;
  expiresAt: number;
}

// We cache both successes and failures (null) — a revoked JWT shouldn't
// trigger a network call on every subsequent request.
const cache = new Map<string, CacheEntry>();

function pruneExpired() {
  const now = Date.now();
  for (const [key, entry] of cache) {
    if (entry.expiresAt <= now) cache.delete(key);
  }
}

export async function verifySession(request: Pick<Request, "headers">): Promise<SessionPayload | null> {
  const auth = request.headers.get("authorization") || "";
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;

  const jwt = match[1];

  // Check cache first
  pruneExpired();
  const cached = cache.get(jwt);
  if (cached !== undefined) {
    return cached.payload;
  }

  // Cache miss — verify with Appwrite
  try {
    const endpoint = process.env.APPWRITE_ENDPOINT || "https://fra.cloud.appwrite.io/v1";
    const projectId = process.env.APPWRITE_PROJECT_ID || "698a0975000d2b5a47df";

    const client = new Client()
      .setEndpoint(endpoint)
      .setProject(projectId)
      .setJWT(jwt);

    const account = new Account(client);
    const user = await account.get();

    const payload: SessionPayload = {
      userId: user.$id,
      email: user.email || "",
    };

    // Cache the success
    cache.set(jwt, { payload, expiresAt: Date.now() + SESSION_CACHE_TTL_MS });
    return payload;
  } catch (err: any) {
    // Only cache AUTH failures (401/403) — don't cache transient errors
    // (500 server error, 429 rate limit, network timeout) because caching
    // those would cause false lockouts for 5 seconds.
    const code = err?.code || err?.status || 0;
    if (code === 401 || code === 403) {
      // Auth failure — JWT is invalid/expired. Cache for 5s.
      cache.set(jwt, { payload: null, expiresAt: Date.now() + 5_000 });
    }
    // Transient errors (500/429/network) — don't cache, let the next
    // request retry immediately.
    return null;
  }
}

/**
 * Invalidate the cache for a specific JWT (e.g. after the user signs out,
 * so the next request with the same JWT is properly rejected).
 */
export function invalidateSessionCache(jwt: string): void {
  cache.delete(jwt);
}

/**
 * Clear the entire session cache (for tests / manual invalidation).
 */
export function clearSessionCache(): void {
  cache.clear();
}
