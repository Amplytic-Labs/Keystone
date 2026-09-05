# Phase 7 — API Endpoint Specification (Expo Router API Routes on Cloudflare Workers)

> **Status**: Authoritative API contract. Every endpoint listed here MUST be implemented exactly as specified — no ad-hoc decisions in code.
> **Target**: **Expo Router API Routes** (`<name>+api.ts` files in the existing Expo app `app/` directory), deployed to **Cloudflare Workers** via the official `expo-server/adapter/workerd` adapter (or, equivalently, hosted on **EAS Hosting**, which is itself a managed Cloudflare Workers runtime).
> **Runtime**: Cloudflare Workers V8 isolate (Web APIs + `node:*` compatibility shims). Same CPU/IO envelope as before (3 MB deployed bundle, 30 s CPU on the paid plan), but the **app and the API now ship from the same Expo Router codebase** — no separate `keystone-web/` Next.js project.
> **Prerequisite**: Read [`03-appwrite-architecture.md`](./03-appwrite-architecture.md) (security model + labels) + [`02a-role-architecture.md`](./02a-role-architecture.md) (role definitions) + [`05-tables-schema.md`](./05-tables-schema.md) (table schemas) first.

---

## ⚠️ Pivot Notice — 2026-09-05

**Previous target**: Next.js 16 App Router on Cloudflare Workers via `@opennextjs/cloudflare`.
**New target**: **Expo Router API Routes** (the `+api.ts` file convention) running inside the *same* Expo project that already lives in this repo.

**Why the pivot**: the Keystone client is already an Expo Router app (`expo-router/entry`, React Native 0.86, Expo SDK 57 — see `package.json`). It made no sense to maintain a *second* JavaScript codebase (Next.js) just to host ~5–15 server-side endpoints when Expo Router now has first-class server-side support:

- **API Routes** — file convention `app/<name>+api.ts`, exported `GET` / `POST` / `PUT` / `PATCH` / `DELETE` / `HEAD` / `OPTIONS`. Uses the standard Web `Request` / `Response` objects (WinterCG-compliant). Docs: <https://docs.expo.dev/router/reference/api-routes>
- **`expo-server`** runtime helper library (`StatusError`, `origin()`, `environment()`, `runTask()` / `deferTask()` for non-blocking work equivalent to Cloudflare's `waitUntil()`, `setResponseHeaders()` for middleware).
- **Cloudflare Workers deployment** — Expo ships a first-party adapter `expo-server/adapter/workerd` (listed as supported in <https://docs.expo.dev/router/web/server-rendering>). EAS Hosting is the turn-key option built on top of Cloudflare Workers (<https://docs.expo.dev/eas/hosting/reference/worker-runtime>).

**What stays identical to the prior Next.js spec**:

- The 5-endpoint honest audit (§3.0) — Appwrite label permissions + per-row RLS still cover ~80% of operations; only ~5 endpoints genuinely need server-side logic.
- The 10 mandatory checks per state-changing endpoint (§2.2).
- The Cloudflare Workers deployment envelope: 3 MB bundle, 30 s CPU, no in-memory state, no TCP/SMTP (so Gmail API via REST stays the recommended email path — see §4.4).
- `node-appwrite` v28+ is Web-API compatible (uses `fetch`) and works inside the Workers V8 isolate unchanged.
- All Appwrite-side schema, label, RLS, Storage, Realtime decisions (these are provider-side, not framework-side).
- Upstash Redis for caching / rate limiting / idempotency (HTTP-based, Workers-compatible).
- `expo-server-sdk` for push notifications (already in the spec — even better fit now since the server and the Expo app share the same `node_modules`).
- `jose` for JWT verification in middleware.
- `zod` for input validation.

**What changes in code terms**:

| Concept | Before (Next.js) | After (Expo Router) |
|---|---|---|
| File location | `app/api/<domain>/<action>/route.ts` | `app/api/<domain>/<action>+api.ts` (or `app/<domain>/<action>+api.ts` — pick one and stay consistent) |
| Exported handler | `export async function POST(request: Request)` | `export async function POST(request: Request)` (identical signature, standard Web `Request` / `Response`) |
| Project root | separate `keystone-web/` repo | this repo (`Keystone/`) — same `package.json`, same Metro bundler, same `tsconfig.json` |
| Server config | `next.config.js` + `wrangler.toml` | `app.json` with `web.output: "server"` + `wrangler.toml` (or `eas.json` for EAS Hosting) |
| JWT verification | `middleware.ts` at repo root | `app/+middleware.ts` (Expo Router middleware convention) — uses `setResponseHeaders()` from `expo-server` to inject `x-user-id` / `x-user-email` |
| Server bundle entry | `@opennextjs/cloudflare` | `expo-server/adapter/workerd` (Cloudflare adapter) — or zero-config on EAS Hosting |
| Env var prefix | `NEXT_PUBLIC_*` for client-visible | `EXPO_PUBLIC_*` for client-visible (server API routes have access to **all** env vars, not just the prefixed ones — same as Next.js) |
| Relative `fetch('/api/...')` from native | needed a custom origin | built-in: set `origin` in `app.json` → `expo-router` plugin config (or `EXPO_UNSTABLE_DEPLOY_SERVER=1` during EAS Build to auto-link) |
| Bundling | Next.js + webpack | Metro (same bundler as the RN client) — API routes are CommonJS for now (ESM is on the Expo roadmap) |

**Migration cost**: low. Each `route.ts` file becomes a `+api.ts` file with the same body. The biggest delta is in `lib/` (the server-side utilities — `verifySession`, `checkRoleInCompany`, `auditLog`, `rateLimit`, `withTransaction`, `sendEmail`, `sendPushNotification`) which move into a `lib/server/` folder inside this repo and gain an `expo-server` import where useful (e.g. `runTask` instead of `ctx.waitUntil`). See §12 (Implementation order) for the rewrite plan.

**Full pivot rationale and historical Next.js context**: see [`09-pivot-to-expo-api-routes.md`](./09-pivot-to-expo-api-routes.md).

---

## 1. Technology Stack

### Core (all bundle-size-aware)

| Library | Version | Bundle ~ | Purpose |
|---|---|---|---|
| `expo` | ~57.0 | n/a (framework) | Already in `package.json`. Powers the Expo Router app + API Routes. |
| `expo-router` | ~57.0 | n/a | Already in `package.json`. File-based router for both client screens and `+api.ts` server endpoints. |
| `expo-server` | latest (SDK 54+) | ~30 KB | Server runtime helpers — `StatusError`, `origin()`, `environment()`, `runTask()` / `deferTask()`, `setResponseHeaders()`. Docs: <https://docs.expo.dev/router/reference/api-routes>. |
| `react` | 19+ | 45 KB | UI runtime (already installed for the RN client). |
| `typescript` | ~6.0 | n/a | Type safety, `strict: true`. Same `tsconfig.json` covers both client and server code. |
| `tailwindcss` | 4+ | n/a | Styling (already installed via `uniwind` for the RN client). |

### Cloudflare Workers / hosting adapter

| Library | Version | Bundle ~ | Purpose |
|---|---|---|---|
| `expo-server/adapter/workerd` | bundled with `expo-server` | n/a | First-party adapter that exposes `createRequestHandler` for the Cloudflare Workers (`workerd`) runtime. Docs: <https://docs.expo.dev/router/web/server-rendering>. |
| `wrangler` | latest | dev-only | Cloudflare Workers CLI — used for `wrangler deploy`, `wrangler secret put`, `wrangler tail`. |
| — or `eas-cli` | latest | dev-only | If using EAS Hosting (`eas hosting:deploy dist`) — zero-config Cloudflare Workers under the hood. Docs: <https://docs.expo.dev/eas/hosting>. |

### Appwrite (server-side only — never in client bundles)

| Library | Version | Bundle ~ | Purpose |
|---|---|---|---|
| `node-appwrite` | 28+ | 500 KB | Server SDK — used ONLY inside `+api.ts` files, `lib/server/*`, and `app/+middleware.ts`. NEVER imported from client screens (anything under `app/(tabs)`, `app/(admin)`, etc. that ships in the RN bundle). Metro's "secret stripping" pass (via `expo/metro-config`) enforces this — secrets in `+api.ts` files are excluded from the client bundle. |
| `appwrite` | 18+ | 200 KB | Client SDK — used by RN screens for direct RLS-protected reads (`listRows`, `getRow`). Already in the project for client-side Appwrite calls. |

**Cloudflare note**: `node-appwrite` v28 is Web-API-compatible (uses `fetch`, no Node-only modules). Safe for Workers — same constraint as the prior Next.js spec, no change.

### Validation + forms

| Library | Version | Bundle ~ | Purpose |
|---|---|---|---|
| `zod` | 3+ | 60 KB | Schema validation — EVERY API input MUST pass through a Zod schema. |
| `react-hook-form` | 7+ | 30 KB | Form state in Client Components (already used by RN screens). |
| `@hookform/resolvers` | 3+ | 5 KB | Zod resolver for RHF. |

> **Removed**: `next-safe-action` (Next.js Server Actions helper). Expo Router API Routes don't have an equivalent "Server Action" abstraction yet — we call them via plain `fetch('/api/...')` from the client and validate input with Zod inside the `+api.ts` handler. Type-safety across the wire is achieved by sharing the Zod schema module between client and server (both live in the same repo).

### Data fetching (client-side)

| Library | Version | Bundle ~ | Purpose |
|---|---|---|---|
| `@tanstack/react-query` | 5+ | 50 KB | Caching, mutations, optimistic updates. Already used by the RN client for Appwrite reads. |

### Auth + JWT

| Library | Version | Bundle ~ | Purpose |
|---|---|---|---|
| `jose` | 5+ | 50 KB | JWT verification in middleware (don't trust client claims) |

**Auth flow**: Client (RN app on iOS/Android, or the web build) calls `account.createEmailPasswordSession()` (Appwrite client SDK) → gets JWT → Appwrite sets its own session cookie on its own domain → every subsequent relative `fetch('/api/...')` from the RN app automatically targets the deployed server origin (configured via `app.json` → `expo-router` plugin → `origin`, or auto-wired during EAS Build via `EXPO_UNSTABLE_DEPLOY_SERVER=1`). The Expo Router `app/+middleware.ts` then verifies the JWT via `jose` and stashes `userId` / `email` on the request context using `setResponseHeaders()` from `expo-server`. Downstream `+api.ts` handlers read those headers. (Cookie semantics differ from Next.js — see §6 for the updated middleware implementation.)

### Rate limiting (Cloudflare Workers stateless)

| Library | Version | Bundle ~ | Purpose |
|---|---|---|---|
| `@upstash/ratelimit` | latest | 10 KB | Rate limit logic (sliding window) |
| `@upstash/redis` | latest | 20 KB | HTTP-based Redis (Workers-compatible — no persistent in-memory state) |

**Why Upstash**: Cloudflare Workers are stateless — in-memory rate limiters don't work across invocations. Upstash Redis is HTTP-based, works in Workers. Unchanged from the prior Next.js spec.

### Logging

| Library | Version | Bundle ~ | Purpose |
|---|---|---|---|
| `pino` | 9+ | 100 KB (production build is smaller) | Structured logging. Use `pino/pretty` only in dev. |

**Cloudflare note**: Logs go to `console.log` which Cloudflare captures. Configure `pino` to write to stdout only. Same constraint as before — V8 isolates don't have filesystems.

### Utilities

| Library | Version | Bundle ~ | Purpose |
|---|---|---|---|
| `date-fns` | 3+ | tree-shakeable | Date handling (timezone-aware) |
| `lucide-react` | latest | per-icon | Icons (tree-shakeable) — for web build only; native already uses `react-native-vector-icons`. |
| `expo-server-sdk` | latest | 30 KB | Push notifications — same library the RN app already uses to *receive* notifications; the server side uses it to *send*. Already in the prior spec; even better fit now since client and server share the same `package.json`. |

### Forbidden libraries (bundle bloat or CVE history)

| Library | Why forbidden |
|---|---|
| `axios` | Already forbidden — `package.json` lists `axios` as a dep but new server code MUST use `fetch` (built into Workers, 0 KB). TODO: remove `axios` from `package.json` in a follow-up cleanup PR. |
| `lodash` (full) | Prototype pollution history. Use `lodash-es` per-method imports if needed, or native JS. |
| `moment` | Deprecated + 70 KB. Use `date-fns`. |
| `express` | Not Worker-compatible. Use Expo Router API Routes directly. |
| `helmet`, `cors` | Not needed — Expo Router API Routes use Web-standard `Response` objects with explicit `headers`. CORS is set on a per-route basis via the standard `Headers` API. |
| `next`, `@opennextjs/cloudflare` | Removed in the 2026-09-05 pivot. We no longer ship a Next.js app alongside the Expo client. |

---

## 2. Universal Patterns (apply to EVERY API endpoint)

> **Pivot 2026-08-23**: Originally this doc specified ~50 API endpoints. After fixing the label-based permission model (replacing `create("users")` with `create("label:keystoneX")` + per-row RLS using `Role.team(companyId, role)`), **most operations are now safe via the Appwrite client SDK directly** — no API endpoint needed. Appwrite enforces table-level labels (coarse gate) + per-row RLS (per-tenant isolation) server-side. Adding API endpoints on top would burn resources (Cloudflare Workers CPU, code maintenance) for no security benefit.
>
> **Current count: ~15 API endpoints + ~40 client SDK operations.** The 10 mandatory checks below apply ONLY to the ~15 API endpoints. Client SDK operations are protected by Appwrite's native permission system — no additional checks needed.

### 2.0 Hybrid model — client SDK vs API endpoint decision

**Use client SDK directly** (no API endpoint) when ALL of these are true:
1. The operation is a read (RLS enforces tenant isolation).
2. The operation is a self-service write where the row only contains the caller's own data (e.g., apply leave, check in, submit expense).
3. The operation does NOT require server-side validation that Appwrite can't express (e.g., "manager can approve only direct reports" requires `reports_to` join — Appwrite can't do this in RLS).
4. The operation does NOT require sending email/push notifications as a side effect.
5. The operation does NOT require an API key (e.g., creating Appwrite accounts, deleting user sessions, updating user labels).
6. The operation does NOT require idempotency or multi-table transactions.
7. The operation is NOT a heavy operation (>30s CPU on Cloudflare Workers).

**Use an API endpoint** when ANY of these are true:
- Server-side validation is needed (direct-report checks, pay grade bounds, business rules).
- Side effects are needed (email, push, audit log beyond what Appwrite captures).
- API key access is required (account creation, label sync, session deletion).
- Multi-table transaction (write to 2+ tables atomically).
- Heavy operation (>30s — delegate to Appwrite Cloud Function).
- Idempotency required.

### 2.0.1 Auth model — client SDK manages session directly

The client (Expo RN app on iOS/Android, or the web build) calls Appwrite Cloud directly. Appwrite manages the JWT in its own cookie on the Appwrite domain — Expo Router is NOT a proxy for client SDK calls. The Expo Router server only verifies the JWT for the ~5–15 endpoints that genuinely need server-side logic.

**Flow**:
1. User enters email + password on the RN client.
2. Client calls `account.createEmailPasswordSession(email, password)` (Appwrite client SDK) directly against Appwrite Cloud.
3. Appwrite verifies password, signs JWT with `APPWRITE_JWT_SECRET`, returns JWT.
4. Appwrite sets the JWT in a cookie on the Appwrite domain (managed by the Appwrite SDK, not by Expo Router).
5. Subsequent client SDK calls (`tablesDB.listRows()`, etc.) automatically include the JWT.
6. Appwrite enforces table-level label permissions + per-row RLS on every call.
7. For the ~5–15 API endpoints (e.g., `app/api/leave/[id]/approve+api.ts`), the client uses a relative `fetch('/api/leave/.../approve', { ... })`. Expo Router polyfills `URL` and `window.location` on native so relative URLs resolve to the configured `origin` (see §1). The `app/+middleware.ts` then extracts the JWT from the Appwrite session cookie header, verifies it via `jose`, and uses `setResponseHeaders()` from `expo-server` to inject `x-user-id` / `x-user-email` for the downstream `+api.ts` handler.

**CORS configuration**: in Appwrite Console → Settings → Platforms, add:
- Web platform: hostname `keystone.amplytic.dev` (or whichever domain the Cloudflare Worker / EAS Hosting alias is bound to)
- Expo platform: bundle ID `com.amplytic.keystone` (matches `app.json` → `expo.slug` + `ios.bundleIdentifier` + `android.package`)

This allows the client SDK to call Appwrite Cloud directly from these origins.

> **Note on cookie semantics**: Appwrite's session cookie is `SameSite=Lax` by default and lives on `cloud.appwrite.io`. When the Expo Router server (on a different origin, e.g. `keystone.amplytic.dev`) needs to read it, the client must send it cross-origin via `fetch(url, { credentials: 'include' })`. The Appwrite project's platform list MUST include the Expo Router server's origin, and the Appwrite server must respond with `Access-Control-Allow-Credentials: true` plus an `Access-Control-Allow-Origin` echo that matches the calling origin (NOT `*`). This is the same constraint Next.js had — nothing about the pivot changes Appwrite-side CORS configuration.

### 2.0.2 Caching for client SDK operations

Client SDK calls go directly to Appwrite Cloud — they bypass our Redis cache. To stay within read quotas, the **client should cache reads locally**:

- Use `@tanstack/react-query` with appropriate `staleTime`:
  - Employee directory: 5 min
  - Own leave balances: 30 sec
  - Company config: 1 hour
  - Notifications: 0 (always fresh — Realtime handles this when implemented)
- For server-side API endpoints, use Redis cache per §8.

### 2.0.3 Appwrite Console platform setup (one-time)

1. Appwrite Console → Settings → Platforms → Add Platform → Web App
   - Name: Keystone Web
   - Hostname: `keystone.amplytic.dev` (or your Cloudflare Workers / EAS Hosting alias)
2. Appwrite Console → Settings → Platforms → Add Platform → Apple iOS OR Android
   - For Expo: bundle ID `com.amplytic.keystone` (matches `app.json` → `expo.slug` and the native bundle IDs)
3. Appwrite Console → Settings → OAuth2 and JWT → Enable JWT
4. Appwrite Console → Settings → Auth → Configure auth providers (email/password, Google, Microsoft)

---

Every API route in `app/api/**/*+api.ts` MUST follow these patterns. No exceptions.

### 2.1 File structure convention

```
app/api/<domain>/<action>+api.ts
# or, equivalently (pick one and stay consistent):
app/<domain>/<action>+api.ts
```

Example: `app/api/leave/apply+api.ts`, `app/api/leave/[id]/approve+api.ts`.

> **Why the `+api.ts` suffix**: this is the Expo Router file convention for "this file is a server route handler, not a screen." Files suffixed with `+api.ts` are bundled into the **server** bundle (Cloudflare Workers / EAS Hosting) and are **stripped from the client bundle** by Metro's secret-stripping pass. Anything imported by a `+api.ts` file is also kept out of the client — so secrets and `node-appwrite` imports stay server-side.

Each route file exports `POST`, `GET`, `PUT`, `PATCH`, `DELETE`, `HEAD`, and/or `OPTIONS` as named async functions with the standard Web `Request` / `Response` signature:

```typescript
// app/api/leave/[id]/approve+api.ts
import { StatusError } from 'expo-server';
import { z } from 'zod';
import { verifySession } from '@/lib/server/auth/session';
// ... etc.

const ApproveSchema = z.object({ /* ... */ });

export async function POST(request: Request, { id }: Record<string, string>) {
  const session = await verifySession(request);
  if (!session) throw new StatusError(401, 'Unauthorized');
  // ... rest of the 10 mandatory checks (see §2.2) ...
  return Response.json({ id, status: 'approved' });
}
```

Unsupported methods automatically return `405 Method not allowed`. Uncaught throws automatically return `500 Internal server error` (or, if the thrown value is a `StatusError`, the status code you supplied). You can also `throw Response.redirect(url, 302)` to short-circuit with a redirect.

### 2.2 The 10 mandatory checks (in order)

Every state-changing endpoint (`POST`/`PUT`/`DELETE`) MUST perform these checks in this exact order. Skipping any is a security bug.

```typescript
// Universal endpoint skeleton — copy this for every new endpoint
// File: app/api/leave/[id]/approve+api.ts  (or app/api/<domain>/<action>+api.ts)
import { StatusError } from 'expo-server';
import { z } from 'zod';
import { verifySession } from '@/lib/server/auth/session';
import { checkRoleInCompany } from '@/lib/server/auth/checks';
import { rateLimit } from '@/lib/server/ratelimit';
import { auditLog } from '@/lib/server/audit';
import { logger } from '@/lib/server/logger';
import { withTransaction } from '@/lib/server/transaction';

const InputSchema = z.object({
  // ... define every input field explicitly
});

export async function POST(request: Request, params: Record<string, string>) {
  // ─── CHECK 1: Authentication (verify JWT) ──────────────────────────────
  const session = await verifySession(request);
  if (!session) throw new StatusError(401, 'Unauthorized');

  // ─── CHECK 2: Rate limiting ─────────────────────────────────────────────
  // `request.ip` is undefined in Workers — use the `CF-Connecting-IP` header instead.
  const ip = request.headers.get('cf-connecting-ip') ?? request.headers.get('x-forwarded-for') ?? 'unknown';
  const allowed = await rateLimit(session.userId, ip);
  if (!allowed) throw new StatusError(429, 'Too many requests');

  // ─── CHECK 3: Input validation (Zod) ───────────────────────────────────
  const body = await request.json().catch(() => null);
  if (!body) throw new StatusError(400, 'Invalid JSON');
  const parsed = InputSchema.safeParse(body);
  if (!parsed.success) {
    throw new StatusError(422, JSON.stringify({ error: 'Validation failed', details: parsed.error.flatten() }));
  }
  const input = parsed.data;

  // ─── CHECK 4: Authorization — role in SPECIFIC company ──────────────────
  const hasRole = await checkRoleInCompany(session.userId, input.companyId, ['hr', 'administrator', 'owner']);
  if (!hasRole) throw new StatusError(403, 'Forbidden');

  // ─── CHECK 5: Tenant isolation — verify target resource belongs to caller's company ─
  // (For endpoints operating on an existing resource — e.g., update leave request by ID)
  // const target = await tablesDB.getRow({ databaseId, tableId: 'leave_requests', rowId: input.leaveRequestId });
  // if (target.company_id !== input.companyId) throw new StatusError(404, 'Not found');
  // ^ Return 404 (not 403) to avoid leaking existence across tenants

  // ─── CHECK 6: Business rule validation ──────────────────────────────────
  // (Domain-specific: e.g., "manager can only approve leave for direct reports")
  // if (caller.role === 'manager') {
  //   const requester = await getUser(input.leaveRequest.user_id);
  //   if (requester.reports_to !== session.userId) throw new StatusError(403, 'Not your direct report');
  // }

  // ─── CHECK 7: Idempotency (for operations that shouldn't be retried) ────
  // (Only for: runPayroll, transferOwnership, deleteCompany, bulk operations)
  // if (input.idempotencyKey) {
  //   const existing = await checkIdempotency(input.idempotencyKey);
  //   if (existing) return Response.json(existing.result);
  // }

  // ─── CHECK 8: Transaction — wrap multi-write operations ─────────────────
  const result = await withTransaction(async (txId) => {
    // ... perform all writes here (createRow, updateRow, audit log) ...
    // If any fails, the transaction rolls back automatically.
    return { /* result data */ };
  });

  // ─── CHECK 9: Audit logging ─────────────────────────────────────────────
  await auditLog({
    company_id: input.companyId,
    actor_user_id: session.userId,
    action: 'leave_approved',  // action verb in past tense
    target_type: 'leave_request',
    target_id: input.leaveRequestId,
    payload: { old_status: 'pending', new_status: 'approved' },
    ip_address: ip,
    user_agent: request.headers.get('user-agent') || '',
  });

  // ─── CHECK 10: Output sanitization — never leak internal fields ─────────
  const sanitized = {
    id: result.id,
    status: result.status,
    // ... explicitly listed fields only — never $permissions, never internal metadata
  };

  logger.info({ userId: session.userId, action: 'leave_approved', targetId: input.leaveRequestId });
  return Response.json(sanitized);
}
```

> **Pattern notes** (Expo Router API Routes vs prior Next.js version):
> - Throw `StatusError` from `expo-server` instead of returning a `Response` with an error status. Expo Router converts these into proper HTTP error responses automatically. (You may still `return Response.json(..., { status: 422 })` directly if you prefer — both are valid.)
> - `request.ip` does NOT exist on the Web standard `Request` object. Use the `cf-connecting-ip` header that Cloudflare Workers sets automatically, falling back to `x-forwarded-for` for local dev.
> - The second parameter to the handler is the route params object (e.g. `{ id }` for `[id]+api.ts`). With Next.js it was wrapped in a `{ params: Promise<{ id: string }> }` shape; with Expo Router API Routes it's a plain synchronous `Record<string, string>`.
> - Imports use the `@/lib/server/*` prefix to keep them visually separate from the RN client's `@/lib/*` utilities (which ship in the client bundle).
> - Async side-effects (e.g., sending a push notification) should use `runTask(async () => { ... })` from `expo-server` instead of `await`-ing in-band — this is the Cloudflare Workers `waitUntil()` equivalent and prevents the Worker from being killed mid-task.

### 2.3 Authentication — `verifySession()`

Implementation in `lib/server/auth/session.ts`:

```typescript
import { jwtVerify } from 'jose';

const SECRET = process.env.APPWRITE_JWT_SECRET!;  // Appwrite project's JWT secret

export async function verifySession(request: Request): Promise<{ userId: string; email: string } | null> {
  const cookie = request.headers.get('cookie') || '';
  const sessionMatch = cookie.match(/appwrite-session=([^;]+)/);
  if (!sessionMatch) return null;
  
  const jwt = sessionMatch[1];
  try {
    const { payload } = await jwtVerify(jwt, new TextEncoder().encode(SECRET));
    return {
      userId: payload.sub as string,        // Appwrite user ID
      email: payload.email as string,
    };
  } catch {
    return null;  // invalid or expired
  }
}
```

**Critical**: Never trust client-sent `userId` in request body. Always extract from JWT.

### 2.4 Authorization — `checkRoleInCompany()`

Implementation in `lib/server/auth/checks.ts`:

```typescript
import { Client, Teams } from 'node-appwrite';

const client = new Client()
  .setEndpoint(process.env.APPWRITE_ENDPOINT!)
  .setProject(process.env.APPWRITE_PROJECT_ID!)
  .setKey(process.env.APPWRITE_API_KEY!);  // server-side API key with teams.read scope

const teams = new Teams(client);

export async function checkRoleInCompany(
  userId: string,
  companyId: string,
  requiredRoles: string[]
): Promise<boolean> {
  try {
    const membershipList = await teams.listMemberships({
      teamId: companyId,
      queries: [`equal("userId", "${userId}")`],
    });
    if (membershipList.total === 0) return false;
    const userRoles = membershipList.memberships[0].roles;
    return requiredRoles.some(r => userRoles.includes(r));
  } catch {
    return false;
  }
}
```

**Why this exists**: Appwrite's label-based table-level permission only checks "is this user HR somewhere?" — not "in this specific company". This function closes that gap.

### 2.5 Rate limiting — `rateLimit()`

Implementation in `lib/server/ratelimit.ts`:

```typescript
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_URL!,
  token: process.env.UPSTASH_REDIS_TOKEN!,
});

const ratelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(60, '1 m'),  // 60 requests per minute default
  analytics: true,
});

export async function rateLimit(userId: string, ip: string): Promise<boolean> {
  // Rate limit per-user (for authenticated requests) OR per-IP (for unauthenticated)
  const identifier = userId || ip;
  const { success } = await ratelimit.limit(identifier);
  return success;
}
```

**Per-endpoint overrides**: auth endpoints use stricter limits (5/min for login attempts), expensive operations use looser (1/min for `runPayroll`).

### 2.6 Audit logging — `auditLog()`

Implementation in `lib/server/audit.ts`:

```typescript
import { Client, TablesDB } from 'node-appwrite';
import { logger } from './logger';

const client = new Client()
  .setEndpoint(process.env.APPWRITE_ENDPOINT!)
  .setProject(process.env.APPWRITE_PROJECT_ID!)
  .setKey(process.env.APPWRITE_API_KEY!);

const tablesDB = new TablesDB(client);

export async function auditLog(entry: {
  company_id: string;
  actor_user_id: string;
  action: string;
  target_type?: string;
  target_id?: string;
  payload?: Record<string, any>;
  ip_address?: string;
  user_agent?: string;
}): Promise<void> {
  try {
    await tablesDB.createRow({
      databaseId: process.env.APPWRITE_DATABASE_ID!,
      tableId: 'audit_logs',
      rowId: 'unique()',
      data: {
        company_id: entry.company_id,
        actor_user_id: entry.actor_user_id,
        action: entry.action,
        target_type: entry.target_type || '',
        target_id: entry.target_id || '',
        payload: JSON.stringify(entry.payload || {}),
        ip_address: entry.ip_address || '',
        user_agent: entry.user_agent || '',
        created_at: new Date().toISOString(),
      },
      // audit_logs has rowSecurity: false — governed by table-level permissions
      // API key (server-side) can write freely
      permissions: [],
    });
  } catch (err) {
    // NEVER let audit logging failure break the main operation
    logger.error({ err, entry }, 'audit_log_write_failed');
  }
}
```

### 2.7 Transaction safety — `withTransaction()`

Implementation in `lib/server/transaction.ts`:

```typescript
import { Client, TablesDB } from 'node-appwrite';

const client = new Client()
  .setEndpoint(process.env.APPWRITE_ENDPOINT!)
  .setProject(process.env.APPWRITE_PROJECT_ID!)
  .setKey(process.env.APPWRITE_API_KEY!);

const tablesDB = new TablesDB(client);

export async function withTransaction<T>(fn: (txId: string) => Promise<T>): Promise<T> {
  const tx = await tablesDB.createTransaction({ databaseId: process.env.APPWRITE_DATABASE_ID! });
  try {
    const result = await fn(tx.$id);
    return result;
    // Note: Appwrite auto-commits when the transaction completes successfully
  } catch (err) {
    // Appwrite auto-rolls-back on failure
    throw err;
  }
}
```

Use for any operation that writes to 2+ tables (e.g., `inviteEmployee` writes to `users`, `notifications`, `audit_logs`).

---

## 3. Endpoint Catalog

Total: **~15 API endpoints** + **~40 client SDK operations**. Each API endpoint is specified with: path, method, auth, input schema, output schema, mandatory checks, side effects, error cases, rate limit.

### 3.0 Operation classification — full matrix

Every operation in Keystone is classified as either **client SDK** (no API endpoint — Appwrite enforces permissions) or **API endpoint** (server-side logic required).

#### Client SDK operations (no API endpoint needed)

These operations are safe to perform directly from the client SDK (Expo RN app, or the web build of the same Expo project) because Appwrite's table-level label permissions + per-row RLS enforce everything. The client must:
- Authenticate via `account.createEmailPasswordSession()` (sets Appwrite cookie automatically).
- Use the `appwrite` client SDK package (NOT `node-appwrite`).
- Set per-row permissions correctly when creating rows (per the patterns in `05-tables-schema.md`).

**Reads** (RLS enforces tenant isolation + label gates enforce coarse access):
- `tablesDB.listRows('users')` — list employees (RLS returns only caller's company)
- `tablesDB.getRow('users', id)` — get one employee
- `tablesDB.listRows('leave_requests')` — list leave requests (RLS returns own + reports' if manager + all if HR)
- `tablesDB.listRows('attendance_records')` — list attendance (own, reports', or all per role)
- `tablesDB.listRows('payslips')` — list payslips (own only — RLS enforces via `Role.user(userId)`)
- `tablesDB.listRows('documents')` — list documents
- `tablesDB.listRows('candidates')` — list candidates (HR+ only — table-level `keystoneHr` label)
- `tablesDB.listRows('announcements')` — list announcements (all company members)
- `tablesDB.listRows('notifications')` — list own notifications (`Role.user(targetUserId)` RLS)
- `tablesDB.listRows('expense_claims')` — list expenses
- `tablesDB.listRows('goals')` — list goals
- `tablesDB.listRows('reviews')` — list reviews
- `tablesDB.listRows('assets')` — list assets
- `tablesDB.listRows('shifts')` — list shifts
- `tablesDB.listRows('courses')` — list courses
- `tablesDB.listRows('surveys')` — list surveys
- `tablesDB.listRows('audit_logs')` — list audit logs (administrator only — table-level `keystoneAdministrator` read + `rowSecurity: false`)
- All other list/get operations

**Self-service writes** (employee creates own row; per-row RLS protects):
- `tablesDB.createRow('leave_requests', {...})` — apply for leave (employee)
- `tablesDB.createRow('attendance_records', {...})` — check in (employee)
- `tablesDB.updateRow('attendance_records', id, {check_out_time})` — check out (employee, self only)
- `tablesDB.createRow('expense_claims', {...})` — submit expense claim (employee)
- `tablesDB.createRow('travel_trips', {...})` — submit travel request (employee)
- `tablesDB.createRow('tickets', {...})` — raise helpdesk ticket (employee)
- `tablesDB.createRow('mood_checkins', {...})` — mood check-in (employee)
- `tablesDB.createRow('recognitions', {...})` — give recognition (employee)
- `tablesDB.createRow('survey_responses', {...})` — submit survey response (employee)
- `tablesDB.createRow('goals', {...})` — create personal goal (employee, for `category=personal`)
- `tablesDB.updateRow('goals', id, {progress})` — update goal progress (self)
- `tablesDB.createRow('notifications', {...})` — system writes (but clients don't call this)
- `tablesDB.updateRow('notifications', id, {is_read: true})` — mark as read (self, per-row RLS allows)

**HR/Admin/Owner writes** (client SDK works — table-level `keystoneHr`/`keystoneAdministrator`/`keystoneOwner` label gate + per-row RLS):
- `tablesDB.createRow('users', {...})` — add employee record (HR) — but if creating Appwrite Auth account needed, use API endpoint
- `tablesDB.updateRow('users', id, {...})` — update employee (HR+, per-row RLS)
- `tablesDB.createRow('candidates', {...})` — add candidate (HR)
- `tablesDB.updateRow('candidates', id, {current_stage})` — advance candidate (HR) — but state-machine validation requires API endpoint
- `tablesDB.createRow('announcements', {...})` — create announcement (HR)
- `tablesDB.createRow('courses', {...})` — create course (HR)
- `tablesDB.createRow('assets', {...})` — register asset (HR)
- `tablesDB.createRow('shifts', {...})` — create shift (HR)
- `tablesDB.createRow('departments', {...})` — create department (HR/Admin)
- `tablesDB.createRow('locations', {...})` — create location (HR/Admin)
- `tablesDB.createRow('holidays', {...})` — create holiday (HR/Admin)
- `tablesDB.createRow('leave_types', {...})` — create leave type (HR)
- `tablesDB.createRow('pay_grades', {...})` — create pay grade (Administrator) — table-level `keystoneAdministrator` label gate
- `tablesDB.createRow('payscale_config', {...})` — set pay scale config (Administrator)
- `tablesDB.createRow('onboarding_templates', {...})` — create template (Administrator)
- `tablesDB.createRow('onboarding_cases', {...})` — create onboarding case (HR)
- `tablesDB.createRow('onboarding_tasks', {...})` — create tasks (HR, usually auto-from template)
- `tablesDB.updateRow('onboarding_tasks', id, {status: 'completed'})` — mark task complete (assignee, per-row RLS)
- `tablesDB.createRow('offboarding_cases', {...})` — initiate offboarding (HR) — but finalization is API endpoint
- `tablesDB.createRow('company_roles', {...})` — create custom role (Owner)
- `tablesDB.createRow('reviews', {...})` — create review (HR/Manager)
- `tablesDB.updateRow('reviews', id, {rating, feedback})` — submit review (reviewer, per-row RLS)

**Team operations** (Appwrite enforces "owner only" natively):
- `teams.updateMembershipRoles(teamId, membershipId, [newRoles])` — change role (Owner only — Appwrite enforces)
  - **BUT**: after role change, must call `/api/sync-labels` to recompute user labels
- `teams.deleteMembership(teamId, membershipId)` — remove employee (Owner/Administrator)
  - **BUT**: must call `/api/offboarding/:id/finalize` (server-side) to revoke access properly
- `teams.list()` — list companies user belongs to
- `teams.getMembership(teamId, userId)` — get user's roles in company

**Storage operations** (per-file RLS enforces):
- `storage.getFile('employee-documents', fileId)` — download own doc (per-file RLS)
- `storage.getFileView('payslips', fileId)` — view own payslip PDF (per-file RLS)
- `storage.getFile('candidate-resumes', fileId)` — HR downloads candidate resume
- `storage.getFile('expense-receipts', fileId)` — view receipt (self or approver)

#### API endpoints (server-side logic required — honest audit 2026-08-23, final)

After auditing every operation, only **5 endpoints** genuinely require server-side logic. Every other operation can be done via client SDK because Appwrite's label permissions + per-row RLS enforce everything.

| Endpoint | Tier | Why API endpoint (not client SDK) |
|---|---|---|
| `POST /api/sync-labels` | 2 | Calls `users.updateLabels()` which requires API key. Called after any client-side team membership change. |
| `POST /api/salary-changes` | **1** | Validates new salary is within pay grade bounds (server-side, not UX hint — wrong salaries cascade into payroll and are hard to reverse). Requires owner approval if outside bounds. Creates `salary_changes` row + sends notification. |
| `POST /api/offboarding/:id/finalize` | **1** | Calls `account.deleteSessions(targetUserId)` for ANOTHER user (client SDK can only delete own session). Rewrites per-row RLS on sensitive rows. Idempotent + retry logic. Heavy — may exceed 30s for large users. |
| `POST /api/payroll/run` | **1** | Heavy batch operation: fetches all employees, computes pay, writes `payslips` rows with `breakdown_json` (data, not PDF — PDFs are client-side). **Includes `verifyPayroll` step** that recomputes totals independently and compares to stored values before finalizing. Exceeds 30s for 50+ employees — delegates to Appwrite CF. |
| `POST /api/employees/bulk-import` | 1 (heavy) | Heavy batch: parses CSV, creates many Appwrite accounts + team memberships + label syncs. Always Appwrite CF. |

**Total: 5 API endpoints.** Everything else is client SDK.

### Plans / Subscriptions — DEFERRED (Education period)

> **Decision 2026-08-23**: Keystone is on Appwrite Education plan (Pro-tier limits, cannot commercialize for ~1 year). On launch, every company gets "Free with Pro-tier limits" — all features enabled, no gating needed.
>
> **What this means**:
> - No `plans` table needed (only one plan exists — Free with Pro limits)
> - No `subscriptions` table needed (every company is on Free)
> - No upgrade API endpoint (nothing to upgrade to during the free year)
> - Reading plan info is just a constant in the frontend (no DB query needed)
>
> **When education ends (~1 year)**, add:
> 1. `plans` table (free, pro, enterprise tiers)
> 2. `subscriptions` table (one row per company, links company → plan, billing status)
> 3. `POST /api/subscriptions/:companyId/upgrade` API endpoint (Tier 1 — billing action, must be server-side)
> 4. Feature gating in `company_preferences.enabled_features` (Pro-only features like advanced_analytics)
>
> **What we CAN limit per plan tier** (when we start commercializing):
> - Storage (track in `companies.storage_used_bytes`, block uploads when over limit)
> - Number of employees (block invites when over plan cap)
> - Feature access (via `enabled_features`)
> - Number of companies per owner
> - Payroll runs per month
>
> **What we CAN'T easily limit**:
> - Per-tenant reads/writes (Appwrite tracks globally, not per-tenant)
> - Realtime connections per company

### The remaining endpoints share 3 root causes

1. **Updating user labels** (`users.updateLabels()`) — requires Server SDK + API key. Client SDK can't modify labels.
   - Affects: `sync-labels`

2. **Deleting another user's session** (`account.deleteSessions(targetUserId)`) — client SDK can only delete the CALLER's own session, not another user's. Required for offboarding.
   - Affects: `offboarding/:id/finalize`

3. **Heavy batch operations** (>30s CPU) — Cloudflare Workers' 30s limit. Multi-row writes, CSV parsing, payroll computation.
   - Affects: `payroll/run`, `employees/bulk-import`, `offboarding/:id/finalize` (for large users)

4. **Tier 1 financial validation** — server-side validation against pay grades for salary changes (UX hint is insufficient for money).
   - Affects: `salary-changes`

### Operations I originally specified as API endpoints but are actually client SDK (honest audit, final)

These were in my original spec as API endpoints. After the audit, they're client SDK operations:

| Operation | Original "justification" (wrong) | Why client SDK works |
|---|---|---|
| ~~`POST /api/auth/register-company`~~ | "Creates Appwrite account + Team + syncs labels — needs API key" | `account.create()` is client SDK. `teams.create()` is client SDK (any authenticated user can create a team — they become the owner). Insert `companies`/`users`/`departments`/`payscale_config`/`company_preferences` rows is client SDK. Only label sync needs server-side — call `/api/sync-labels` after. |
| ~~`POST /api/auth/login`~~ | "Sets httpOnly cookie for Expo Router server portions" | Client SDK calls `account.createEmailPasswordSession()` directly. Appwrite sets its own cookie on the Appwrite domain. Expo Router middleware reads it. No API endpoint. |
| ~~`POST /api/auth/logout`~~ | "Kills Appwrite session + clears cookie + deactivates device tokens" | `account.deleteSession('current')` is client SDK. Device token deactivation: client SDK deletes own `device_tokens` row. |
| ~~`POST /api/auth/forgot-password`~~ | "Rate-limited (server-side) — also always returns 200" | `account.createRecovery(email, redirectUrl)` is client SDK. Appwrite already returns 200 regardless of email existence (security by design). |
| ~~`POST /api/company/:id/invite-employee`~~ | "Creates Appwrite account (if new) + sends invite email + syncs labels" | `teams.createMembership({ teamId, email, roles, name, redirectUrl })` is client SDK — Appwrite sends the invite email automatically via built-in SMTP. The invitee accepts via `account.updateTeamMembership()` (client SDK). Only label sync needs server-side — invitee calls `/api/sync-labels` after accepting. |
| ~~`POST /api/company/:id/accept-invite`~~ | "Validates secret from email + syncs labels" | `account.updateTeamMembership(teamId, membershipId, userId, secret)` is client SDK. Only label sync needs server-side — call `/api/sync-labels` after. |
| ~~`POST /api/employees/:id/change-role`~~ | "Could be client SDK, but needs label sync as side effect" | `teams.updateMembershipRoles()` is client SDK (Appwrite enforces owner-only natively). Then call `/api/sync-labels`. |
| ~~`POST /api/leave/:id/approve`~~ | "Manager direct-report check + decrement balance + send notification" | Manager creates `approved_leaves` row (client SDK, has `create` permission). Deletes `leave_requests` row (client SDK, has `delete` permission via per-row RLS). Updates `leave_balances.used_days` (client SDK, has `update` permission via per-row RLS). Creates `notifications` row (client SDK). Creates `audit_logs` row (client SDK, has `create("label:keystoneManager")`). Direct-report check is a UX hint (client checks `requester.reports_to === callerUserId` before showing button). **Risk accepted**: if `leave_balances` update fails (network glitch), leave approved but balance not updated — audit log captures it, HR fixes manually. |
| ~~`POST /api/leave/:id/reject`~~ | "Same — manager direct-report check + send notification" | Same as approve: client SDK deletes `leave_requests` row + creates notification + creates audit log. |
| ~~`POST /api/expenses/:id/approve`~~ | "Manager direct-report check + amount threshold check" | Same pattern. Amount threshold is a UX hint, not a hard gate. Audit log catches violations. |
| ~~`POST /api/expenses/:id/reject`~~ | "Same" | Same. |
| ~~`POST /api/documents/upload`~~ | "Server-set RLS (prevents Attack 4)" | Threat model was wrong — self-harm isn't a threat. Client SDK sets RLS per documented pattern. |
| ~~`POST /api/device-tokens`~~ | "Minor — kept as API endpoint for Phase A" | Client SDK creates `device_tokens` row with per-row RLS. No reason for API endpoint. |
| ~~`POST /api/candidates/:id/advance`~~ | "State-machine validation (valid stage transitions)" | State machine is a UX hint. Client checks `current_stage` before showing "Advance" button. Audit log captures invalid transitions. |
| ~~`POST /api/candidates/:id/hire`~~ | "Converts candidate to employee (creates Appwrite account + team membership + label sync)" | `account.create()` is client SDK. `teams.createMembership()` is client SDK. Only label sync needs server-side — call `/api/sync-labels` after. |
| ~~`GET /api/plans`~~ | "Read-only public — list all available plans" | During Education period, there's only one plan (Free with Pro-tier limits). Hardcode as a constant in the frontend. When education ends, add a `plans` table — reading it is client SDK (public catalog). |
| ~~`GET /api/subscriptions/:companyId`~~ | "Read-only public — get a company's current plan" | During Education period, every company is on Free. Hardcode. When education ends, add a `subscriptions` table — reading it is client SDK (per-row RLS allows company members to read their own subscription). |

**Total killed: 17 endpoints.** The remaining 5 are the irreducible minimum (4 Tier 1 + 1 Tier 2).

---

### 3.1 Authentication (5 endpoints)

> **Note**: Sections 3.1 through 3.15 below document only the **API endpoints** (~20 of them). The ~40 client SDK operations are listed in §3.0 above — they don't need detailed specs because Appwrite's permission system handles everything. For client SDK operations, the developer just needs to know which table + which row-level RLS pattern to use (documented in `05-tables-schema.md`).

#### 3.1.1 `POST /api/auth/register-company`

**Purpose**: Bootstrap flow — a visitor creates a new company + their owner account. No existing user needed.

**Auth required**: None (public endpoint, but rate-limited aggressively to prevent abuse).

**Input schema (Zod)**:
```typescript
const RegisterCompanySchema = z.object({
  company: z.object({
    name: z.string().min(2).max(100),
    industry: z.enum(['technology', 'healthcare', 'finance', 'education', 'retail', 'manufacturing', 'consulting', 'other']),
    size: z.enum(['1-10', '11-50', '51-200', '200+']),
    country: z.string().max(100).optional(),
    founded_date: z.string().datetime().optional(),
    website_url: z.string().url().optional(),
  }),
  owner: z.object({
    email: z.string().email(),
    password: z.string().min(8).max(128),
    full_name: z.string().min(2).max(100),
  }),
  departments: z.array(z.string().min(2).max(100)).default([]),
  paySchedule: z.object({
    pay_frequency: z.enum(['weekly', 'bi_weekly', 'semi_monthly', 'monthly']),
    currency: z.string().length(3),
    first_pay_date: z.string().datetime(),
  }).optional(),
  features: z.object({
    enabled_features: z.array(z.string()).default([]),
    enabled_levels: z.array(z.number().int().min(0).max(11)).default([0, 3, 5, 11]),
  }).optional(),
  idempotencyKey: z.string().uuid(),
});
```

**Output schema**:
```typescript
{
  companyId: string,
  userId: string,
  teamId: string,  // equals companyId
  sessionJwt: string,  // httpOnly cookie set automatically
}
```

**Mandatory checks (in order)**:
1. Rate limit: 3 requests per hour per IP (aggressive — prevents company-spam attacks).
2. Input validation (Zod).
3. Email uniqueness: query `users` table for existing email — reject if found.
4. Idempotency: check if `idempotencyKey` was used — return cached result if so.
5. Transaction — all writes must succeed atomically:
   a. Create Appwrite user account (`users.create()`).
   b. Create Appwrite Team with `teamId = companyId` (`teams.create()`).
   c. Create team membership with `roles: ['owner']` (`teams.createMembership()`).
   d. Insert `companies` row (with `company_id = teamId`).
   e. Insert `users` row (linking `user_id = userId`, `company_id = teamId`, `level = 11`, `employment_status = 'active'`).
   f. Insert default `departments` rows (from input).
   g. Insert `payscale_config` row (from input or defaults).
   h. Insert `company_preferences` row (default feature set based on `company.size`).
   i. **Sync labels**: call `recomputeUserLabels(userId)` to attach `keystoneOwner` + `keystoneEmployee` labels.
   j. Insert `audit_logs` row: `action = 'company_created'`.
6. Send welcome email via SMTP (async — don't block the response).

**Side effects**:
- Appwrite Auth account created
- Appwrite Team created
- Team membership with `owner` role
- 4-5 TablesDB rows created (companies, users, departments, payscale_config, company_preferences)
- 2 user labels attached (`keystoneOwner`, `keystoneEmployee`)
- Audit log entry written
- Welcome email queued

**Error cases**:
- `409 Conflict` — email already in use
- `422 Unprocessable` — invalid input (Zod validation failed)
- `429 Too Many Requests` — rate limited
- `500 Internal Server Error` — any write failed (transaction rolls back, no partial state)

**Cloudflare note**: This endpoint does ~9 sequential writes. On a slow day this could approach the 30s CPU limit. If it does, split into 2 phases: phase 1 (create user + team + membership) returns immediately, phase 2 (write tables rows) runs via Cloudflare Queue.

---

#### 3.1.2 `POST /api/auth/login`

**Purpose**: Email + password login. Returns JWT in httpOnly cookie.

**Auth required**: None.

**Input schema**:
```typescript
const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(128),
});
```

**Output schema**:
```typescript
{
  user: {
    id: string,
    email: string,
    full_name: string,
  },
  teams: Array<{  // all companies the user is a member of
    id: string,
    name: string,
    roles: string[],
  }>,
}
```

**Mandatory checks**:
1. Rate limit: 10 requests per minute per IP (allows for typos + retries).
2. Input validation.
3. Call Appwrite client SDK `account.createEmailPasswordSession(email, password)`.
   - On failure: return `401 Unauthorized` (don't reveal whether email exists).
4. Fetch user's teams (`teams.list()`).
   - If 0 teams: return `403 Forbidden` with message "Account not associated with any company".
5. Set httpOnly cookie: `appwrite-session=<jwt>; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=31536000`.
6. Audit log: `action = 'user_logged_in'`.

**Side effects**:
- Appwrite session created (JWT issued)
- HttpOnly cookie set
- Audit log entry

**Error cases**:
- `401 Unauthorized` — invalid credentials
- `403 Forbidden` — account has no company membership (orphan account)
- `429 Too Many Requests`

---

#### 3.1.3 `POST /api/auth/login-oauth`

**Purpose**: OAuth login (Google / Microsoft).

**Input schema**:
```typescript
const OAuthSchema = z.object({
  provider: z.enum(['google', 'microsoft']),
  redirect_url: z.string().url(),
});
```

**Output**: 302 redirect to Appwrite OAuth URL.

**Mandatory checks**:
1. Rate limit: 10/min per IP.
2. Input validation.
3. Call `account.createOAuth2Session(provider, redirectUrl)` — Appwrite handles the OAuth dance.
4. Appwrite redirects back to `redirect_url` with the JWT in the URL fragment.
5. Frontend extracts JWT, calls `/api/auth/session` to set the httpOnly cookie server-side.

---

#### 3.1.4 `POST /api/auth/logout`

**Purpose**: Kill the current session.

**Auth required**: Yes.

**Mandatory checks**:
1. Verify JWT.
2. Call `account.deleteSession('current')`.
3. Clear httpOnly cookie.
4. Audit log: `action = 'user_logged_out'`.

---

#### 3.1.5 `POST /api/auth/forgot-password`

**Purpose**: Send password reset email.

**Input schema**:
```typescript
const ForgotPasswordSchema = z.object({
  email: z.string().email(),
});
```

**Mandatory checks**:
1. Rate limit: 3/hour per IP (prevent email-spam attacks).
2. Input validation.
3. Call `account.createRecovery(email, redirectUrl)`.
4. **Always return 200 OK** — even if email doesn't exist (don't leak which emails are registered).
5. No audit log (this is a pre-auth action, no actor to log).

---

### 3.2 Company Management (4 endpoints)

#### 3.2.1 `GET /api/company/:id`

**Purpose**: Get company info.

**Auth**: User must be a member of the company (any role).

**Mandatory checks**:
1. Verify JWT.
2. Rate limit: 60/min per user.
3. Validate `:id` is a valid UUID.
4. Authorization: `checkRoleInCompany(userId, companyId, ['employee', 'manager', 'hr', 'administrator', 'owner'])` — any role in this company.
5. Fetch `companies` row.
6. Output sanitize (don't return `owner_user_id` if not admin+).

---

#### 3.2.2 `PUT /api/company/:id`

**Purpose**: Update company info (name, address, work hours, etc.).

**Auth**: `administrator` or `owner` in this company.

**Input schema**:
```typescript
const UpdateCompanySchema = z.object({
  name: z.string().min(2).max(100).optional(),
  country: z.string().max(100).optional(),
  // ... only editable fields; never allow changing $id, owner_user_id, created_at
});
```

**Mandatory checks**:
1-5. Standard (auth, rate limit, validate, authorize).
6. Business rule: if changing `owner_user_id`, only `owner` can do this (admin can't).
7. Transaction: update `companies` row + audit log.

---

#### 3.2.3 `POST /api/company/:id/invite-employee`

**Purpose**: Invite a new employee to the company.

**Auth**: `hr`, `administrator`, or `owner` in this company.

**Input schema**:
```typescript
const InviteEmployeeSchema = z.object({
  email: z.string().email(),
  full_name: z.string().min(2).max(100),
  role: z.enum(['employee', 'manager', 'hr']).default('employee'),  // can't invite as owner/admin directly
  department_id: z.string().optional(),
  level: z.number().int().min(0).max(11).default(1),
  reports_to: z.string().optional(),  // userId of manager
  job_title: z.string().max(100).optional(),
  employment_type: z.enum(['full_time', 'part_time', 'contract', 'intern']).default('full_time'),
  send_invite_email: z.boolean().default(true),
});
```

**Mandatory checks**:
1-5. Standard (auth, rate limit, validate, authorize as hr+).
6. Email uniqueness: query `users` table — if email already exists in this company, reject with `409`.
7. **Multi-team check**: if email exists as a user but with no team membership, that's fine — we add to our team. If email exists AND is in another team, allow it (multi-team is supported per F2 spec).
8. Authorization for role being granted: caller can grant `employee`/`manager`/`hr` if caller is `hr`/`administrator`/`owner`. Caller can grant `administrator` only if caller is `owner`.
9. Transaction:
   a. If new user: `users.create()` (Appwrite Auth account).
   b. `teams.createMembership({ teamId: companyId, userId, roles: [input.role] })` — sends invite email.
   c. Insert `users` table row (Keystone `users` table, not Appwrite Auth).
   d. Set default leave balances (insert `leave_balances` rows for current year).
   e. **Sync labels**: `recomputeUserLabels(userId)` — attaches `keystoneEmployee` (and `keystoneManager`/`keystoneHr` if applicable).
   f. Audit log: `action = 'employee_invited'`.
10. Send invite email (Appwrite handles this via `createMembership`).

**Critical**: step (e) MUST run. Without it, the invited user has no labels and can't create any rows.

---

#### 3.2.4 `POST /api/company/:id/accept-invite`

**Purpose**: Employee accepts their invite (sets password, activates membership).

**Input schema**:
```typescript
const AcceptInviteSchema = z.object({
  membershipId: z.string(),
  userId: z.string(),
  secret: z.string(),  // from invite email link
  password: z.string().min(8).max(128),  // new password (if new user)
});
```

**Mandatory checks**:
1. Rate limit: 5/min per IP.
2. Input validation.
3. Call `account.updateTeamMembership(teamId, membershipId, userId, secret)` — Appwrite verifies the secret and flips membership to active.
4. Sync labels: `recomputeUserLabels(userId)`.
5. Audit log: `action = 'employee_invite_accepted'`.

---

### 3.3 Employees (6 endpoints)

#### 3.3.1 `GET /api/employees`

**Purpose**: List employees in the caller's company.

**Auth**: Any company member.

**Query params**: `page`, `limit`, `department_id`, `employment_status`, `level`, `search`.

**Mandatory checks**:
1-4. Standard.
5. Authorization: `checkRoleInCompany(userId, companyId, ['employee', 'manager', 'hr', 'administrator', 'owner'])`.
6. **Field sanitization by role**:
   - `employee`: returns only public profile fields (full_name, job_title, department, avatar, employment_status).
   - `manager`: same as employee, plus direct reports' sensitive fields.
   - `hr`/`administrator`/`owner`: full profile including salary.
7. Rate limit: 60/min.

---

#### 3.3.2 `GET /api/employees/:id`

**Purpose**: Get one employee.

**Mandatory checks**:
1-5. Standard.
6. Tenant isolation: fetch the `users` row, verify `company_id === callerCompanyId`. If not, `404 Not Found` (not 403).
7. Field sanitization by role (same as list):
   - If caller is `employee` and target is not themselves and not in their direct chain: only public fields.
   - If caller is `manager` and target is their direct report: full profile (excluding salary).
   - If caller is `hr`/`administrator`/`owner`: full profile including `users_sensitive` data.

---

#### 3.3.3 `POST /api/employees`

**Purpose**: Create a new employee record (separate from invite flow — used by HR for bulk import or pre-creating records).

**Auth**: `hr`, `administrator`, or `owner`.

**Mandatory checks**:
1-5. Standard.
6. Email uniqueness within company.
7. Transaction: insert `users` row + `users_sensitive` row + default leave balances + audit log.
8. Sync labels if a new Appwrite user was created.

---

#### 3.3.4 `PUT /api/employees/:id`

**Purpose**: Update employee profile.

**Auth**: Self (limited fields) OR `hr`/`administrator`/`owner` (full fields).

**Mandatory checks**:
1-5. Standard.
6. Tenant isolation (verify `company_id` matches).
7. **Field-level authorization**:
   - Self can update: `phone`, `address`, `emergency_contact_*`, `avatar_file_id`.
   - HR+ can update: all fields including `salary`, `level`, `reports_to`, `employment_status`.
   - Self CANNOT update: `salary`, `level`, `reports_to`, `employment_status`, `custom_permissions`, `recognition_points_*`, `wellness_*`.
8. If `salary` changed: insert `salary_changes` row (audit trail).
9. If `employment_status` changed: insert `employment_history` row.
10. Transaction: update `users` row + `users_sensitive` row (if applicable) + salary_changes + employment_history + audit log.

---

#### 3.3.5 `DELETE /api/employees/:id`

**Purpose**: Terminate an employee (soft delete — sets `employment_status = 'terminated'`, doesn't actually delete the row).

**Auth**: `owner` only (per role architecture).

**Mandatory checks**:
1-5. Standard.
6. Authorization: caller must be `owner` in this company.
7. Tenant isolation.
8. **Inline revocation** (per the termination spec in `03-appwrite-architecture.md`):
   a. `teams.deleteMembership(companyId, membershipId)` — removes from team.
   b. `account.deleteSessions(userId)` — kills JWT.
   c. Rewrite per-user RLS on sensitive rows (payslips, documents, etc.) to remove `Role.user(userId)`.
9. Insert `employment_history` row with `change_type = 'offboard'`.
10. Transaction: all of the above atomically.
11. Audit log: `action = 'employee_terminated'`.

**Critical**: step 8 must be atomic with the rest. If any sub-step fails, the entire operation rolls back (the employee is NOT terminated).

---

#### 3.3.6 `POST /api/employees/:id/change-role`

**Purpose**: Change an employee's role (e.g., promote to HR).

**Auth**: Varies by target role:
- Caller is `owner`: can grant any role.
- Caller is `administrator`: can grant `employee`, `manager`, `hr`. CANNOT grant `administrator` or `owner`.

**Mandatory checks**:
1-5. Standard.
6. **Role-grant matrix validation** (server-side, not just label-based):
   ```
   if (targetRole === 'owner' && callerRole !== 'owner') return 403;
   if (targetRole === 'administrator' && callerRole !== 'owner') return 403;
   ```
7. `teams.updateMembershipRoles(companyId, membershipId, [newRole])`.
8. **Sync labels**: `recomputeUserLabels(targetUserId)`.
9. Insert `employment_history` row.
10. Audit log: `action = 'role_changed'`.

**Critical**: step 6 is the manual role-grant matrix. Appwrite doesn't enforce this — your code must.

---

### 3.4 Leave (4 endpoints)

#### 3.4.1 Leave Apply — CLIENT SDK OPERATION (revised 2026-08-23)

**Purpose**: Employee applies for leave. **Direct client SDK write — no API endpoint.**

> **Revised decision per user**: leave requests are split into two tables — `leave_requests` (anyone with `keystoneEmployee` label can create; read-accessible to self + manager + HR) and `approved_leaves` (only HR can write; others can read). This separates the "request" from the "approved record", preventing an employee from self-approving or modifying approval state.
>
> Wait — we already have `leave_requests` (status: pending/approved/rejected) and `leave_request_reasons` (sensitive reason text). The current schema handles this correctly: an employee CAN create a `leave_requests` row with `status = 'pending'`, but they CANNOT update `status` to `'approved'` because the per-row RLS only grants `update` to `team(manager, hr, administrator, owner)` — not to `user(self)`. So an employee can create but not approve.
>
> **Verification of the existing pattern** (from `05-tables-schema.md` Table 16):
> ```js
> [
>   Permission.read(Role.user($user_id)),                                  // self can read
>   Permission.read(Role.team($companyId, 'manager')),
>   Permission.read(Role.team($companyId, ['hr', 'administrator', 'owner'])),
>   Permission.update(Role.user($user_id)),                                // self can cancel pending
>   Permission.update(Role.team($companyId, ['manager', 'hr', 'administrator', 'owner'])),
>   Permission.delete(Role.team($companyId, 'owner')),
> ]
> ```
>
> The employee has `update` permission (to cancel their own pending request), but only `manager`/`hr`/`administrator`/`owner` have `update` permission. **Wait — `Role.user($user_id)` has `update` permission, meaning the employee can update any field including `status`.** That's a bug.
>
> **Fix needed**: the per-row RLS should NOT grant `update` to `Role.user($user_id)` on `leave_requests`. The employee should only have `read` + `create` (to cancel, they can delete their own pending request — but `delete` is owner-only in the current spec).
>
> Actually for "cancel pending" we need a separate flow: the employee calls `/api/leave/:id/cancel` (API endpoint) which validates `status === 'pending'` and `user_id === callerUserId`, then deletes the row. Or we keep `update` for self but the API endpoint pattern enforces field-level restrictions.
>
> For MVP simplicity: the employee can create a `leave_requests` row via client SDK. Approval (status change) requires an API endpoint with manager/HR check. Cancellation requires an API endpoint that validates self + pending status.

**Client SDK call** (create only):
```typescript
await databases.createDocument(
  databaseId,
  'leave_requests',
  ID.unique(),
  {
    company_id: companyId,
    user_id: callerUserId,
    leave_type_id: leaveTypeId,
    start_date: startDate,
    end_date: endDate,
    is_half_day: isHalfDay,
    total_days: computedTotalDays,
    status: 'pending',
    created_at: new Date().toISOString(),
  },
  [
    Permission.read(Role.user(callerUserId)),
    Permission.read(Role.team(companyId, 'manager')),
    Permission.read(Role.team(companyId, ['hr', 'administrator', 'owner'])),
    Permission.update(Role.team(companyId, ['manager', 'hr', 'administrator', 'owner'])),
    Permission.delete(Role.team(companyId, 'owner')),
  ]
);
```

**Note**: per-row RLS does NOT grant `update` to `Role.user(callerUserId)` — only to manager/HR/admin/owner. This prevents the employee from changing `status` themselves.

---

#### 3.4.2 `POST /api/leave/:id/approve`

**Purpose**: Manager or HR approves a leave request.

**Auth**: `manager` (only for direct reports) OR `hr`/`administrator`/`owner` (anyone).

**Why API endpoint (not client SDK)**: The `manager` role has `update` permission on `leave_requests` rows (per the per-row RLS), but Appwrite can't enforce "only direct reports" — that requires joining `users.reports_to`. The API endpoint validates this server-side.

**Mandatory checks**:
1-5. Standard.
6. Tenant isolation (leave request belongs to caller's company).
7. **Direct-report check** (if caller is `manager`): verify `leave_request.user_id` reports to caller (`users.reports_to === callerUserId`). If not, `403`.
8. Status check: leave request must be `pending`. If already approved/rejected, `409 Conflict`.
9. Transaction:
   a. Update `leave_requests`: `status = 'approved'`, `approved_by`, `approved_at`.
   b. Update `leave_balances`: increment `used_days`.
   c. Send notification to requester (`notifications` row).
   d. Audit log: `action = 'leave_approved'`.
10. Invalidate cache: `cache:user:context:{requesterId}` (in case role changed), `cache:employees:list:{companyId}:*` (no — this doesn't affect employee list; skip).

---

#### 3.4.3 `POST /api/leave/:id/reject`

Same as approve, but `status = 'rejected'`, with `rejection_reason` (which goes into `leave_request_reasons` table with the same stricter RLS).

---

#### 3.4.4 Leave Balances — CLIENT SDK OPERATION

**Purpose**: Get leave balances. **Direct client SDK read — no API endpoint.**

Appwrite's per-row RLS enforces:
- Self: can read own balances (`Role.user(userId)` on the row).
- Manager: can read direct reports' balances — but only if the per-row RLS grants `read` to `team(manager)`. **Current schema grants this, but any manager can read any balance.**
- HR/Admin/Owner: can read all.

For stricter manager access (only direct reports), would need an API endpoint. For MVP, accepting "any manager can read any balance" is fine — it's mild information leak (a manager sees a non-report's leave balance, which is just a number).

**Client SDK call**:
```typescript
const balances = await databases.listDocuments(
  databaseId,
  'leave_balances',
  [
    Query.equal('user_id', callerUserId),
    Query.equal('year', currentYear),
  ]
);
```

---

### 3.5 Attendance (2 endpoints)

#### 3.5.1 `POST /api/attendance/check-in`

**Purpose**: Employee checks in for the day.

**Auth**: `employee` (self).

**Mandatory checks**:
1-5. Standard.
6. **Idempotency**: check if `attendance_records` row exists for `user_id + today's date`. If yes, `409 Conflict` (already checked in).
7. **Geolocation** (optional): if request includes `latitude` + `longitude`, store them. (Future: verify within office radius — see field-visit feature.)
8. Insert `attendance_records` row with per-row RLS: `read = [user(self), team(manager), team(hr/admin/owner)]`.
9. Audit log: `action = 'attendance_check_in'`.

---

#### 3.5.2 `POST /api/attendance/check-out`

**Purpose**: Employee checks out.

**Mandatory checks**:
1-5. Standard.
6. Verify today's `attendance_records` row exists. If not, `404 Not Found` (must check in first).
7. Verify `check_out_time` is null (not already checked out). If set, `409 Conflict`.
8. Update row: `check_out_time`, `work_hours` (computed), `overtime_hours` (computed).
9. Audit log.

---

### 3.6 Payroll (4 endpoints)

#### 3.6.1 `POST /api/payroll/run`

**Purpose**: Run payroll for a pay period.

**Auth**: `hr`, `administrator`, or `owner`.

**Input schema**:
```typescript
const RunPayrollSchema = z.object({
  companyId: z.string().length(36),
  pay_period_start: z.string().datetime(),
  pay_period_end: z.string().datetime(),
  pay_date: z.string().datetime(),
  idempotencyKey: z.string().uuid(),  // MANDATORY — prevents double-run
});
```

**Mandatory checks**:
1-5. Standard.
6. **Idempotency**: check if `idempotencyKey` exists — return cached result if so.
7. Validate `pay_period_start < pay_period_end < pay_date`.
8. Validate no overlapping `payroll_runs` row for the same company + period.
9. **CPU limit awareness**: for companies > 50 employees, this operation may exceed Cloudflare's 30s CPU limit. Delegate to Appwrite Cloud Function (15 min limit). Implementation MUST batch:
   - Fetch all active employees in batches of 50.
   - For each batch: compute pay, insert `payslips` row (with `breakdown_json` containing the full earnings/deductions breakdown as JSON), update `payroll_runs.total_gross/net`.
   - Use Cloudflare Queues if total time exceeds 30s.
10. Transaction:
    a. Insert `payroll_runs` row with `status = 'in_progress'`.
    b. For each employee (batched):
       - Compute gross, deductions, net pay (using `pay_components` config).
       - Insert `payslips` row with `breakdown_json` (the data — NOT a PDF).
       - **NO PDF generation server-side** — PDFs are generated client-side on-demand when employees view their payslips (see §3.6.3).
       - Per-row RLS on `payslips`: `read = [user(emp), team(hr/admin/owner)]`, `update = [team(hr/admin/owner)]`, `delete = [team(owner)]`.
    c. **verifyPayroll step (Tier 1 double-check)**:
       - Recompute `total_gross` and `total_net` independently by summing all `payslips` rows for this `payroll_run_id`.
       - Compare to the values computed in step (b). If mismatch > $0.01, abort the transaction and mark `payroll_runs.status = 'failed'` with `error_message = 'verifyPayroll mismatch'`.
       - This is double-entry accounting: the per-employee payslip totals MUST sum to the `payroll_runs` totals exactly.
    d. Update `payroll_runs`: `status = 'completed'`, `total_employees`, `total_gross`, `total_net`, `completed_at`.
    e. Send notification to each employee ("Your payslip is ready").
    f. Audit log: `action = 'payroll_run_completed'`.

**Critical (revised 2026-08-23)**: no server-side PDF generation. The payslip data (including the breakdown) lives in the `payslips` TABLE. PDFs are generated client-side using `jspdf` when employees view their payslips. This saves ~500KB of Worker bundle size (no `pdfkit`) and removes the need for the `payslips` storage bucket.

**Tier 1 enforcement (verifyPayroll)**:
- Payroll is Tier 1 ("never can break") — wrong totals mean employees underpaid (lawsuits) or overpaid (loss).
- `verifyPayroll` step recomputes totals independently and compares to stored values before finalizing.
- This is double-entry accounting: per-employee payslip totals MUST sum to `payroll_runs` totals.
- If mismatch (even $0.01), the transaction aborts and the run is marked failed. HR must investigate before retrying.

**Error cases**:
- `409 Conflict` — overlapping pay period
- `429 Too Many Requests` — rate limited (1 run per 5 minutes per company)
- `504 Gateway Timeout` — batched processing exceeded 30s; client should retry with smaller period

---

#### 3.6.2 `GET /api/payroll/runs`

**Purpose**: List past payroll runs.

**Auth**: `hr`, `administrator`, or `owner`.

Returns paginated list with totals.

---

#### 3.6.3 Payslip Download — CLIENT SDK OPERATION (revised 2026-08-23)

**Purpose**: View/download a payslip. **Direct client SDK read — no API endpoint.**

> **Revised decision per user**: PDF generation happens client-side, not server-side. The payslip data is stored in the `payslips` table (including `breakdown_json` with the full earnings/deductions breakdown). When an employee opens their payslip, the client fetches the row + JSON breakdown, then renders a PDF on-demand using a client-side PDF library (`jspdf` + `jspdf-autotable`, or `react-pdf`).
>
> **Why**: takes load off the server (no `pdfkit` in the Worker bundle — saves ~500KB of bundle size), PDFs are always up-to-date (no stale PDFs in storage), no `payslips` storage bucket needed (saves storage + RLS complexity).

**Client SDK call**:
```typescript
// Fetch the payslip data (client SDK — per-row RLS enforces access)
const payslip = await databases.getDocument(
  databaseId,
  'payslips',
  payslipId
);
// Appwrite RLS enforces: only the payslip's user_id OR hr/admin/owner in same company can read

// Render PDF client-side using jspdf
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const doc = new jsPDF();
doc.text(`Payslip - ${payslip.pay_period_start} to ${payslip.pay_period_end}`, 14, 20);
doc.text(`Employee: ${payslip.user_id}`, 14, 30);
doc.text(`Net Pay: $${(payslip.net_pay / 100).toFixed(2)}`, 14, 40);

const breakdown = JSON.parse(payslip.breakdown_json);
(doc as any).autoTable({
  startY: 50,
  head: [['Component', 'Type', 'Amount']],
  body: breakdown.map((b: any) => [b.name, b.type, `$${(b.amount / 100).toFixed(2)}`]),
});

doc.save(`payslip-${payslip.pay_date}.pdf`);
```

**No `payslips` storage bucket needed** — the data lives in the `payslips` TABLE (with `breakdown_json` longtext column). The PDF is generated on-demand, never stored as a file.

**Audit log** (optional, client-side): after rendering, the client can write an `audit_logs` row: `action = 'payslip_viewed'`, `target_id = payslipId`. This is a UX feature (track who viewed which payslip), not a security requirement.

---

#### 3.6.4 `POST /api/salary-changes`

**Purpose**: HR requests a salary change for an employee (goes through approval workflow).

**Auth**: `hr`, `administrator`, or `owner`.

**Mandatory checks**:
1-5. Standard.
6. Tenant isolation (target employee belongs to caller's company).
7. Validate `new_salary` is within `pay_grades.min_salary` / `max_salary` for the employee's grade (if grade exists).
8. Insert `salary_changes` row with `status = 'pending'`.
9. If caller is `owner` (auto-approve): update `users_sensitive.salary`, set `salary_changes.status = 'approved'`, insert `employment_history` row.
10. Audit log.

---

### 3.7 Recruitment (3 endpoints)

#### 3.7.1 `POST /api/candidates`

**Purpose**: Add a candidate to the recruitment pipeline.

**Auth**: `hr`, `administrator`, or `owner`.

**Mandatory checks**:
1-5. Standard.
6. Email uniqueness within company (candidate email).
7. If resume file uploaded: verify file is in `candidate-resumes` bucket with correct per-file RLS.
8. Insert `candidates` row.
9. Insert `candidate_stage_history` row: `from_stage = null, to_stage = 'applied'`.
10. Audit log: `action = 'candidate_added'`.

---

#### 3.7.2 `POST /api/candidates/:id/advance`

**Purpose**: Advance candidate to next stage.

**Mandatory checks**:
1-5. Standard.
6. Tenant isolation.
7. Validate `to_stage` is a valid next stage from `current_stage` (state machine check):
   - `applied → screening`
   - `screening → interviewed`
   - `interviewed → offered | rejected`
   - `offered → hired | rejected`
8. Transaction:
   a. Update `candidates.current_stage`.
   b. Insert `candidate_stage_history` row.
   c. Audit log.

---

#### 3.7.3 `POST /api/candidates/:id/hire`

**Purpose**: Convert candidate to employee.

**Mandatory checks**:
1-5. Standard.
6. Validate candidate's `current_stage === 'offered'`.
7. Transaction:
   a. Create Appwrite user (if not exists).
   b. Create team membership with `employee` role.
   c. Insert `users` table row (Keystone `users` table).
   d. Insert default leave balances.
   e. Update `candidates.hired_at`, `current_stage = 'hired'`.
   f. Insert `candidate_stage_history` row.
   g. **Sync labels**: `recomputeUserLabels(newUserId)` — attaches `keystoneEmployee`.
   h. Audit log: `action = 'candidate_hired'`.

---

### 3.8 Documents (3 endpoints)

#### 3.8.1 Document Upload — CLIENT SDK OPERATION (revised 2026-08-23)

**Purpose**: Upload a document. **Direct client SDK upload — no API endpoint needed.**

> **Revised decision**: Originally this was specified as a server-side proxy endpoint (the "Attack 4 fix" from the security review). That was over-engineering. The user correctly pointed out:
> - The client must use the official Expo app (iOS/Android) or the web build — there is no way to bypass the app and call Appwrite directly with arbitrary parameters.
> - Appwrite's project ID is public (it's in the client bundle by design).
> - The client sets the per-file RLS when uploading — this is by design.
> - A malicious employee who sets weird RLS (e.g., excludes HR from their NID) only damages themselves — HR notices the missing document and fires them within 2 days. There is no extractable harm to the company.
> - **The threat model was wrong.** Attack 4 assumed a "malicious employee forging RLS to harm the company" — but RLS forgery only affects the employee's own data, not company data. Self-harm is not a threat we defend against.
>
> **Implementation**: client SDK calls `storage.createFile('employee-documents', fileId, file, permissions)` directly. The client SDK uses the standard RLS pattern documented in `05-tables-schema.md` Table 38.

**Client SDK call** (no API endpoint):
```typescript
import { Client, Storage, ID, Permission, Role } from 'appwrite';

const client = new Client()
  .setEndpoint(process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT!)
  .setProject(process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!)
  .setSession(sessionJwt);  // from Appwrite session

const storage = new Storage(client);

const file = await storage.createFile(
  'employee-documents',
  ID.unique(),
  fileObject,
  [
    Permission.read(Role.user(employeeId)),
    Permission.read(Role.team(companyId, 'hr')),
    Permission.read(Role.team(companyId, 'administrator')),
    Permission.read(Role.team(companyId, 'owner')),
    Permission.update(Role.team(companyId, 'hr')),
    Permission.delete(Role.team(companyId, 'owner')),
  ]
);

// Then create the documents table row (also via client SDK)
// to track the file_id, document_type, etc.
await databases.createDocument(
  databaseId,
  'documents',
  ID.unique(),
  {
    company_id: companyId,
    user_id: employeeId,
    file_id: file.$id,
    name: file.name,
    document_type: 'id_verification',
    mime_type: file.type,
    size_bytes: file.size,
    status: 'pending_verification',
    uploaded_by: callerUserId,
    created_at: new Date().toISOString(),
  },
  [
    Permission.read(Role.user(employeeId)),
    Permission.read(Role.team(companyId, 'hr')),
    Permission.read(Role.team(companyId, 'administrator')),
    Permission.read(Role.team(companyId, 'owner')),
    Permission.update(Role.team(companyId, 'hr')),
    Permission.delete(Role.team(companyId, 'owner')),
  ]
);
```

**File tracking**: yes — every uploaded file gets a row in the `documents` table. The `file_id` column links the metadata row to the actual file in the bucket. Without the metadata row, the file is orphaned (exists in storage but not visible in any UI).

---

#### 3.8.2 Document Download — CLIENT SDK OPERATION

**Purpose**: Download a document. **Direct client SDK call — no API endpoint.**

```typescript
const file = await storage.getFileDownload('employee-documents', fileId);
```

Appwrite's per-file RLS enforces access — if the user doesn't have `read` permission on the file, Appwrite returns 401. No server-side check needed.

**Document activity logging** (optional): if you want to track who downloaded what, you can write a `document_activity` row from the client SDK after a successful download. This is a UX feature, not a security requirement.

---

#### 3.8.3 `POST /api/documents/:id/verify`

**Purpose**: HR marks a document as verified.

**Auth**: `hr`, `administrator`, or `owner`.

**Mandatory checks**:
1-5. Standard.
6. Tenant isolation.
7. Update `documents.verified_by`, `verified_at`, `status = 'verified'`.
8. Insert `document_activity` row: `action = 'verified'`.
9. Audit log.

---

### 3.9 Expenses (3 endpoints)

#### 3.9.1 `POST /api/expenses`

**Purpose**: Submit an expense claim.

**Auth**: `employee` (self).

**Mandatory checks**:
1-5. Standard.
6. Validate `amount > 0`.
7. If receipt file uploaded: upload to `expense-receipts` bucket with server-set RLS:
   ```js
   permissions: [
     Permission.read(Role.user(userId)),
     Permission.read(Role.team(companyId, 'manager')),  // direct manager — CF must verify reports_to
     Permission.read(Role.team(companyId, 'hr')),
     Permission.read(Role.team(companyId, 'administrator')),
     Permission.read(Role.team(companyId, 'owner')),
   ]
   ```
8. Insert `expense_claims` row.
9. Send notification to manager.
10. Audit log.

---

#### 3.9.2 `POST /api/expenses/:id/approve`

**Purpose**: Approve an expense claim.

**Auth**: `manager` (direct reports only) OR `hr`/`administrator`/`owner`.

**Mandatory checks**:
1-5. Standard.
6. Tenant isolation.
7. **Direct-report check** (if caller is `manager`): verify `expense_claims.user_id` reports to caller.
8. **Amount check** (if caller is `manager`): if `amount > company_preferences.auto_approve_expense_threshold`, manager CANNOT approve — must escalate to HR.
9. Update `expense_claims.status = 'approved'`, `approved_by`, `approved_at`.
10. Send notification to claimant.
11. Audit log.

---

#### 3.9.3 `POST /api/expenses/:id/reject`

Same as approve, with `status = 'rejected'` and `rejection_reason`.

---

### 3.10 Performance (4 endpoints)

#### 3.10.1 `POST /api/goals`

**Purpose**: Create a goal/OKR.

**Auth**: `employee` (self, for personal goals) OR `manager`/`hr` (for team goals) OR `administrator`/`owner` (for company goals).

**Mandatory checks**:
1-5. Standard.
6. If `category === 'company'`: caller must be `administrator` or `owner`.
7. If `category === 'team'`: caller must be `manager` of the target department.
8. Insert `goals` row with per-row RLS based on category:
   - `personal`: `read = [user(owner), team(manager), team(hr/admin/owner)]`.
   - `team`: `read = [user(owner), team(manager), team(hr/admin/owner)]` + department members.
   - `company`: `read = [team(companyId)]` (all company members).
9. Audit log.

---

#### 3.10.2 `POST /api/goals/:id/rate`

**Purpose**: Manager rates a goal's key results.

**Auth**: `manager` (direct reports' goals) OR `hr`/`administrator`/`owner`.

**Mandatory checks**:
1-5. Standard.
6. Tenant isolation.
7. Direct-report check (if caller is `manager`).
8. Update `goals.final_rating` (weighted average of KR ratings).
9. Audit log.

---

#### 3.10.3 `POST /api/reviews`

**Purpose**: Create a performance review.

**Auth**: `hr`/`administrator`/`owner` (schedules reviews) OR `manager` (conducts reviews for direct reports).

---

#### 3.10.4 `GET /api/reviews/:id`

**Purpose**: Get a review.

**Mandatory checks**:
1-5. Standard.
6. Authorization: caller is the review's `user_id` (reviewee) or `reviewer_id`, OR `hr`/`administrator`/`owner`.

---

### 3.11 Onboarding (2 endpoints)

#### 3.11.1 `POST /api/onboarding/cases`

**Purpose**: Create an onboarding case for a new hire.

**Auth**: `hr`/`administrator`/`owner`.

**Mandatory checks**:
1-5. Standard.
6. Validate `template_id` exists and belongs to company.
7. Insert `onboarding_cases` row.
8. Insert `onboarding_tasks` rows (one per template task).
9. Audit log.

---

#### 3.11.2 `POST /api/onboarding/tasks/:id/complete`

**Purpose**: Mark a task as completed.

**Auth**: The task's `assigned_to` user.

**Mandatory checks**:
1-5. Standard.
6. Authorization: caller is `onboarding_tasks.assigned_to`.
7. Update task status.
8. Update `onboarding_cases.completed_tasks_count`.
9. If all tasks complete: update case `status = 'completed'`.
10. Audit log.

---

### 3.12 Offboarding (3 endpoints)

#### 3.12.1 `POST /api/offboarding/initiate`

**Purpose**: Start the offboarding process for an employee.

**Auth**: `hr`/`administrator`/`owner`.

**Mandatory checks**:
1-5. Standard.
6. Tenant isolation (target employee is in caller's company).
7. Validate no existing `offboarding_cases` row is `pending` or `in_progress` for this user.
8. Insert `offboarding_cases` row.
9. Insert `offboarding_assets` rows (one per assigned asset).
10. Audit log: `action = 'offboarding_initiated'`.

---

#### 3.12.2 `POST /api/offboarding/:id/finalize`

**Purpose**: Finalize offboarding — performs the inline revocation per the termination spec.

**Auth**: `administrator` or `owner` only.

**Mandatory checks**:
1-5. Standard.
6. Authorization: caller is `administrator` or `owner` (not `hr`).
7. Validate case `status === 'ready_to_finalize'`.
8. **Inline revocation (3 steps, atomic)**:
   a. `teams.deleteMembership(companyId, membershipId)`.
   b. `account.deleteSessions(userId)`.
   c. Rewrite per-user RLS on sensitive rows (payslips, documents, attendance_records, leave_requests, leave_request_reasons, expense_claims, survey_responses, mood_checkins, wellness_challenges) to remove `Role.user(userId)`.
9. Update `offboarding_cases.status = 'completed'`, `completed_at`.
10. Update `users.employment_status = 'terminated'`, `exit_date`.
11. Insert `employment_history` row: `change_type = 'offboard'`.
12. **Sync labels**: `recomputeUserLabels(userId)` — removes `keystoneEmployee` (and other role labels) if user has no other company memberships.
13. Audit log: `action = 'offboarding_finalized'`.

**Critical**: step 8 must be atomic. If any sub-step fails, the entire finalize rolls back — the user is NOT offboarded.

---

#### 3.12.3 `GET /api/offboarding/:id`

**Purpose**: Get an offboarding case.

**Auth**: `hr`/`administrator`/`owner`.

---

### 3.13 Admin (4 endpoints)

#### 3.13.1 `POST /api/company-roles`

**Purpose**: Create a custom role.

**Auth**: `owner` only.

**Mandatory checks**:
1-5. Standard.
6. Authorization: caller is `owner`.
7. Validate `permissions` array only contains keys from the fixed enum (server-side whitelist check).
8. Insert `company_roles` row.
9. Audit log.

---

#### 3.13.2 `POST /api/company-roles/:id/assign`

**Purpose**: Assign a custom role to a user.

**Auth**: `owner` only (per role architecture — administrators CANNOT assign custom roles).

**Mandatory checks**:
1-5. Standard.
6. Authorization: caller is `owner`.
7. Validate the custom role exists and belongs to this company.
8. `teams.updateMembershipRoles(companyId, membershipId, [...currentRoles, customRoleId])`.
9. **Sync labels**: `recomputeUserLabels(targetUserId)`.
10. Audit log.

---

#### 3.13.3 `POST /api/company-settings`

**Purpose**: Update company settings (departments, locations, holidays, policies).

**Auth**: `administrator` or `owner`.

---

#### 3.13.4 `POST /api/feature-flags`

**Purpose**: Toggle features for the company (Phase 4 feature selection).

**Auth**: `owner` only.

**Mandatory checks**:
1-5. Standard.
6. Authorization: caller is `owner`.
7. Validate `enabled_features` array only contains valid feature keys.
8. Update `company_preferences.enabled_features`.
9. Audit log.

---

### 3.14 Notifications (2 endpoints)

#### 3.14.1 `GET /api/notifications`

**Purpose**: List own notifications.

**Auth**: Self.

Returns paginated list (most recent first).

---

#### 3.14.2 `POST /api/notifications/:id/read`

**Purpose**: Mark a notification as read.

**Auth**: Self (only own notifications).

**Mandatory checks**:
1-5. Standard.
6. Authorization: notification's `target_user_id === callerUserId`.

---

### 3.15 Device Tokens (2 endpoints)

> **Note**: These could actually be client SDK operations (per-row RLS protects). Kept as API endpoints for Phase A simplicity — but in Phase B, consider migrating to direct client SDK calls.

#### 3.15.1 `POST /api/device-tokens`

**Purpose**: Register an Expo push notification token for the calling user.

**Auth**: Self (any authenticated user).

**Input schema**:
```typescript
const RegisterDeviceTokenSchema = z.object({
  companyId: z.string().length(36),
  expo_token: z.string().regex(/^ExponentPushToken\[\w+\]$/),  // validate Expo format
  platform: z.enum(['ios', 'android', 'web']),
  app_version: z.string().max(50).optional(),
});
```

**Mandatory checks**:
1-5. Standard.
6. Idempotency: check if `expo_token` already exists for this user. If yes, mark `is_active = true` (re-activation on login) and return existing row.
7. Insert `device_tokens` row with per-row RLS: `read = [user(self)]`, `update = [user(self)]`, `delete = [user(self), team(companyId, 'owner')]`.
8. Audit log: `action = 'device_token_registered'` (optional — may be too noisy; consider skipping for this endpoint).

---

#### 3.15.2 `DELETE /api/device-tokens/:id`

**Purpose**: Deactivate a device token (called on logout).

**Auth**: Self (only own tokens).

**Mandatory checks**:
1-5. Standard.
6. Authorization: token's `user_id === callerUserId`.
7. Update `device_tokens.is_active = false` (soft delete — keep history).
8. Don't actually delete the row (allows re-activation if user logs in again on same device).

---

### 3.16 Label Sync (1 endpoint)

#### 3.16.1 `POST /api/sync-labels`

**Purpose**: Recompute a user's labels based on their current team memberships. Called after any team membership change done via client SDK (e.g., `teams.updateMembershipRoles()`).

**Auth**: The caller must be either:
- The user themselves (syncing own labels after a role change they initiated as owner), OR
- A platform admin (for debugging/repair).

**Input schema**:
```typescript
const SyncLabelsSchema = z.object({
  userId: z.string().length(36),
});
```

**Mandatory checks**:
1-5. Standard.
6. Authorization: `callerUserId === userId` (self-sync OK), OR caller has `keystonePlatformAdmin` label (rare).
7. Call `recomputeUserLabels(userId)` (see §4.1) — fetches all team memberships, computes the union of role labels, preserves platform labels, writes via `users.updateLabels()`.
8. Invalidate cache: `cache:user:context:{userId}` (see §8).
9. Audit log: `action = 'labels_synced'`, `target_id = userId`, payload shows the label diff (added/removed).

**Critical**: This endpoint MUST be called after:
- `teams.createMembership()` (when employee accepts invite — but the accept-invite endpoint already calls this internally)
- `teams.updateMembershipRoles()` (when owner changes someone's role via client SDK)
- `teams.deleteMembership()` (when employee is removed — but the offboarding finalize endpoint already calls this internally)

If the client SDK performs any of these operations directly (which is allowed for owner-only team operations), the client MUST call `/api/sync-labels` immediately after, or the user's labels will be stale (they'll have access to tables they should no longer touch, or lack access to tables they should now touch).

---

### 3.16 (continued) Other API endpoints

The remaining API endpoints (`change-role`, `salary-changes`, `payroll/run`, `candidates/advance`, `candidates/hire`, `bulk-import`, `offboarding/finalize`) are documented in their respective sections (3.3.6, 3.6.4, 3.6.1, 3.7.2, 3.7.3, etc.) above.

---

## 4. Helper Functions (server-side)

These are not endpoints — they're internal utilities called by endpoints.

### 4.1 `recomputeUserLabels(userId)`

**Implementation**:
```typescript
async function recomputeUserLabels(userId: string): Promise<void> {
  // 1. Fetch all company teams the user is a member of
  //    (Query our `users` table by user_id — it has company_id denormalized)
  const userRows = await tablesDB.listRows({
    databaseId, tableId: 'users',
    queries: [`equal("user_id", "${userId}")`],  // wait, $id IS the user_id
  });
  // Actually query by $id:
  const userRows = await tablesDB.listRows({
    databaseId, tableId: 'users',
    queries: [`equal("$id", "${userId}")`],
  });
  
  // 2. For each row, fetch the team membership to get roles
  const roleLabels = new Set<string>();
  for (const userRow of userRows.rows) {
    const companyId = userRow.company_id;
    const membershipList = await teams.listMemberships({
      teamId: companyId,
      queries: [`equal("userId", "${userId}")`],
    });
    if (membershipList.total > 0) {
      for (const role of membershipList.memberships[0].roles) {
        roleLabels.add(`keystone${role.charAt(0).toUpperCase()}${role.slice(1)}`);
      }
    }
  }
  
  // 3. Preserve platform-wide labels
  const user = await users.get(userId);
  const platformLabels = (user.labels || []).filter(l =>
    l.startsWith('keystone') &&
    !['keystoneOwner', 'keystoneAdministrator', 'keystoneHr', 'keystoneManager', 'keystoneEmployee'].includes(l)
  );
  
  // 4. Write merged set (updateLabels is full-replace)
  const finalLabels = [...roleLabels, ...platformLabels];
  await users.updateLabels({ userId, labels: finalLabels });
}
```

**Call from**: `inviteEmployee`, `acceptInvite`, `changeRole`, `acceptInvite`, `terminateEmployee`, `finalizeOffboarding`.

### 4.2 `checkIdempotency(key)`

**Purpose**: Prevent double-execution of operations.

**Implementation**: Use Upstash Redis to store idempotency keys with TTL of 24 hours. On first call, store the result. On subsequent calls with same key, return cached result.

### 4.3 `sendNotification(...)`

**Purpose**: Send an in-app notification (+ optional push notification).

Inserts a row in `notifications` table with per-row RLS: `read = [user(target_user_id)]`. If push notification required, call FCM/APNs.

### 4.4 `sendEmail(...)` — Gmail SMTP

**Purpose**: Send transactional email (invite emails, payslip-ready notifications, password resets).

**Provider**: Gmail SMTP via `nodemailer`.

**Important constraint**: Cloudflare Workers don't support persistent TCP connections, so `nodemailer` SMTP doesn't work directly in Workers. Two options:

1. **Use `nodemailer` inside a server route running on Node.js runtime** (not the Workers runtime). This route won't run on Cloudflare Workers — it requires Node.js-compatible hosting (a separate `node` process, Railway, Fly.io, etc.). This is the same caveat as the prior Next.js spec — the Workers V8 isolate still doesn't allow persistent TCP.

2. **Use Gmail API via REST** (Workers-compatible). Send a `POST https://gmail.googleapis.com/gmail/v1/users/me/messages/send` with an OAuth2 access token. The token is obtained via a refresh token (one-time setup). This works in Workers because it's HTTP-based.

**Recommendation**: For Cloudflare Workers deployment, use option 2 (Gmail API via REST). Here's the implementation:

```typescript
// lib/email.ts
import { google } from 'googleapis';

const oauth2Client = new google.auth.OAuth2(
  process.env.GMAIL_CLIENT_ID,
  process.env.GMAIL_CLIENT_SECRET,
  process.env.GMAIL_REDIRECT_URI,
);
oauth2Client.setCredentials({
  refresh_token: process.env.GMAIL_REFRESH_TOKEN,
});

const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

export async function sendEmail({
  to,
  subject,
  html,
  text,
}: {
  to: string;
  subject: string;
  html?: string;
  text: string;
}): Promise<void> {
  const message = [
    `To: ${to}`,
    `From: Keystone <${process.env.EMAIL_FROM}>`,
    `Subject: ${subject}`,
    'Content-Type: text/html; charset=utf-8',
    '',
    html || text,
  ].join('\r\n');
  
  const encodedMessage = Buffer.from(message)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  
  await gmail.users.messages.send({
    userId: 'me',
    requestBody: { raw: encodedMessage },
  });
}
```

**Setup steps** (one-time):
1. Go to Google Cloud Console → APIs & Services → Credentials.
2. Create OAuth 2.0 Client ID (type: Web application).
3. Add `https://developers.google.com/oauthplayground` to authorized redirect URIs.
4. Go to OAuth Playground → use it to grant `gmail.send` scope → get refresh token.
5. Store in Cloudflare secrets:
   ```bash
   wrangler secret put GMAIL_CLIENT_ID
   wrangler secret put GMAIL_CLIENT_SECRET
   wrangler secret put GMAIL_REFRESH_TOKEN
   wrangler secret put EMAIL_FROM  # e.g., "Keystone <noreply@yourdomain.com>"
   ```

**Limit**: 250 emails/day per Gmail account (free tier) or 2000/day (Google Workspace). Plan to migrate to Postmark or SendGrid before hitting 20 companies.

### 4.5 `sendPushNotification(...)` — Expo Push

**Purpose**: Send a push notification to a user's mobile device.

**Provider**: Expo Push Notifications (`expo-server-sdk`).

**Implementation**:
```typescript
// lib/push.ts
import { Expo } from 'expo-server-sdk';
import { tablesDB } from './appwrite';

const expo = new Expo({ accessToken: process.env.EXPO_ACCESS_TOKEN });

export async function sendPushNotification({
  userId,
  title,
  body,
  data,
}: {
  userId: string;
  title: string;
  body: string;
  data?: Record<string, string>;
}): Promise<void> {
  // Fetch all active device tokens for this user
  const tokens = await tablesDB.listRows({
    databaseId: process.env.APPWRITE_DATABASE_ID!,
    tableId: 'device_tokens',
    queries: [
      `equal("user_id", "${userId}")`,
      `equal("is_active", true)`,
    ],
  });
  
  if (tokens.total === 0) return;  // no registered devices — skip silently
  
  const pushTokens = tokens.rows.map(r => r.expo_token);
  
  // Validate tokens (Expo SDK does this)
  const validTokens = pushTokens.filter(t => Expo.isExpoPushToken(t));
  if (validTokens.length === 0) return;
  
  // Send
  const messages = validTokens.map(token => ({
    to: token,
    title,
    body,
    data: data || {},
    sound: 'default',
  }));
  
  const chunks = expo.chunkPushNotifications(messages);
  for (const chunk of chunks) {
    try {
      const receipts = await expo.sendPushNotificationsAsync(chunk);
      // Handle receipts: if a token returned an error, mark it inactive
      for (let i = 0; i < chunk.length; i++) {
        const receipt = receipts[i];
        if (receipt.status === 'error') {
          // Token is invalid (user uninstalled app, etc.) — mark inactive
          await tablesDB.updateRow({
            databaseId: process.env.APPWRITE_DATABASE_ID!,
            tableId: 'device_tokens',
            rowId: tokens.rows[i].$id,
            data: { is_active: false },
          });
        }
      }
    } catch (err) {
      // Don't let push failure break the main operation
      logger.error({ err, userId }, 'push_notification_failed');
    }
  }
}
```

**Setup**: No additional setup needed for Expo Push (free tier, no API key required for send). Optionally register an Expo Access Token at expo.dev for higher rate limits.

**When to send push**:
- Leave request submitted → push to manager
- Leave approved/rejected → push to requester
- Payslip ready → push to employee
- New announcement (if pinned) → push to all company members
- Expense approved/rejected → push to claimant
- Offboarding finalized → push to terminated user (immediately before their session is killed)

**When NOT to send push**:
- Document uploaded (in-app notification is enough)
- Routine status updates
- Anything that would create notification fatigue

### 4.6 `sendNotification(...)` — combined in-app + push

**Purpose**: Insert a row in `notifications` table AND send a push notification if the user has active device tokens. Most endpoints call this helper instead of writing to `notifications` directly.

**Implementation**:
```typescript
// lib/notifications.ts
import { tablesDB } from './appwrite';
import { sendPushNotification } from './push';

export async function sendNotification({
  companyId,
  targetUserId,
  type,  // 'leave_request' | 'leave_approved' | 'payslip_ready' | etc.
  title,
  body,
  payload,  // { leaveRequestId } etc.
  actionLabel,
  actionType,
  sendPush = true,  // default to true; set false for low-priority notifications
}: {
  companyId: string;
  targetUserId: string;
  type: string;
  title: string;
  body: string;
  payload?: Record<string, any>;
  actionLabel?: string;
  actionType?: string;
  sendPush?: boolean;
}): Promise<void> {
  // 1. Insert in-app notification row
  await tablesDB.createRow({
    databaseId: process.env.APPWRITE_DATABASE_ID!,
    tableId: 'notifications',
    rowId: 'unique()',
    data: {
      company_id: companyId,
      target_user_id: targetUserId,
      type,
      title,
      body,
      payload: JSON.stringify(payload || {}),
      is_read: false,
      action_label: actionLabel || '',
      action_type: actionType || '',
      created_at: new Date().toISOString(),
    },
    permissions: [
      Permission.read(Role.user(targetUserId)),
      Permission.update(Role.user(targetUserId)),
      Permission.update(Role.team(companyId, 'administrator')),
      Permission.delete(Role.team(companyId, 'owner')),
    ],
  });
  
  // 2. Send push notification (async, non-blocking)
  if (sendPush) {
    // Don't await — fire and forget. Push failure should not break the main operation.
    sendPushNotification({
      userId: targetUserId,
      title,
      body,
      data: { type, ...payload },
    }).catch(err => {
      logger.error({ err, targetUserId }, 'push_failed_in_sendNotification');
    });
  }
}
```

---

## 5. Project Structure

The pivot merges the API into the existing Expo Router app — there is no separate `keystone-web/` repo. The current repo (`Keystone/`) already has the `app/` directory for screens; we simply add a sibling `app/api/` directory for `+api.ts` handlers and an `app/+middleware.ts` for JWT verification:

```
Keystone/                          # ← this repo (was already here)
├── app/                           # Expo Router file-based routes
│   ├── (auth)/                    # Auth screens (login, register, forgot-password)
│   ├── (tabs)/                    # Employee tab screens — already exists
│   ├── (admin)/                  # Admin screens — already exists
│   ├── (admin-tabs)/             # Admin tab screens — already exists
│   ├── (advanced)/               # Advanced feature screens — already exists
│   ├── (hr)/                     # HR screens — already exists
│   ├── (helper)/                 # Helper screens — already exists
│   ├── (employee)/               # Employee feature screens — already exists
│   ├── (settings)/               # Settings screens — already exists
│   ├── _layout.tsx               # Root layout — already exists
│   ├── index.tsx                 # Entry — already exists
│   ├── +middleware.ts            # NEW — JWT verification, runs on every server request (see §6)
│   └── api/                      # NEW — API route handlers (this spec)
│       ├── auth/
│       │   ├── register-company+api.ts
│       │   ├── login+api.ts
│       │   └── ...
│       ├── leave/
│       │   ├── apply+api.ts
│       │   └── [id]/
│       │       ├── approve+api.ts
│       │       └── reject+api.ts
│       ├── payroll/
│       │   └── run+api.ts
│       ├── sync-labels+api.ts
│       └── ...
├── components/                   # Shared RN components (already exists)
│   ├── common/                   # Shared primitives (RolePicker, BackButton, etc.)
│   ├── screens/                  # Per-screen component trees
│   └── ui/                       # UI primitives (calendar, icon, DetachedBottomSheet)
├── lib/                          # Code shared by client + server (must be Workers-safe)
│   ├── theme.js                  # Theme tokens — already exists
│   ├── theme-context.js          # Already exists
│   ├── utils.js                  # Already exists
│   ├── color-utils.js            # Already exists
│   ├── schemas/                  # NEW — Zod schemas shared between client and server (e.g. `leave.ts`, `payroll.ts`)
│   └── server/                   # NEW — server-only utilities (NEVER imported by client screens — Metro's secret-stripping pass enforces this)
│       ├── auth/
│       │   ├── session.ts        # verifySession() — see §2.3
│       │   └── checks.ts         # checkRoleInCompany() — see §2.4
│       ├── appwrite.ts           # node-appwrite Client singleton (server API key)
│       ├── audit.ts              # auditLog() — see §2.6
│       ├── ratelimit.ts          # rateLimit() — see §2.5
│       ├── transaction.ts        # withTransaction() — see §2.7
│       ├── cache.ts              # cached() / invalidateCache() / invalidatePattern() — see §8
│       ├── email.ts              # sendEmail() via Gmail API REST — see §4.4
│       ├── push.ts               # sendPushNotification() via expo-server-sdk — see §4.5
│       ├── notifications.ts      # sendNotification() — see §4.6
│       ├── logger.ts             # pino logger
│       └── idempotency.ts        # checkIdempotency()
├── assets/                       # Fonts, icons, splash — already exists
├── constants/                    # icon-map, emerald, precision — already exists
├── scripts/                      # Appwrite provisioning scripts — already exists
├── docs/                         # This file + the rest of the Phase docs
├── app.json                      # MUST set web.output: "server" + expo-router plugin origin (see §7)
├── metro.config.js               # Already exists; ensure `expo/metro-config` is used (enables secret stripping)
├── tsconfig.json                 # Already exists; covers both client and server code via path alias `@/*`
├── wrangler.toml                 # NEW — Cloudflare Workers config (or `eas.json` for EAS Hosting)
├── package.json                  # Already exists; add `expo-server`, `node-appwrite`, `jose`, `zod`, `@upstash/redis`, `@upstash/ratelimit`, `pino`, `expo-server-sdk`, `googleapis`, `date-fns`
└── bun.lock                      # Already exists (project uses Bun)
```

> **Important** — Metro secret stripping: `metro.config.js` MUST use `expo/metro-config`'s `getDefaultConfig` (it does — confirmed in this repo). This is what keeps `node-appwrite` imports and `process.env.APPWRITE_API_KEY` references inside `+api.ts` files out of the RN client bundle. If you ever replace `getDefaultConfig` with vanilla `metro-config`, the client bundle will silently include secrets.

---

## 6. Middleware (runs on EVERY server request)

`app/+middleware.ts` verifies the JWT and attaches user context. This is the FIRST check — if it fails, the request never reaches the `+api.ts` handler. Expo Router middleware uses the standard Web `Request` / `Response` shape and the `setResponseHeaders()` helper from `expo-server` to inject headers that downstream handlers read.

```typescript
// app/+middleware.ts
import { setResponseHeaders } from 'expo-server';
import { jwtVerify } from 'jose';

const SECRET = process.env.APPWRITE_JWT_SECRET!; // Appwrite project's JWT secret — set via `wrangler secret put` or EAS env vars

// Public routes — middleware lets these through without JWT verification
const PUBLIC_PATH_PREFIXES = [
  '/api/auth/login',
  '/api/auth/register-company',
  '/api/auth/forgot-password',
  '/api/auth/login-oauth',
  // Static assets / Expo's own internal paths
  '/_expo',
  '/assets',
  '/favicon.ico',
];

export default function middleware(request: Request) {
  const { pathname } = new URL(request.url);

  // 1. Skip public routes
  if (PUBLIC_PATH_PREFIXES.some((p) => pathname.startsWith(p))) {
    return; // let the request fall through to the handler unchanged
  }

  // 2. Extract the Appwrite session JWT from the cookie header
  const cookie = request.headers.get('cookie') || '';
  const sessionMatch = cookie.match(/appwrite-session=([^;]+)/);
  if (!sessionMatch) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'content-type': 'application/json' },
    });
  }

  // 3. Verify the JWT signature (async, but middleware runs once per request)
  //    Note: `jwtVerify` is async — Expo Router middleware supports async functions
  //    (declare this middleware as `async function` if you prefer the await form).
  return jwtVerify(sessionMatch[1], new TextEncoder().encode(SECRET))
    .then(({ payload }) => {
      // 4. Inject user info as response-headers — downstream `+api.ts` handlers
      //    read these via `request.headers.get('x-user-id')`.
      setResponseHeaders((headers) => {
        headers.set('x-user-id', String(payload.sub));
        headers.set('x-user-email', String(payload.email ?? ''));
      });
      // Don't return a Response — let the request fall through to the handler.
    })
    .catch(
      () =>
        new Response(JSON.stringify({ error: 'Invalid session' }), {
          status: 401,
          headers: { 'content-type': 'application/json' },
        }),
    );
}

// Optional matcher — restrict middleware to /api/* so it doesn't run on screen renders.
// Expo Router supports a `matcher` export analogous to Next.js's:
export const matcher = ['/api/*'];
```

**What changed from the prior Next.js version**:

- The file lives at `app/+middleware.ts` (Expo Router convention) instead of repo-root `middleware.ts`.
- No more `NextResponse` — we use plain Web `Response` for errors and the `setResponseHeaders()` helper from `expo-server` to inject headers that downstream handlers see. (Under the hood this is the same idea as Next.js's `NextResponse.next({ request: { headers: … } })`, just expressed in Web-standard primitives.)
- The matcher pattern uses `/api/*` only — we don't want middleware running on every RN screen render. (Next.js needed the more complex `'/((?!_next/static|_next/image|favicon.ico).*)'` regex because every page request hit middleware; Expo Router screen renders are client-side and never touch the server middleware.)
- `request.ip` is gone (Web standard `Request` doesn't have it) — the rate-limit helper inside each `+api.ts` reads `cf-connecting-ip` instead.

---

## 7. Environment Variables

Expo Router splits env vars into two buckets, same convention as Next.js:

- **Server-only** — no prefix. Available to `+api.ts` files, `lib/server/*`, and `app/+middleware.ts`. NEVER available to RN client code (Metro's secret-stripping pass enforces this).
- **Client-visible** — prefixed `EXPO_PUBLIC_`. Inlined into the RN bundle at build time. Safe to expose (Appwrite project ID, public endpoints).

```env
# ─── Appwrite (server-only) ──────────────────────────────────────────────────
APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
APPWRITE_PROJECT_ID=698a0975000d2b5a47df
APPWRITE_API_KEY=standard_xxx   # server-side API key with users.write + tables.read/write + teams.read/write + storage.read/write scopes
APPWRITE_DATABASE_ID=69930d6100289effdb90
APPWRITE_JWT_SECRET=xxx          # from Appwrite Console → Settings → OAuth2/JWT — used to VERIFY JWTs server-side (not to create them)

# ─── Gmail (email service — server-only) ─────────────────────────────────────
GMAIL_CLIENT_ID=xxx.apps.googleusercontent.com
GMAIL_CLIENT_SECRET=xxx
GMAIL_REFRESH_TOKEN=xxx          # obtained via OAuth Playground with gmail.send scope
GMAIL_REDIRECT_URI=https://developers.google.com/oauthplayground
EMAIL_FROM=Keystone <noreply@yourdomain.com>

# ─── Expo Push (notifications — server-only) ─────────────────────────────────
EXPO_ACCESS_TOKEN=xxx            # optional — for higher rate limits; without this, free tier is 600 sends/hour

# ─── Upstash Redis (rate limiting + idempotency + cache — server-only) ───────
UPSTASH_REDIS_URL=https://xxx.upstash.io
UPSTASH_REDIS_TOKEN=xxx

# ─── Client-visible (EXPO_PUBLIC_ prefix — safe to expose) ───────────────────
EXPO_PUBLIC_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
EXPO_PUBLIC_APPWRITE_PROJECT_ID=698a0975000d2b5a47df
EXPO_PUBLIC_SERVER_ORIGIN=https://keystone.amplytic.dev   # the deployed Expo Router server origin — used by client `fetch('/api/...')` calls on native
```

### Where to set them

- **Local dev**: `.env` (loaded by Expo CLI automatically). `.env` is in `.gitignore` — never commit secrets.
- **EAS Build (for native)**: `eas env:create --environment production` per variable, or upload via the EAS dashboard.
- **Cloudflare Workers (for the server bundle)**:
  ```bash
  wrangler secret put APPWRITE_API_KEY
  wrangler secret put APPWRITE_JWT_SECRET
  wrangler secret put GMAIL_CLIENT_ID
  wrangler secret put GMAIL_CLIENT_SECRET
  wrangler secret put GMAIL_REFRESH_TOKEN
  wrangler secret put EMAIL_FROM
  wrangler secret put EXPO_ACCESS_TOKEN
  wrangler secret put UPSTASH_REDIS_URL
  wrangler secret put UPSTASH_REDIS_TOKEN
  ```
- **EAS Hosting (alternative to direct Cloudflare Workers)**: `eas secrets:create --environment production`.

### `app.json` config for the server

```jsonc
{
  "expo": {
    "slug": "keystone",
    // ... existing config ...
    "web": {
      "output": "server",            // MANDATORY — enables API routes + SSR
      "bundling": {
        "mode": "metro"               // MANDATORY — Metro bundles both client and server
      }
    },
    "plugins": [
      [
        "expo-router",
        {
          "origin": "https://keystone.amplytic.dev"  // MANDATORY for production native builds — relative `fetch('/api/...')` calls hit this origin
        }
      ]
      // ... other plugins ...
    ]
  }
}
```

> **EAS Build auto-deploy alternative**: if you set `EXPO_UNSTABLE_DEPLOY_SERVER=1` in your EAS Build environment, EAS Build will deploy the server to EAS Hosting automatically during the native build and inject the resulting preview URL as the `origin`. Use this if you want zero-config server deploys tied to each native build. (See <https://docs.expo.dev/router/reference/api-routes#native-deployment>.)

### Critical clarification on JWTs

**The client NEVER creates or signs JWTs.** Only Appwrite creates JWTs (after the user authenticates with email/password or OAuth).

**Flow**:
1. User enters email + password on client.
2. Client calls `account.createEmailPasswordSession(email, password)` (Appwrite client SDK).
3. Appwrite verifies password, signs JWT with `APPWRITE_JWT_SECRET`, returns JWT to client.
4. Client stores JWT in httpOnly cookie (managed by Appwrite SDK; the Expo Router server reads it via the Appwrite session cookie header).
5. Every subsequent request: cookie sent to server.
6. Server (Expo Router API route / `app/+middleware.ts`) verifies JWT signature using `APPWRITE_JWT_SECRET` via `jose`.
7. Server extracts `userId` from JWT payload (signed, can't be tampered).
8. Server uses `userId` to perform operations on behalf of the user.

**`APPWRITE_JWT_SECRET` is mandatory** — without it, the server cannot verify JWTs. Store it as a Cloudflare Workers secret:
```bash
wrangler secret put APPWRITE_JWT_SECRET
```

**Where to find the secret**: Appwrite Console → Settings → OAuth2 and JWT → "JWT Secret" → copy the value.

**Role verification is NOT in the JWT**. The JWT only contains `userId` and `email` — no role info. Roles are queried fresh on every request via `checkRoleInCompany()`. This is because roles change (user promoted, demoted, terminated), and JWTs are immutable once issued.

---

## 8. Caching Strategy (mandatory — read/write quotas are tight)

Appwrite Cloud Pro = 1.75M reads + 750K writes per month. With 100 active users doing typical HRMS operations, this burns fast. **Caching is not optional.**

### 8.1 What to cache (TTL table)

| Cache key pattern | TTL | Invalidated by |
|---|---|---|
| `cache:user:context:{userId}` | 5 min | Role change, login, logout, label sync |
| `cache:company:config:{companyId}` | 1 hour | Owner updates company settings |
| `cache:company:preferences:{companyId}` | 1 hour | Owner updates feature flags |
| `cache:feature:flags` | 1 day | Platform-wide (rarely changes) |
| `cache:leave:types:{companyId}` | 1 hour | HR updates leave catalog |
| `cache:pay:grades:{companyId}` | 1 hour | Admin updates pay grades |
| `cache:salary:structures:{companyId}` | 1 hour | Admin updates structures |
| `cache:onboarding:templates:{companyId}` | 1 hour | Admin updates templates |
| `cache:employees:list:{companyId}:{filtersHash}` | 5 min | Employee created/terminated, role change |
| `cache:holidays:{companyId}:{year}` | 1 day | HR updates holidays (rare) |
| `cache:departments:{companyId}` | 1 hour | Admin updates departments |
| `cache:locations:{companyId}` | 1 hour | Admin updates locations |

### 8.2 What NOT to cache (must be fresh)

- **Notifications** — user expects instant updates; Realtime channel handles this
- **Audit logs** — must be accurate for compliance
- **Single-row detail views** (one leave request, one payslip, one employee) — fetch fresh
- **Anything the user just modified** — invalidate immediately after write, then fetch fresh
- **Pending approvals lists** — must reflect latest state

### 8.3 Cache helper implementation

```typescript
// lib/cache.ts
import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_URL!,
  token: process.env.UPSTASH_REDIS_TOKEN!,
});

export async function cached<T>(
  key: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>
): Promise<T> {
  const cached = await redis.get<T>(key);
  if (cached) return cached;
  const fresh = await fetcher();
  await redis.set(key, fresh, { ex: ttlSeconds });
  return fresh;
}

export async function invalidateCache(...keys: string[]): Promise<void> {
  if (keys.length === 0) return;
  await redis.del(...keys);
}

export async function invalidatePattern(pattern: string): Promise<void> {
  // e.g., invalidatePattern(`cache:employees:list:${companyId}:*`)
  const keys = await redis.keys(pattern);
  if (keys.length > 0) await redis.del(...keys);
}
```

### 8.4 Cache invalidation rules (call after every write)

| After this write... | Invalidate these keys |
|---|---|
| `users` row created/updated/terminated | `cache:user:context:{userId}` + `cache:employees:list:{companyId}:*` |
| Role change (team membership updated) | `cache:user:context:{userId}` (for both old and new role's companies) |
| Company config update | `cache:company:config:{companyId}` + `cache:company:preferences:{companyId}` |
| Feature flag toggle | `cache:company:preferences:{companyId}` |
| Leave type created/updated | `cache:leave:types:{companyId}` |
| Pay grade / salary structure update | `cache:pay:grades:{companyId}` / `cache:salary:structures:{companyId}` |
| Department / location update | `cache:departments:{companyId}` / `cache:locations:{companyId}` |
| Holiday update | `cache:holidays:{companyId}:*` |
| Onboarding template update | `cache:onboarding:templates:{companyId}` |

### 8.5 Where caching fits in the universal endpoint skeleton

Add caching to step 4 of the universal checks (after auth, before fetching data):

```typescript
// Inside an API route
const userContext = await cached(
  `cache:user:context:${session.userId}`,
  300,  // 5 min
  () => fetchUserContext(session.userId)  // calls Appwrite
);
```

For `checkRoleInCompany()`, this is critical — without caching, every API call does 1 extra Appwrite read for team membership. With caching, that read happens once per 5 minutes per user.

---

## 9. Appwrite Realtime — DEFERRED to Phase 2

> **Decision 2026-08-23**: Realtime is deferred. Phase 1 (MVP) uses polling + client-side caching via `@tanstack/react-query` with appropriate `staleTime`. Realtime will be added in Phase 2 for high-value channels (notifications, attendance) once the core app is stable.
>
> **Why defer**: Realtime adds connection management complexity, edge cases (reconnection, missed events during disconnect), and consumes the 500-connection Pro quota fast. Polling every 30-60s with `react-query` is simpler and adequate for MVP.

The section below documents the planned Phase 2 implementation — kept for reference.

---

Realtime is a **client-side feature** — the RN app or browser subscribes directly to Appwrite Cloud's WebSocket endpoint. Your Cloudflare-hosted Expo Router server is NOT involved. Cloudflare's "no WebSocket" limitation doesn't apply.

### 9.1 Connection budget (Phase 2)

- Appwrite Cloud Pro: **500 concurrent realtime connections**
- Appwrite Cloud Scale: higher (contact support)
- **Rule**: each client subscribes to AT MOST 2 channels at once

### 9.2 Where to use Realtime (high-value only)

| Channel | Why | Cost |
|---|---|---|
| `databases.{dbId}.collections.notifications.documents` (filtered to current user) | Notification badge updates instantly | 1 connection per session |
| `databases.{dbId}.collections.attendance_records.documents` (filtered to current user) | Self attendance status updates | 1 connection per session (optional) |

### 9.3 Where NOT to use Realtime (polling instead)

- **Leave request status updates** — poll every 30s while viewing the request. Most users view briefly; permanent subscription is wasteful.
- **Employee directory** — cached for 5 min, no realtime needed.
- **Payslip list** — fetch on demand, no realtime.
- **Reports / analytics** — one-time fetch.
- **Anything cached in Redis** — cache TTL handles freshness.

### 9.4 Realtime subscription pattern (client-side)

```typescript
// In a Client Component (RN screen)
import { Client } from 'appwrite';

const client = new Client()
  .setEndpoint(process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT!)
  .setProject(process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!);

client.subscribe(
  `databases.${databaseId}.collections.notifications.documents`,
  (response) => {
    if (response.events.includes('databases.*.documents.*.create')) {
      // Only trigger if this notification is for the current user
      if (response.payload.target_user_id === currentUserId) {
        queryClient.invalidateQueries(['notifications']);
      }
    }
  }
);
```

### 9.5 Cleanup

Unsubscribe on component unmount or user logout to free the connection:

```typescript
useEffect(() => {
  const unsubscribe = client.subscribe(channel, handler);
  return () => unsubscribe();
}, []);
```

---

## 10. Cloudflare Workers vs Appwrite Cloud Functions (decision matrix)

> **Naming note (2026-09-05)**: the column previously labelled "Next.js API" now reads "Expo API route" — these are the same role (a fast request/response handler running on the Cloudflare Workers V8 isolate), just shipped from a different framework.

| Operation | Where it runs | Why |
|---|---|---|
| Auth (login, register, logout, forgot-password) | Expo API route | Fast (<2s) |
| Company management (get, update, invite, accept-invite) | Expo API route | Fast (<3s) |
| Employees (list, get, create, update, terminate) | Expo API route | Fast (<3s) |
| Leave (apply, approve, reject, balances) | Expo API route | Fast (<2s) |
| Attendance (check-in, check-out) | Expo API route | Fast (<1s) |
| Documents (upload, download, verify) | Expo API route | Fast (<5s for upload) |
| Expenses (submit, approve, reject) | Expo API route | Fast (<2s) |
| Performance (goals, reviews, ratings) | Expo API route | Fast (<2s) |
| Onboarding (cases, tasks) | Expo API route | Fast (<2s) |
| Offboarding (initiate, finalize) | Expo API route (if <50 sensitive rows to rewrite) | Most users have <50 rows to rewrite RLS on; fits in 30s |
| Offboarding (finalize, large user) | **Appwrite CF** | If user has 100+ payslips/documents/attendance rows to rewrite RLS on |
| Single payslip generation | Expo API route | Fast (<1s) |
| **`runPayroll` (small company ≤50 employees)** | Expo API route | Fits in 30s |
| **`runPayroll` (large company 50+ employees)** | **Appwrite CF** | Exceeds 30s; CF has 15 min limit |
| **`bulkImportEmployees` (CSV upload)** | **Appwrite CF** | Always — parsing + multi-user creation + multi-membership |
| **Batch PDF generation (e.g., payroll run generates 50 payslip PDFs)** | **Appwrite CF** | Long-running |
| **Scheduled: `autoAccrueLeave` (monthly)** | **Appwrite CF** | Cron-only — Expo API routes have no server-side cron |
| **Scheduled: `sendPendingReminderEmails` (daily)** | **Appwrite CF** | Cron-only |
| **Scheduled: `revokeAccessForTerminatedSafetyNet` (daily)** | **Appwrite CF** | Cron-only |
| Salary changes | Expo API route | Fast (<2s) |
| Recruitment (add candidate, advance, hire) | Expo API route | Fast (<2s) |
| Admin (custom roles, feature flags) | Expo API route | Fast (<2s) |
| Notifications (list, mark read) | Expo API route | Fast (<1s) |

### Hybrid pattern for `runPayroll`

```typescript
// app/api/payroll/run+api.ts
export async function POST(request: Request) {
  // ... standard 10 checks ...

  const employeeCount = await getCompanyEmployeeCount(input.companyId);

  if (employeeCount <= 50) {
    // Small company — run synchronously inside the Expo API route (Cloudflare Workers V8 isolate)
    const result = await runPayrollInternal(input.companyId, input.period);
    return Response.json(result);
  } else {
    // Large company — delegate to Appwrite Cloud Function
    const functionResult = await functions.createExecution({
      functionId: 'runPayroll',
      body: JSON.stringify({
        companyId: input.companyId,
        period: input.period,
        idempotencyKey: input.idempotencyKey,
      }),
      async: false,  // wait for completion (CF has 15 min limit)
    });

    if (functionResult.status === 'completed') {
      return Response.json(JSON.parse(functionResult.response));
    } else {
      return Response.json({ error: 'Payroll run failed' }, { status: 500 });
    }
  }
}
```

---

## 11. Cloudflare Workers-specific considerations

### 11.1 Bundle size

After `npx expo export -p web`, inspect `dist/server/_expo/functions/*+api.js`. If approaching 3 MB total deployed Worker bundle:
- Audit imports — ensure no accidental full-library imports (`import _ from 'lodash'`).
- Use dynamic imports for less-frequently-used code (`await import('heavy-lib')`) — Metro will code-split.
- Move rarely-used endpoints to separate Worker deployments (split via multiple `wrangler.toml` configs).
- The `@opennextjs/cloudflare build-size` command from the prior Next.js spec no longer applies; the equivalent is `npx expo export -p web` + `du -h dist/server`. (EAS Hosting surfaces this in the deploy log automatically.)

> **Note**: Metro bundles each `+api.ts` file into its own standalone file under `dist/server/_expo/functions/` (akin to `ncc`). This means heavy imports in one endpoint do NOT bloat others — the 3 MB cap applies to the total deployed Worker, not per-endpoint. So a single `runPayroll+api.ts` that pulls in `csv-parse` won't slow down `login+api.ts`.

### 11.2 CPU time limit (30s on Workers paid plan; 10s on free plan)

Operations that may exceed 30s CPU time — delegate to Appwrite Cloud Functions (see §10 decision matrix):
- `POST /api/payroll/run` for companies > 50 employees → CF.
- Bulk CSV import → CF.
- Document verification with external KYC API → CF (async).

> **`runTask()` for fire-and-forget work**: the `expo-server` helper `runTask(async () => { … })` is the Workers `waitUntil()` equivalent — it lets the Worker keep doing CPU work after returning the `Response`, up to the same 30 s budget. Use it for non-critical side-effects (push notifications, analytics pings). For work that genuinely exceeds 30 s, still delegate to an Appwrite Cloud Function.

### 11.3 No persistent in-memory state

Don't use module-level caches (`const cache = new Map()`). Workers are stateless. Use:
- **Upstash Redis** for caching, rate limiting, idempotency keys (see §8).
- **Appwrite TablesDB** for any persistent state.
- **Cloudflare KV / R2 / D1** for any Cloudflare-native state if you want to avoid Upstash (not currently used by Keystone).

### 11.4 WebSockets

Cloudflare Workers don't support WebSockets directly. **This is not a problem** — Appwrite Realtime is a client-side feature (the RN app or browser subscribes directly to Appwrite Cloud's WebSocket endpoint, not to your Worker). See §9 for details.

If you ever need server-side WebSockets (e.g., a chat feature), use Cloudflare Durable Objects (paid plan).

### 11.5 Node.js compatibility shims (Cloudflare Workers / EAS Hosting)

The Workers V8 isolate is WinterCG-compliant — it provides Web-standard APIs (`fetch`, `Request`, `Response`, `Headers`, `URL`, `crypto.subtle`, `TextEncoder`/`TextDecoder`) plus a curated set of `node:*` shims. Full list at <https://docs.expo.dev/eas/hosting/reference/worker-runtime>. Most relevant for Keystone:

- **Supported** (with caveats): `node:buffer`, `node:crypto` (some deprecated algorithms unavailable), `node:stream`, `node:util`, `node:url`, `node:querystring`, `node:path`, `node:zlib`.
- **Supported but shimmed**: `node:fs` (in-memory only — no real filesystem), `node:http`/`node:https`/`node:net`/`node:tls` (client-only — server functionality unsupported, which is why `nodemailer` SMTP doesn't work).
- **Not supported**: anything that needs persistent TCP, long-lived sockets, or filesystem persistence.

`node-appwrite` v28+ uses only `fetch` and `node:crypto` primitives — safe for Workers. `expo-server-sdk` is HTTP-only — safe. `googleapis` (Gmail REST) — safe. `jose` — safe (uses `crypto.subtle`). `@upstash/redis` — safe (HTTP-based). `pino` — safe (writes to `console.log`). `zod` — pure JS, safe.

---

## 12. Implementation order

> **2026-09-05 update**: the prior phases assumed a separate `keystone-web/` Next.js project. The pivot merges everything into this repo. Phase A below is rewritten to reflect that — the rest of the phases are essentially the same work, just with `route.ts` files renamed to `+api.ts` and `lib/*` paths changed to `lib/server/*`.

### Phase A (bootstrap — must work before any feature)
1. **Configure `app.json`** — add `web.output: "server"` + `web.bundling.mode: "metro"` + the `expo-router` plugin `origin`. (See §7 for the exact JSON.)
2. **Install server-side deps**: `bun add expo-server node-appwrite jose zod @upstash/redis @upstash/ratelimit pino expo-server-sdk googleapis date-fns`. (Some are dev-only — adjust as appropriate.)
3. **Create `app/+middleware.ts`** — JWT verification via `jose` + `setResponseHeaders()` from `expo-server` (see §6).
4. **Create `lib/server/`**: implement `appwrite.ts` (server SDK singleton), `auth/session.ts` (`verifySession`), `auth/checks.ts` (`checkRoleInCompany`), `audit.ts` (`auditLog`), `ratelimit.ts` (`rateLimit`), `transaction.ts` (`withTransaction`), `cache.ts` (Upstash Redis helpers per §8), `idempotency.ts`, `email.ts` (Gmail API REST), `push.ts` (Expo Push), `notifications.ts`, `logger.ts` (pino).
5. **Implement `recomputeUserLabels(userId)`** in `lib/server/labels.ts` (label sync — see §4.1).
6. **Set up secrets** via `wrangler secret put …` (Cloudflare Workers) or `eas secrets:create` (EAS Hosting) — see §7 for the full list.
7. **Implement `app/api/auth/register-company+api.ts`**.
8. **Implement `app/api/auth/login+api.ts`** + **`app/api/auth/logout+api.ts`** (note: per §3.1, these are mostly defunct because the client SDK handles sessions directly — but `login+api.ts` may still be needed to bridge web OAuth flows and return the user's team list).
9. **Implement `app/api/company/[id]/invite-employee+api.ts`**.
10. **Implement `app/api/company/[id]/accept-invite+api.ts`**.
11. **Implement `app/api/device-tokens+api.ts`** (Expo token registration).
12. **First deploy**: `npx expo export -p web` then `wrangler deploy` (or `eas hosting:deploy dist`).
13. **Smoke test**: from a dev build of the RN app, hit `fetch('/api/auth/login', { ... })` and verify the request reaches the deployed Worker.

After Phase A: you can create a company, log in, invite employees, accept invites, register device tokens. Foundation is solid.

### Phase B (core HR features)
14. `GET /api/employees` + `GET /api/employees/[id]` + `PUT /api/employees/[id]` (with caching per §8).
15. `POST /api/leave/apply` + `POST /api/leave/[id]/approve` + `POST /api/leave/[id]/reject`.
16. `POST /api/attendance/check-in` + `POST /api/attendance/check-out`.
17. Document upload + download stays client SDK only (per §3.8.1 and §3.8.2). Add `POST /api/documents/[id]/verify`.

### Phase C (payroll + recruitment)
18. `POST /api/payroll/run` (small companies via Expo API route; large via Appwrite CF — see §10).
19. Implement Appwrite CF `runPayroll` (Node.js runtime, 15 min limit).
20. `POST /api/salary-changes`.
21. `POST /api/candidates` + `POST /api/candidates/[id]/advance` + `POST /api/candidates/[id]/hire`.

### Phase D (performance + onboarding + offboarding)
22. Performance endpoints (goals, reviews).
23. Onboarding endpoints.
24. Offboarding endpoints (including inline revocation — verify it works within 30s, otherwise delegate to CF).

### Phase E (admin + advanced + scheduled CFs)
25. Admin endpoints (custom roles, feature flags).
26. Implement Appwrite CFs: `autoAccrueLeave` (monthly cron), `sendPendingReminderEmails` (daily cron), `revokeAccessForTerminatedSafetyNet` (daily cron).
27. Implement Appwrite CF `bulkImportEmployees`.
28. Notifications endpoints + Realtime subscription for notification badge (see §9).

---

## 13. Resolved decisions

| # | Date | Question | Decision | Implementation |
|---|---|---|---|---|
| 1 | 2026-08-23 | Email service | **Gmail API via REST** (Google Workspace — 2000 emails/day) | See section 4.4 — `googleapis` package, OAuth2 with refresh token. Migrate to Postmark before 50+ companies. |
| 2 | 2026-08-23 | Push notifications | **Expo Push Notifications** | See section 4.5 — `expo-server-sdk` package, `device_tokens` table (Table 60). |
| 3 | 2026-08-23 | File storage for payslips | **Appwrite Storage** (`payslips` bucket, already created) | No R2. Appwrite Storage handles per-file RLS. |
| 4 | 2026-08-23 | Idempotency key storage | **Upstash Redis** (24h TTL) | Fast, Workers-compatible. For `runPayroll`, `transferOwnership`, `deleteCompany`. |
| 5 | 2026-08-23 | JWT verification secret | **Cloudflare Workers secret** via `wrangler secret put APPWRITE_JWT_SECRET` | The JWT secret comes from Appwrite Console → Settings → OAuth2 and JWT. Mandatory — see section 7. |
| 6 | 2026-08-23 | Caching | **Upstash Redis** (server-side) + `@tanstack/react-query` (client-side) | Server: §8. Client: §2.0.2 — `staleTime` per data type. |
| 7 | 2026-08-23 | Realtime | **DEFERRED to Phase 2** | Phase 1 uses polling. See §9 — implementation documented but not built yet. |
| 8 | 2026-08-23 | Heavy operations | **Appwrite Cloud Functions** (15 min limit) | See §10 decision matrix. `runPayroll` (large), `bulkImportEmployees`, scheduled crons. |
| 9 | 2026-08-23 | Architecture model | **Hybrid: client SDK + ~5–15 API endpoints** | Client SDK handles ~80% of operations (RLS-protected). API endpoints only for server-side logic. See §2.0. |
| 10 | 2026-08-23 | Domain | **`keystone.amplytic.dev`** | Add to Appwrite Console → Platforms → Web App. Use for OAuth redirect URIs. |
| 11 | 2026-08-23 | Appwrite Cloud plan | **Pro** | 1.75M reads/mo, 750K writes/mo, daily backups (7-day retention), 500 realtime connections (Phase 2). |
| **12** | **2026-09-05** | **Server framework** | **Expo Router API Routes (`+api.ts`) inside this repo, deployed to Cloudflare Workers via `expo-server/adapter/workerd` (or zero-config EAS Hosting).** Prior plan to spin up a separate `keystone-web/` Next.js project is dropped. | See the Pivot Notice at the top of this file + [`09-pivot-to-expo-api-routes.md`](./09-pivot-to-expo-api-routes.md). Same Cloudflare Workers envelope, same `node-appwrite` v28 server SDK, same Upstash Redis + Gmail REST + Expo Push + `jose` + `zod` stack. Migration cost: ~1 day (mostly file renames `route.ts → +api.ts` + moving `lib/*` to `lib/server/*`). |

### Remaining open questions

1. **Cloudflare Workers plan**: free (10ms CPU) or paid $5/mo (30s CPU)? Required: paid — for `runPayroll` (small companies), offboarding finalize, any non-trivial server-side operation. (User has not yet confirmed.)
2. **Expo app bundle ID**: what's the slug in `app.json`? Needed for Appwrite platform setup (Expo platform) and Expo Push token registration. (Will be confirmed when we update `app.json` for `web.output: "server"` per §7.)
3. **Cloudflare vs EAS Hosting**: deploy via `wrangler deploy` directly to our own Cloudflare account, or via `eas hosting:deploy` to EAS Hosting (which is itself Cloudflare Workers under the hood, managed by Expo)? EAS Hosting is simpler but adds a vendor layer; direct Cloudflare is more flexible. **Tentative**: start with EAS Hosting for speed of bootstrap, move to direct Cloudflare Workers once we need custom Workers features (KV, Durable Objects, custom domains beyond what EAS supports).

---
