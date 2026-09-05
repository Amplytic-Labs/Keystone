# Phase 10 — Implementation Plan (screen-by-screen)

> **Status**: Living document. One section per screen. Each section is fully researched before any code is written.
> **Rule**: small increments, one screen at a time. Pause and consult when confused or when a duplicate is spotted.
> **Appwrite version**: 2.0 (released Aug 31 2026). Existing TablesDB + Teams + Functions + Messaging architecture still works; 2.0 is additive. New capabilities we may leverage: S3 Storage API (presigned uploads), Firewall (rate limiting), OAuth2 server (future SSO).
> **Source of truth for role/permission decisions**: `02a-role-architecture.md` (post-cleanup: only `owner / administrator / hr / manager / employee`, no custom roles, no `custom_permissions`).
> **Source of truth for tier/quota decisions**: `06-plans-quotas-migration.md` (Free / Starter / Pro / Enterprise, mirrored from Appwrite's own billing model).

---

## How to read each screen entry

Every screen gets the same 8-block structure:

1. **Identity** — file path, route, group, layout, one-sentence purpose
2. **Who is this for?** — roles allowed, tier gate, feature gate, department scope
3. **What data does it receive?** — query params, Appwrite reads/writes, API/CF calls
4. **Buttons / actions** — every interactive element, what triggers, where it navigates
5. **Routing** — where users arrive from, where they go next, back-button behavior
6. **Duplicates / overlaps** — flagged if this screen collides with another
7. **Open questions** — anything not yet decided (PAUSE HERE if blocking)
8. **Implementation status** — checkboxes for tracking

---

## Table of contents

### A. Root + entry
- [Screen 1: `app/index.tsx` — Welcome / landing](#screen-1)
- [Screen 2: `app/_layout.tsx` — Root layout (provider stack)](#screen-2)
- [Screen 2b: `components/common/SessionProvider.tsx` — Production session + role context (NEW, replaces `RoleProvider`)](#screen-2b)
- [Screen 2c: `lib/local-cache/` — Local SQLite READ cache (NEW)](#screen-2c)
- [Screen 3: `app/+middleware.ts` — JWT verification + role injection (NEW)](#screen-3)

### B. Auth group `(auth)`
- [Screen 4: `app/(auth)/_layout.tsx` — Auth layout](#screen-4)
- [Screen 5: `app/(auth)/login.tsx` — Email + password login](#screen-5)
- [Screen 6: `app/(auth)/forgot-password.tsx` — Trigger password reset email](#screen-6)
- [Screen 7: `app/(auth)/reset-password.tsx` — Complete password reset (NEW)](#screen-7)
- [Screen 8: `app/(auth)/company-register.tsx` — Company registration wizard (with tier picker + owner designation)](#screen-8)
- [Screen 9: `app/(auth)/accept-invite.tsx` — Employee accepts invite via deep link (NEW, replaces `employee-register`)](#screen-9)
- [Screen 10: `app/(auth)/employee-register.tsx` — ⚠️ DUPLICATE / RECONSIDER](#screen-10)

### C. Employee daily app `(tabs)`
- [Screen 11: `app/(tabs)/_layout.tsx` — Bottom tab bar (employee)](#screen-11)
- [Screen 12: `app/(tabs)/index.tsx` — Employee dashboard](#screen-12)
- [Screen 13: `app/(tabs)/calendar.tsx` — Leave calendar + my requests](#screen-13)
- [Screen 14: `app/(tabs)/announcements.tsx` — Company announcements feed](#screen-14)
- [Screen 15: `app/(tabs)/employees.tsx` — Employee directory (public profiles)](#screen-15)
- [Screen 16: `app/(tabs)/profile.tsx` — Own profile + sign out](#screen-16)

### D. Admin setup + config `(admin)`
- [Screen 17: `app/(admin)/_layout.tsx` — Admin layout (no tab bar)](#screen-17)
- [Screen 18: `app/(admin)/dashboard.tsx` — Admin landing](#screen-18)
- [Screen 19: `app/(admin)/company-setup.tsx` — 6-step registration wizard (+ new Step 1.5 tier + Step 5.5 features + Step 5.6 approval policy)](#screen-19)
- [Screen 20: `app/(admin)/company-settings.tsx` — Departments / locations / holidays / policies / approval-policy / features](#screen-20)
- [Screen 21: `app/(admin)/employee-mgmt.tsx` — ⚠️ DUPLICATE with `(admin-tabs)/employees.tsx`](#screen-21)
- [Screen 22: `app/(admin)/data-import.tsx` — Bulk CSV import](#screen-22)
- [Screen 23: `app/(admin)/payscale-config.tsx` — Pay grades / salary structures / deductions](#screen-23)
- [Screen 24: `app/(admin)/onboarding-builder.tsx` — Onboarding template designer](#screen-24)

### E. Admin daily tools `(admin-tabs)`
- [Screen 25: `app/(admin-tabs)/_layout.tsx` — Admin tab bar](#screen-25)
- [Screen 26: `app/(admin-tabs)/index.tsx` — ⚠️ DUPLICATE with `(admin)/dashboard.tsx`](#screen-26)
- [Screen 27: `app/(admin-tabs)/employees.tsx` — ⚠️ DUPLICATE with `(admin)/employee-mgmt.tsx`](#screen-27)
- [Screen 28: `app/(admin-tabs)/analytics.tsx` — Admin analytics dashboard](#screen-28)
- [Screen 29: `app/(admin-tabs)/settings.tsx` — ⚠️ DUPLICATE with `(admin)/company-settings.tsx` + `(settings)/settings.tsx`](#screen-29)

### F. HR tools `(hr)`
- [Screen 30: `app/(hr)/_layout.tsx` — HR layout](#screen-30)
- [Screen 31: `app/(hr)/recruitment.tsx` — Candidate pipeline](#screen-31)
- [Screen 32: `app/(hr)/onboarding.tsx` — Active onboarding cases](#screen-32)
- [Screen 33: `app/(hr)/training.tsx` — Course catalog + assignments](#screen-33)
- [Screen 34: `app/(hr)/performance.tsx` — Review cycles](#screen-34)
- [Screen 35: `app/(hr)/reports.tsx` — HR reports + exports](#screen-35)
- [Screen 36: `app/(hr)/assets.tsx` — Company asset register](#screen-36)

### G. Advanced features `(advanced)`
- [Screen 37: `app/(advanced)/_layout.tsx` — Advanced layout](#screen-37)
- [Screen 38: `app/(advanced)/org-chart.tsx` — Company org chart](#screen-38)
- [Screen 39: `app/(advanced)/skills-marketplace.tsx` — Skills / mentors / gigs / learning](#screen-39)
- [Screen 40: `app/(advanced)/benefits.tsx` — Benefits enrollment](#screen-40)
- [Screen 41: `app/(advanced)/shifts.tsx` — Shift scheduling](#screen-41)
- [Screen 42: `app/(advanced)/expenses.tsx` — Expense claims + approvals](#screen-42)
- [Screen 43: `app/(advanced)/helpdesk.tsx` — Support tickets](#screen-43)
- [Screen 44: `app/(advanced)/advanced-analytics.tsx` — Engagement / diversity / heatmaps](#screen-44)
- [Screen 45: `app/(advanced)/surveys.tsx` — Pulse surveys + quick polls](#screen-45)
- [Screen 46: `app/(advanced)/travel.tsx` — Travel requests + booking](#screen-46)
- [Screen 47: `app/(advanced)/offboarding.tsx` — Offboarding pipeline + finalize](#screen-47)
- [Screen 48: `app/(advanced)/goals-okr.tsx` — Goals / OKRs / key results](#screen-48)

### H. Employee self-service `(employee)`
- [Screen 49: `app/(employee)/_layout.tsx` — Employee self-service layout](#screen-49)
- [Screen 50: `app/(employee)/time-off.tsx` — Own leave balances + history](#screen-50)
- [Screen 51: `app/(employee)/wellness.tsx` — Mood check-ins + challenges + resources](#screen-51)
- [Screen 52: `app/(employee)/documents.tsx` — Own documents + storage card](#screen-52)
- [Screen 53: `app/(employee)/self-service.tsx` — Payslips + attendance summary + quick actions](#screen-53)
- [Screen 54: `app/(employee)/recognition.tsx` — Peer recognition + leaderboard + rewards](#screen-54)

### I. Helper group `(helper)` — ⚠️ AMBIGUOUS
- [Screen 55: `app/(helper)/_layout.tsx` — Helper layout](#screen-55)
- [Screen 56: `app/(helper)/attendance.tsx` — Attendance details (deep view)](#screen-56)
- [Screen 57: `app/(helper)/payroll.tsx` — Payslip detail + breakdown](#screen-57)
- [Screen 58: `app/(helper)/team-detail.tsx` — Team detail (a team's members + projects)](#screen-58)

### J. Settings `(settings)`
- [Screen 59: `app/(settings)/_layout.tsx` — Settings layout](#screen-59)
- [Screen 60: `app/(settings)/settings.tsx` — Personal settings + sign out](#screen-60)
- [Screen 61: `app/(settings)/notifications.tsx` — In-app notifications list](#screen-61)
- [Screen 62: `app/(settings)/billing.tsx` — Plan & billing + usage + promo redemption (NEW)](#screen-62)

### K. Backend (not screens, but part of implementation)
- [Screen 63: API routes — `app/api/**/*+api.ts`](#screen-63)
- [Screen 64: Cloud Functions — `finalizeOffboarding`, `runPayroll`](#screen-64)
- [Screen 65: Appwrite Console config — SMTP, Messaging providers, buckets, tables, labels](#screen-65)

**Total: 65 entries** (some are layouts / backend, not visible screens; visible user-facing screens ≈ 56).

---

<!-- SCREEN ENTRIES START HERE -->

<a id="screen-1"></a>
## Screen 1 of 65: `app/index.tsx` — Welcome / landing

### 1. Identity
- **File**: `app/index.tsx` (exists)
- **Route**: `/` (root path, app entry)
- **Group**: root (no group — direct child of `app/`)
- **Layout**: rendered inside `app/_layout.tsx` (the root `Stack`)
- **Purpose**: First screen any user sees when the app launches. Branding + entry points to login / register / demo.

### 2. Who is this for?
- **Roles that can access**: anyone (pre-auth — no role required)
- **Tier gate**: none
- **Feature gate**: none
- **Department scope**: n/a

### 3. What data does it receive?
- **Query params**: none
- **Appwrite reads**: none (this is a static marketing-style screen)
- **Appwrite writes**: none
- **API route calls**: none
- **Cloud Function calls**: none

### 4. Buttons / actions

| # | Button label | Component | Action | Triggers | Navigates to | Role-gated? |
|---|---|---|---|---|---|---|
| 1 | "Sign In" (top-right) | `SignInButton` | `onPress` | — | `/(auth)/login` (push) | no |
| 2 | "Get Started" | `GetStartedButton` | `onPress` | — | `/(tabs)` (replace) | no |
| 3 | "Company Account" link | `CompanyAccountLink` | `onPress` | — | `/(auth)/login` (push) | no |
| 4 | Footer "Skip" | `FooterNav onSkip` | `onPress` | — | `/(tabs)` (replace) | no |
| 5 | Footer "Get Started" | `FooterNav onGetStarted` | `onPress` | — | `/(tabs)` (replace) | no |
| 6 | "Demo" link (bottom) | `DemoMenuLink` | `onPress` | — | `/demo` (push) | no |

### 5. Routing
- **Where users arrive from**: app launch (cold start) — Expo Router renders `app/index.tsx` first by default.
- **Where users go next**:
  - If they tap "Sign In" or "Company Account" → `/(auth)/login`
  - If they tap "Get Started" or "Skip" → `/(tabs)` (bypasses auth — DEMO BEHAVIOR, see Open Questions)
  - If they tap "Demo" → `/demo` (excluded from this plan per user instruction)
- **Back button behavior**: nothing (root of stack). On Android hardware back, app should exit.

### 6. Duplicates / overlaps
- None directly. However, this screen currently bypasses auth entirely (`GetStartedButton` and `FooterNav` both `router.replace('/(tabs)')`). In production this is wrong — see Open Questions.

### 7. Open questions (RESOLVED)

**Q1.1 (resolved)**: Remove demo buttons entirely. Welcome screen becomes pure marketing splash with only two CTAs: "Sign In" and "Register Company". Remove `GetStartedButton`, `CompanyAccountLink`, `FooterNav`, `DemoMenuLink`.

**Q1.2 (resolved)**: Yes — welcome screen calls `account.get()` on mount. If session exists → redirect to main screens. If not → stay on welcome (or redirect to `/(auth)/login`).

### 8. Implementation status
- [x] File exists
- [x] Decision: remove demo buttons (Q1.1)
- [x] Decision: session detection on mount (Q1.2)
- [ ] Demo-only buttons removed
- [ ] `account.get()` session check added
- [ ] If session: redirect to `/(tabs)` (employee/manager/hr) or `/(admin-tabs)` (owner/administrator)
- [ ] If no session: stay on welcome (user must tap "Sign In" or "Register Company")
- [ ] All CTAs route correctly
- [ ] Tested on iOS + Android

---

<a id="screen-2"></a>
## Screen 2 of 65: `app/_layout.tsx` — Root layout (provider stack)

### 1. Identity
- **File**: `app/_layout.tsx` (exists)
- **Route**: not a route — the root Expo Router layout
- **Group**: root
- **Layout**: this IS the root layout
- **Purpose**: Bootstraps fonts, splash screen, theme, safe area, gesture handler, role context, HeroUI native provider, and registers all route groups in a `Stack`.

### 2. Who is this for?
- **Roles that can access**: all (this is plumbing, not a screen)
- **Tier gate**: n/a
- **Feature gate**: n/a
- **Department scope**: n/a

### 3. What data does it receive?
- **Query params**: none
- **Appwrite reads**: none directly. (Note: `RoleProvider` inside this file may read the current user's role context — see Open Questions.)
- **Appwrite writes**: none
- **API route calls**: none
- **Cloud Function calls**: none

### 4. Buttons / actions
None — this is a layout. Its only "actions" are:
1. Wait for fonts to load (`useFonts`)
2. Wait for theme to load (`useTheme`)
3. Hide splash screen once both are ready
4. Render the `Stack` with all registered route groups

### 5. Routing
- **Stack.Screen registrations** (current): `index`, `demo`, `(auth)`, `(tabs)`, `(admin-tabs)`, `(helper)`, `(hr)`, `(employee)`, `(settings)`, `(advanced)`, `(admin)`
- **Missing registrations** (to be added when those routes exist):
  - `(auth)/reset-password` — actually doesn't need a separate group registration since it lives inside `(auth)/`
  - `(auth)/accept-invite` — same
  - `(settings)/billing` — same
- **Back button behavior**: handled by Expo Router per-platform.

### 6. Duplicates / overlaps
None.

### 7. Open questions (RESOLVED)

**Q2.1 (resolved)**: Verified by reading `components/common/RoleContext.tsx`. The current `RoleProvider` is the demo role-picker — it knows only `admin / hr / employee` (missing `owner` and `manager`), stores role in `useState`, has zero Appwrite integration, and `setUserRole()` is called manually. **Action: remove it entirely and replace with a production `SessionProvider`** (see new Screen 2b below).

**Q2.2 (resolved)**: Session detection happens on the welcome screen (`app/index.tsx`) via `account.get()`, NOT in the root layout. The root layout stays pure plumbing. Confirmed by user.

### 8. Implementation status
- [x] File exists
- [x] `RoleProvider` audited — confirmed demo-only, will be replaced
- [x] Decision: session detection happens in `app/index.tsx`, not here
- [ ] `RoleProvider` removed (replaced by `SessionProvider` — see Screen 2b)
- [ ] All future route groups registered once their files exist
- [ ] Splash screen behavior verified

---

<a id="screen-2b"></a>
## Screen 2b of 65: `components/common/SessionProvider.tsx` — Production session + role context (NEW, replaces `RoleProvider`)

### 1. Identity
- **File**: `components/common/SessionProvider.tsx` (does NOT exist — to be created)
- **Route**: not a route — a React context provider
- **Group**: root
- **Layout**: wrapped by `app/_layout.tsx` around the entire app
- **Purpose**: Single source of truth for the logged-in user's identity, role(s), active tenant, and tier/feature flags. Replaces the demo `RoleProvider`. Every screen reads from this via `useSession()` hook.

### 2. Who is this for?
- **Roles that can access**: all (plumbing)
- **Tier gate**: n/a
- **Feature gate**: n/a
- **Department scope**: n/a

### 3. What data does it receive?

**On mount / on app foreground** (via `useFocusEffect` or `AppState` listener):

```typescript
// Pseudocode
1. Call account.get() → returns { $id, email, name }
   - If 401 → clear session, redirect to /(auth)/login
   - If 200 → continue
2. Call teams.list() → returns all teams the user belongs to
   - If 0 teams → orphan account (shouldn't happen with our "no self-registration" rule,
     but could happen if previous employer didn't fully terminate) →
     redirect to "no company" error screen
   - If 1 team → set activeTenantId = teams[0].$id
   - If >1 teams → MULTI-TEAM IS NOT ALLOWED per our architecture (Q-architecture-1).
     This shouldn't happen because the invite-accept flow rejects users already in a team.
     If it does happen (legacy), show: "This account is associated with multiple companies.
     Contact support."
3. For activeTenantId, call teams.getMembership({ teamId: activeTenantId, userId })
   → returns { roles: [...] } (e.g. ['owner'], ['hr', 'manager'], ['employee'])
4. Query users table where $id = userId AND company_id = activeTenantId
   → returns the user's Keystone profile (level, reports_to, department_id, employment_status)
5. Query companies table where $id = activeTenantId
   → returns { plan_tier, employee_cap, storage_cap_bytes, ... }
6. Query company_preferences where company_id = activeTenantId
   → returns { enabled_features, enabled_levels, ... }
7. (Optional) Query company_approval_policies where company_id = activeTenantId
   → returns { leave_approvers, expense_approvers, ... }
```

**Context value exposed via `useSession()`**:

```typescript
interface SessionContextType {
  // Identity
  user: { $id, email, name } | null;
  loading: boolean;                  // true during the 6 steps above
  
  // Tenant
  activeTenantId: string | null;    // = companyId
  company: { name, plan_tier, ... } | null;
  
  // Role (per active tenant — roles are per-membership, not global)
  roles: string[];                   // e.g. ['employee', 'manager']
  isOwner: boolean;
  isAdministrator: boolean;
  isHR: boolean;
  isManager: boolean;
  isEmployee: boolean;                // everyone has this base role
  
  // User profile (Keystone users table)
  profile: { level, reports_to, department_id, employment_status, ... } | null;
  
  // Tier / features
  planTier: 'free' | 'starter' | 'pro' | 'enterprise';
  enabledFeatures: string[];         // from company_preferences
  enabledLevels: number[];           // from company_preferences
  
  // Approval policies (preloaded for fast UX)
  approvalPolicy: {
    leaveApprovers: string[];        // e.g. ['direct_manager', 'hr', 'owner']
    expenseApprovers: string[];
    expenseAutoApproveThresholdCents: number;
    documentVerifiers: string[];
    offboardingInitiators: string[];
    offboardingFinalizers: string[];
  } | null;
  
  // Department context (for manager role)
  myPrimaryDepartment: { $id, name, head_user_id } | null;
  managedDepartments: Array<{ $id, name }>;     // where dept_role = 'manager' or 'head'
  directReports: string[];                       // user IDs where reports_to = self
  
  // Actions
  refresh: () => Promise<void>;      // re-run steps 1-7 (called after role change, etc.)
  signOut: () => Promise<void>;      // account.deleteSession('current') + clear context
}
```

### 4. Buttons / actions
None — context only. Exposes `refresh()` and `signOut()` for downstream screens to call.

### 5. Routing
None. But: when `user` becomes null (sign out, or session expired), the provider should call `router.replace('/(auth)/login')` from inside an effect.

### 6. Duplicates / overlaps
**Replaces** `components/common/RoleContext.tsx` entirely. The old file will be deleted. All screens currently importing `useRole()` from `@/components/common/RoleContext` will be updated to import `useSession()` from `@/components/common/SessionProvider`.

### 7. Open questions

**Q-architecture-1 (resolved)**: Yes — accept-invite checks BOTH the Appwrite team memberships AND the Keystone `users` table for orphan rows. If either check finds an active (non-terminated) prior employment, reject with: "Your previous employer must complete your offboarding first."

This is the only anti-abuse mechanism we have (since we don't enforce unique company names per Q8.1).

### 8. Implementation status
- [ ] File created (`components/common/SessionProvider.tsx`)
- [ ] Old `components/common/RoleContext.tsx` deleted
- [ ] All `useRole()` imports migrated to `useSession()`
- [ ] 6-step session load implemented
- [ ] Multi-team rejection logic added (per Q-architecture-1)
- [ ] `refresh()` and `signOut()` actions work
- [ ] Auto-redirect to login on session expiry

---

<a id="screen-2c"></a>
## Screen 2c of 65: `lib/local-cache/` — Local SQLite READ cache (NEW)

### 1. Identity
- **File**: `lib/local-cache/` directory (does NOT exist — to be created)
  - `lib/local-cache/db.ts` — opens the SQLite database, exposes the connection
  - `lib/local-cache/schema.ts` — table definitions for the local cache
  - `lib/local-cache/hooks.ts` — React hook `useCachedQuery` (read-through cache)
  - `lib/local-cache/pagination.ts` — cursor-based pagination helpers
- **Route**: not a route — internal library
- **Group**: root
- **Layout**: initialized at app startup by `app/_layout.tsx`
- **Purpose**: A local SQLite database on the device that caches the **result of every Appwrite read** the user performs. Used for:
  1. **Reducing Appwrite Cloud DB reads** (metered at 1.75M/month on Pro plan — critical for launch with promo users).
  2. **Fast UX** — reads from local SQLite are <10ms vs 100–500ms for network round-trips.
  3. **Offline read fallback** — if the backend is unreachable, the app can still display cached data (read-only).

> **CRITICAL DESIGN CONSTRAINT (per user direction)**:
> - The cache is a **read cache only**. Writes ALWAYS hit Appwrite directly — they are NEVER silently queued or offset to local SQLite first.
> - If the user submits a write while offline, the UI shows an immediate error: "You're offline. Please reconnect and try again." The user retries themselves; we don't auto-queue.
> - The cache is populated **lazily, per screen** — NOT bulk-synced on app open. When the user opens the Announcements screen, the `announcements` table gets fetched and cached. When they open Payroll, the `payslips` table gets fetched and cached. A user who never opens Recruitment will never cache `candidates`.
> - On sign out, the entire SQLite database file is deleted (no user data left on device).

### 2. Who is this for?
- **Roles that can access**: all (plumbing)
- **Tier gate**: n/a
- **Feature gate**: n/a
- **Department scope**: only caches data the user has RLS read access to

### 3. What gets cached?

**Tables eligible for caching** (every TablesDB table the user can read via RLS is eligible). Population is lazy — only fetched when the user opens a screen that needs that table.

**Cache key per row**: `<table_name>:<row_id>` (e.g. `users:abc123`).

**Cache key per query**: hash of the query parameters (e.g. `leave_requests:user_id=alice:status=pending`). Stored in a separate `local_query_cache` meta table so we know "this query returned these row IDs at this timestamp".

**NEVER cached locally**:
- `users_sensitive` (salary, emergency contact, SSN-like fields) — always fetched fresh, never persisted to disk.
- Appwrite Auth `account` data (passwords, identities) — not in our DB to begin with.
- Appwrite Team memberships — fetched fresh via `teams.list()` / `teams.getMembership()` (not TablesDB).
- File contents in Storage (only file metadata is cached; the actual file bytes are downloaded on demand).

### 4. Architecture — read-through cache with cursor pagination

```typescript
// lib/local-cache/db.ts
import * as SQLite from 'expo-sqlite';

const DB_NAME = 'keystone_cache.db';

let dbInstance: SQLite.SQLiteDatabase | null = null;

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbInstance) {
    dbInstance = await SQLite.openDatabaseAsync(DB_NAME);
    await dbInstance.execAsync(SCHEMA_SQL);
  }
  return dbInstance;
}

// lib/local-cache/schema.ts
// Schema strategy: a single generic table that stores JSON-serialized rows.
// We don't mirror each Appwrite table's columns — we just store (table_name, $id, data_json, cached_at).
// This keeps the schema simple and lets us cache ANY table without schema migrations.
//
// We also store query results separately so we can answer "did this exact query hit the cache recently?"

export const SCHEMA_SQL = `
  -- Row cache: stores individual rows from any Appwrite table, as JSON.
  CREATE TABLE IF NOT EXISTS cached_rows (
    table_name TEXT NOT NULL,
    row_id TEXT NOT NULL,
    data TEXT NOT NULL,           -- JSON serialized row
    cached_at INTEGER NOT NULL,    -- epoch ms when fetched
    PRIMARY KEY (table_name, row_id)
  );
  CREATE INDEX IF NOT EXISTS idx_cached_rows_table ON cached_rows(table_name);

  -- Query cache: stores the result of a specific query (which rows + which order).
  CREATE TABLE IF NOT EXISTS cached_queries (
    cache_key TEXT PRIMARY KEY,    -- hash of (table_name + queries array)
    table_name TEXT NOT NULL,
    query_json TEXT NOT NULL,      -- the Query.* params, serialized
    row_ids TEXT NOT NULL,         -- JSON array of row IDs in order
    total_count INTEGER,           -- total rows matching (if Appwrite returned it)
    cached_at INTEGER NOT NULL
  );

  -- Meta: per-table last-sync timestamp (for "should I refresh?" checks).
  CREATE TABLE IF NOT EXISTS cache_meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`;

// lib/local-cache/hooks.ts
import { useState, useEffect } from 'react';
import { getDb } from './db';
import { hashQuery } from './pagination';

// Hook: useCachedQuery
// Behavior:
//   1. Check local SQLite for a cached result of this exact query.
//   2. If cached AND (now - cached_at) < ttlMs: return cached rows INSTANTLY. Don't hit Appwrite.
//   3. If cached but stale: return cached rows INSTANTLY (so UI shows something),
//      then fetch fresh data from Appwrite in the background. On success, update cache + re-render.
//   4. If not cached: show loading state, fetch from Appwrite, cache result, return.
//
// Uses cursor pagination by default. Pass `cursor` (the last row ID) to load the next page.
// Each page is cached separately under a different cache_key (so back/forward navigation is instant).

export function useCachedQuery<T>(
  table: string,
  queries: any[],           // Appwrite Query.* params (e.g. [Query.equal('user_id', userId), Query.limit(25)])
  options: {
    ttlMs?: number;         // default 60_000 (1 min)
    cursor?: string;        // for cursor-based pagination — pass the last row ID from previous page
    limit?: number;         // default 25
  } = {}
): {
  data: T[];
  isLoading: boolean;
  isStale: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
  loadMore: () => Promise<void>;     // fetches next page using cursor
  hasMore: boolean;
} {
  const ttlMs = options.ttlMs ?? 60_000;
  const limit = options.limit ?? 25;
  const cursor = options.cursor;

  const cacheKey = hashQuery(table, queries, cursor, limit);
  const [data, setData] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isStale, setIsStale] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [nextCursor, setNextCursor] = useState<string | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const db = await getDb();

      // Step 1: check cache for this query
      const cached = await db.getFirstAsync<{
        row_ids: string;
        cached_at: number;
      }>(
        'SELECT row_ids, cached_at FROM cached_queries WHERE cache_key = ?',
        [cacheKey]
      );

      let cachedRows: T[] = [];
      if (cached) {
        const rowIds = JSON.parse(cached.row_ids) as string[];
        if (rowIds.length > 0) {
          const placeholders = rowIds.map(() => '?').join(',');
          const rows = await db.getAllAsync<{ data: string }>(
            `SELECT data FROM cached_rows WHERE table_name = ? AND row_id IN (${placeholders})`,
            [table, ...rowIds]
          );
          cachedRows = rows.map(r => JSON.parse(r.data) as T);
        }
        if (!cancelled) {
          setData(cachedRows);
          setIsLoading(false);
          setIsStale(Date.now() - cached.cached_at > ttlMs);
        }
      } else {
        if (!cancelled) {
          setIsLoading(true);
        }
      }

      // Step 2: decide whether to fetch from Appwrite
      const shouldFetch =
        !cached || Date.now() - cached.cached_at > ttlMs;

      if (!shouldFetch) return;

      try {
        // Build Appwrite query with cursor pagination
        const appwriteQueries = [
          ...queries,
          Query.limit(limit),
          ...(cursor ? [Query.cursorAfter(cursor)] : []),
        ];

        const response = await tablesDB.listRows({
          databaseId,
          tableId: table,
          queries: appwriteQueries,
        });

        if (cancelled) return;

        const freshRows = response.rows as T[];
        const freshRowIds = freshRows.map((r: any) => r.$id);

        // Step 3: write rows to cache
        for (const row of freshRows) {
          await db.runAsync(
            `INSERT OR REPLACE INTO cached_rows (table_name, row_id, data, cached_at) VALUES (?, ?, ?, ?)`,
            [table, (row as any).$id, JSON.stringify(row), Date.now()]
          );
        }

        // Step 4: write query result to cache
        await db.runAsync(
          `INSERT OR REPLACE INTO cached_queries (cache_key, table_name, query_json, row_ids, total_count, cached_at) VALUES (?, ?, ?, ?, ?, ?)`,
          [cacheKey, table, JSON.stringify(queries), JSON.stringify(freshRowIds), response.total, Date.now()]
        );

        // Step 5: update React state
        setData(freshRows);
        setIsStale(false);
        setError(null);
        setHasMore(freshRows.length === limit);
        setNextCursor(freshRows.length > 0 ? (freshRows[freshRows.length - 1] as any).$id : undefined);
      } catch (err: any) {
        if (!cancelled) {
          setError(err);
          setIsLoading(false);
          // If we had cached data, keep showing it (don't clear).
          // If no cached data, the UI shows the error.
        }
      }
    }

    load();
    return () => { cancelled = true; };
  }, [cacheKey, ttlMs, limit, cursor]);

  const refetch = async () => {
    // Force a fresh fetch (bypass TTL check) by temporarily invalidating the cache entry.
    const db = await getDb();
    await db.runAsync('DELETE FROM cached_queries WHERE cache_key = ?', [cacheKey]);
    // The useEffect will re-run because cacheKey is the same... actually it won't.
    // So we trigger a manual fetch here:
    // (Implementation detail — see actual code)
  };

  const loadMore = async () => {
    if (!hasMore || !nextCursor) return;
    // Call this hook again with cursor: nextCursor to fetch the next page.
    // (The hook consumer calls `loadMore()` which sets cursor state and re-renders.)
  };

  return { data, isLoading, isStale, error, refetch, loadMore, hasMore };
}

// lib/local-cache/pagination.ts
import crypto from 'crypto';

export function hashQuery(
  table: string,
  queries: any[],
  cursor: string | undefined,
  limit: number
): string {
  // Stable hash so identical queries hit the same cache key
  const input = JSON.stringify({ table, queries, cursor, limit });
  return crypto.createHash('sha256').update(input).digest('hex').slice(0, 32);
}
```

### 5. Read/write pattern

**Read** (every screen):
```typescript
// Example: employee opens the calendar screen, fetches their own leave requests
const { data: myRequests, isLoading, isStale, loadMore, hasMore } = useCachedQuery(
  'leave_requests',
  [
    Query.equal('user_id', session.user.$id),
    Query.orderDesc('created_at'),
  ],
  { ttlMs: 30_000, limit: 25 }  // 30 sec TTL, 25 per page
);

// First open: SQLite cache empty → fetch from Appwrite (network) → cache → display.
// Second open within 30 sec: SQLite cache fresh → display INSTANTLY (no Appwrite hit).
// Third open after 30 sec: SQLite cache stale → display cached data INSTANTLY,
//                          fetch fresh in background → re-render with fresh data.
//
// User scrolls to bottom → loadMore() → fetches next page using cursor (last row ID).
//                          That page is cached separately → next scroll hits cache.
```

**Write** (every mutation):
```typescript
// Writes ALWAYS hit Appwrite directly. No local-first write queue.
// On successful write, we INVALIDATE the relevant cache entries so the next read fetches fresh data.

// Example: employee submits a leave request
try {
  await tablesDB.createRow({
    databaseId, tableId: 'leave_requests',
    rowId: ID.unique(),
    data: { ... },
    permissions: [ ... ],
  });

  // Invalidate cache for queries that would include this new row
  await invalidateCacheForTable('leave_requests');
  // (Implementation: delete all cached_queries rows where table_name = 'leave_requests'.
  //  Don't delete cached_rows — they're still valid for other queries.
  //  The next read of any leave_requests query will fetch fresh + re-populate cache.)

  // UI shows success toast
} catch (err) {
  // Show error toast. Don't queue. User retries.
  if (err.code === 'NETWORK_ERROR') {
    showToast('You are offline. Please reconnect and try again.');
  } else {
    showToast(`Failed to submit: ${err.message}`);
  }
}

// Helper:
async function invalidateCacheForTable(tableName: string) {
  const db = await getDb();
  await db.runAsync('DELETE FROM cached_queries WHERE table_name = ?', [tableName]);
  // Optional: also delete cached_rows for this table that are now stale.
  // For now, we leave cached_rows — they're still valid for any cached_queries that reference them.
  // If a row was updated on the server, the next fetch will overwrite the cached_row via INSERT OR REPLACE.
}
```

### 6. Cursor pagination (verified from Appwrite 2.0 docs)

Appwrite 2.0 supports two pagination strategies:
- **Offset pagination**: `Query.limit(n)` + `Query.offset(n)`. Simple but slow for large datasets (database scans from the beginning).
- **Cursor pagination**: `Query.limit(n)` + `Query.cursorAfter(lastRowId)`. Fast and consistent regardless of depth. Tradeoff: can't jump to arbitrary pages — must navigate sequentially.

**Source**: <https://appwrite.io/blog/post/appwrite-query-api> (Mar 24, 2026)

> "Cursor pagination is significantly more efficient for large datasets because the database uses the cursor row as an anchor rather than scanning from the beginning. Performance stays consistent regardless of how deep into the dataset you are."
>
> "Prefer cursor pagination for any list that could grow beyond a few hundred rows."

**Keystone's pagination strategy**:

| Screen / list | Strategy | Why |
|---|---|---|
| Employee directory (`users` table) | Cursor | Could be 500+ employees |
| Leave requests (my own) | Cursor | Could be 100+ over years |
| Calendar events (company-wide) | Cursor + date range | Could be 1000+ over years |
| Notifications | Cursor | Could be 1000+ over months |
| Audit logs | Cursor | Could be 10000+ over years |
| Pending approvals | Offset (small list) | Usually <50 items |
| Announcements | Cursor | Could be 100+ over months |
| Payslips (own) | Cursor | Could be 100+ over years |
| Expenses (own) | Cursor | Could be 100+ over years |
| Recruitment candidates | Cursor | Could be 100+ per opening |
| Onboarding cases | Offset (small list) | Usually <20 active cases |
| Helpdesk tickets | Cursor | Could be 100+ |
| Goals / OKRs | Cursor | Could be 50+ per quarter |
| Documents | Cursor | Could be 50+ per employee |

Default: **cursor pagination everywhere**, except for very small lists (<50 items) where offset is fine.

### 7. Offline behavior

When the device is offline:
- **Reads**: return local cache (may be stale). UI shows "Offline — last synced X minutes ago" banner if `isStale` is true for >5 minutes.
- **Writes**: ALWAYS fail with an error toast: "You're offline. Please reconnect and try again." The user retries when they reconnect. **No silent queuing.**
- **Push notifications**: still received (the OS handles them independent of our app's network state).

This is the user's explicit decision — they don't want writes to silently offset to local DB and sync later. Better UX is: "tell the user it failed, they retry" than "pretend it worked and surprise them later".

### 8. Cache eviction

- **On sign out**: `db.deleteAsync()` — drops the entire `keystone_cache.db` file. No user data left on device.
- **On storage pressure** (rare, device-level): SQLite handles it; we don't need to proactively evict. The cache size is bounded by what the user has actually viewed (lazy population).
- **TTL expiry**: stale cache entries stay in SQLite until they're next read (then they're overwritten via `INSERT OR REPLACE`). We don't proactively delete expired entries — they're cheap to keep around.
- **Optional periodic cleanup**: a weekly background task could delete cached_queries rows older than 30 days (their corresponding cached_rows might also be orphaned). Low priority.

### 9. Open questions (RESOLVED per user direction)

**Q-cache-1 (resolved)**: Read cache only. Writes always hit Appwrite directly. If offline, the write fails and the user retries. No silent queue, no conflict resolution needed.

**Q-cache-2 (resolved)**: Cache every table the user reads, populated lazily per screen. No bulk sync on app open.

**Q-cache-3 (resolved)**: Clear entire SQLite DB on sign out.

**Q-cache-4 (resolved)**: This is critical for staying under Appwrite Cloud's 1.75M reads/month Pro quota during the promotional free period with many users.

**Q-cache-5 (resolved)**: Cursor pagination by default. Offset only for small lists (<50 items).

### 10. Implementation status
- [ ] `expo-sqlite` installed (`bun add expo-sqlite`)
- [ ] `lib/local-cache/db.ts` created (DB connection + schema init)
- [ ] `lib/local-cache/schema.ts` created (generic `cached_rows` + `cached_queries` + `cache_meta` tables)
- [ ] `lib/local-cache/hooks.ts` created (`useCachedQuery` with TTL + cursor pagination)
- [ ] `lib/local-cache/pagination.ts` created (`hashQuery` helper)
- [ ] `lib/local-cache/invalidate.ts` created (`invalidateCacheForTable` helper called after every write)
- [ ] App startup initializes the cache in `app/_layout.tsx`
- [ ] Sign out calls `db.deleteAsync()` to drop the entire DB file
- [ ] Offline banner UI ("Offline — last synced X minutes ago")
- [ ] Write error toast ("You're offline. Please reconnect and try again.")
- [ ] First screen (dashboard) uses `useCachedQuery` for reads
- [ ] Cursor pagination tested (load more / infinite scroll)
- [ ] Cache invalidation tested (write → next read fetches fresh data)
- [ ] Cache size monitored (estimate 5–50 MB per device)

---

<a id="screen-3"></a>
## Screen 3 of 65: `app/+middleware.ts` — JWT verification + role injection (NEW)

### 1. Identity
- **File**: `app/+middleware.ts` (does NOT exist — to be created)
- **Route**: not a route — Expo Router middleware that runs on every server-side request
- **Group**: root
- **Layout**: n/a (middleware runs before layout)
- **Purpose**: Verify the Appwrite session JWT on every server-side request and inject `x-user-id` / `x-user-email` headers that downstream `+api.ts` handlers read. Skip public routes.

> **Appwrite 2.0 note**: in 2.0, Appwrite's own OAuth2 server now handles some of this natively for OAuth flows. But for our Expo Router API routes (the 5 we'll have), we still need this middleware because Appwrite's session JWT lives on the Appwrite domain, not on our Worker's domain.

### 2. Who is this for?
- **Roles that can access**: n/a (plumbing)
- **Tier gate**: n/a
- **Feature gate**: n/a
- **Department scope**: n/a

### 3. What data does it receive?
- **Inputs**: every `Request` that hits any `+api.ts` route
- **Reads from Appwrite**: none (just verifies the JWT signature against `APPWRITE_JWT_SECRET`, no DB call)
- **Writes**: injects headers via `setResponseHeaders()` from `expo-server`

### 4. Buttons / actions
None. Logic-only:

```typescript
// Pseudocode
1. Parse pathname from request.url
2. If pathname starts with a public prefix (/api/auth/register-company, /api/auth/accept-invite,
   /_expo, /assets, /favicon.ico) → return undefined (let request pass through unchanged)
3. Read `Authorization: Bearer <jwt>` header
4. If no Authorization header → return 401 JSON response
5. Verify JWT signature via jose.jwtVerify(jwt, APPWRITE_JWT_SECRET)
6. On success → setResponseHeaders(h => h.set('x-user-id', payload.sub).set('x-user-email', payload.email))
7. On failure → return 401 JSON response
8. Export matcher = ['/api/*'] so middleware only runs on API routes
```

### 5. Routing
- Doesn't navigate. Either passes the request through (returns `undefined`) or short-circuits with a 401.

### 6. Duplicates / overlaps
None.

### 7. Open questions (RESOLVED)

**Q3.1 (resolved)**: Yes — use middleware AND plan API routes. The middleware handles JWT verification centrally; the API routes section (Screen 63) will document each route's specific logic.

**Q3.2 (resolved)**: Auth SDK calls (login, register account) stay client-side. Only `company-register` (the full wizard with tier setting + owner designation + label sync) moves to a server-side API route. The middleware's public route allowlist is small: `/api/auth/register-company`, `/api/auth/accept-invite`, `/_expo`, `/assets`, `/favicon.ico`.

### 8. Implementation status
- [ ] File created
- [ ] Public route allowlist finalized: `/api/auth/register-company`, `/api/auth/accept-invite`, `/_expo`, `/assets`, `/favicon.ico`
- [ ] JWT verification via `jose` works
- [ ] Headers injected correctly (`x-user-id`, `x-user-email`)
- [ ] Tested with a real Appwrite session

---


<a id="screen-4"></a>
## Screen 4 of 65: `app/(auth)/_layout.tsx` — Auth layout

### 1. Identity
- **File**: `app/(auth)/_layout.tsx` (exists — 11 lines)
- **Route**: not a route — the layout that wraps all `(auth)` group screens
- **Group**: `(auth)`
- **Layout**: a bare `Stack` with `headerShown: false`
- **Purpose**: Container for the auth flow (login, forgot-password, reset-password, company-register, accept-invite). No tab bar, no header. Screens render full-bleed.

### 2. Who is this for?
- **Roles that can access**: anyone (pre-auth — these screens are reachable without a session)
- **Tier gate**: n/a (pre-tenant)
- **Feature gate**: n/a
- **Department scope**: n/a

### 3. What data does it receive?
- **Query params**: n/a (layout doesn't read them — child screens do, e.g. `accept-invite` reads `teamId` + `membershipId` + `secret` from query)
- **Appwrite reads**: none
- **Appwrite writes**: none
- **API route calls**: none
- **Cloud Function calls**: none

### 4. Buttons / actions
None — just renders a `Stack` with `headerShown: false` screen options.

### 5. Routing
- **Child screens** (in order of navigation likelihood):
  - `login.tsx` — primary entry
  - `forgot-password.tsx` — secondary
  - `reset-password.tsx` (new) — reached from email link
  - `company-register.tsx` — reached from login's "Register Company" CTA
  - `accept-invite.tsx` (new) — reached from invite email deep link
- **Back button behavior**: standard Expo Router stack — back goes to previous screen in this group.

### 6. Duplicates / overlaps
None. The auth group is distinct from all other groups.

### 7. Open questions

**Q4.1 (resolved)**: Yes — auth layout always redirects away if user is already logged in. `useEffect` calls `account.get()` on mount; if 200 → `router.replace('/(tabs)')` (or `/(admin-tabs)` for owner/administrator).

### 8. Implementation status
- [x] File exists (basic)
- [ ] Session-check redirect added (pending Q4.1)
- [ ] All 5 child routes registered (login, forgot-password, reset-password, company-register, accept-invite)

---

<a id="screen-5"></a>
## Screen 5 of 65: `app/(auth)/login.tsx` — Email + password login

### 1. Identity
- **File**: `app/(auth)/login.tsx` (exists — 157 lines)
- **Route**: `/(auth)/login`
- **Group**: `(auth)`
- **Layout**: `(auth)/_layout.tsx`
- **Purpose**: Returning user enters email + password to authenticate. Also entry point for OAuth (Google/Microsoft), forgot password, company registration, and invite acceptance (for new employees).

### 2. Who is this for?
- **Roles that can access**: anyone (pre-auth)
- **Tier gate**: n/a
- **Feature gate**: n/a
- **Department scope**: n/a

### 3. What data does it receive?

**State** (local `useState`):
- `email: string`
- `password: string`
- `showPassword: boolean`
- `rememberMe: boolean` — **NOTE**: see Q5.1, this is misleading
- `emailFocused`, `passwordFocused: boolean`

**Query params**: none

**Appwrite reads**: none (login is a write operation)

**Appwrite writes** (client SDK):
```typescript
import { Client, Account } from 'appwrite';
const client = new Client().setEndpoint(EXPO_PUBLIC_APPWRITE_ENDPOINT).setProject(EXPO_PUBLIC_APPWRITE_PROJECT_ID);
const account = new Account(client);

// Primary login (Sign In button):
await account.createEmailPasswordSession(email, password);
// → Appwrite returns a session JWT. Appwrite SDK stores it internally (AsyncStorage on RN).
// → If 401: invalid credentials. If 200: success.

// OAuth login (Google/Microsoft buttons):
await account.createOAuth2Session(provider, redirectUrl);
// → Opens browser/system auth flow, returns to app with session.
```

**API route calls**: none — per Q3.2 resolution, login is purely client SDK.

**Cloud Function calls**: none.

### 4. Buttons / actions

| # | Button label | Component | Action | Triggers | Navigates to | Role-gated? |
|---|---|---|---|---|---|---|
| 1 | "Sign In" (primary) | `Pressable` | `onPress` | `account.createEmailPasswordSession(email, password)` then `loadSession()` then route to main screens | `/(tabs)` (employee/manager/hr) OR `/(admin-tabs)` (owner/administrator) | no |
| 2 | "Forgot password?" | `RememberForgotRow onForgotPassword` | `onPress` | — | `/(auth)/forgot-password` (push) | no |
| 3 | "Remember me" checkbox | `RememberForgotRow onToggleRemember` | `onPress` | sets local `rememberMe` state | — | no |
| 4 | Google button | `GoogleButton` | `onPress` | `account.createOAuth2Session('google', redirectUrl)` then loadSession then route | `/(tabs)` OR `/(admin-tabs)` | no |
| 5 | Microsoft button | `MicrosoftButton` | `onPress` | `account.createOAuth2Session('microsoft', redirectUrl)` then loadSession then route | `/(tabs)` OR `/(admin-tabs)` | no |
| 6 | "Register Company" | `RegisterCompanyCta onRegisterCompany` | `onPress` | — | `/(auth)/company-register` (push) | no |
| 7 | "Are you an employee? Join your team" | `Pressable` | `onPress` | — | `/(auth)/employee-register` (push) — **NOTE**: this currently goes to the wrong screen, see Q5.2 |

### 5. Routing
- **Where users arrive from**:
  - Welcome screen `SignInButton` (`app/index.tsx`)
  - Welcome screen `CompanyAccountLink`
  - Direct deep link `keystone.amplytic.dev/login`
- **Where users go next** (post-login):
  - `account.createEmailPasswordSession()` succeeds → call `loadSession()` (from `SessionProvider`) → check user's roles → if `owner` or `administrator` → `router.replace('/(admin-tabs)')` else `router.replace('/(tabs)')`
  - On 401 (invalid credentials) → show inline error under password field, stay on screen
  - On 403 (account exists but no team membership — orphan account) → show "Account not associated with any company" error, link to contact support
- **Back button behavior**: back goes to welcome screen (if pushed from there) or exits the auth flow.

### 6. Duplicates / overlaps
None directly. But the bottom "Are you an employee? Join your team" link currently goes to `/(auth)/employee-register` — which is a duplicate problem (see Screen 10).

### 7. Open questions

**Q5.1 (resolved)**: Yes — remove "Remember me" checkbox entirely. Appwrite session TTL handles persistence.

**Q5.2 (resolved)**: Keep the "Join your team" link, but it routes to `/(auth)/accept-invite` (NOT to `/(auth)/employee-register`). The link serves as a manual entry point for users who tap "Accept Invite" in their email on a different device, or who closed the email link without completing acceptance. The accept-invite screen reads `teamId` + `membershipId` + `secret` from query params — if absent (user tapped the link manually), it shows a form to paste the invite URL or enter the secret code.

**Q5.3 (resolved)**: Yes — post-login routing:
- `owner` or `administrator` → `/(admin-tabs)`
- `hr` / `manager` / `employee` → `/(tabs)`

Determined by reading `teams.getMembership()` for the user's only team and checking the `roles[]` array.

### 8. Implementation status
- [x] File exists (current)
- [ ] Demo `router.replace("/(tabs)")` calls replaced with real `account.createEmailPasswordSession()` (pending Q5.1)
- [ ] "Remember me" checkbox removed (pending Q5.1)
- [ ] "Are you an employee?" link removed (pending Q5.2)
- [ ] Role-based routing after login (pending Q5.3)
- [ ] Error states for 401 / 403 / network failure
- [ ] OAuth flow (Google/Microsoft) actually wired up
- [ ] `loadSession()` called after successful login

---

<a id="screen-6"></a>
## Screen 6 of 65: `app/(auth)/forgot-password.tsx` — Trigger password reset email

### 1. Identity
- **File**: `app/(auth)/forgot-password.tsx` (exists — 236 lines)
- **Route**: `/(auth)/forgot-password`
- **Group**: `(auth)`
- **Layout**: `(auth)/_layout.tsx`
- **Purpose**: User enters their work email. Appwrite sends a password reset email with a secret link. The link deep-links back into the app at `/(auth)/reset-password`.

### 2. Who is this for?
- **Roles that can access**: anyone (pre-auth)
- **Tier gate**: n/a
- **Feature gate**: n/a
- **Department scope**: n/a

### 3. What data does it receive?

**State** (local):
- `email: string`
- `emailFocused: boolean`
- `sent: boolean` (UI flips to "check your email" state after submit)

**Query params**: none

**Appwrite reads**: none

**Appwrite writes** (client SDK):
```typescript
// On "Send Reset Code" tap:
await account.createRecovery(email, 'https://keystone.amplytic.dev/(auth)/reset-password');
// → Appwrite sends an email containing a link with `userId` and `secret` query params.
// → Always returns 200 (Appwrite doesn't leak which emails are registered — security by design).
```

**API route calls**: none — purely client SDK.

**Cloud Function calls**: none.

### 4. Buttons / actions

| # | Button label | Component | Action | Triggers | Navigates to | Role-gated? |
|---|---|---|---|---|---|---|
| 1 | Back | `BackButton` | `onPress` | — | previous screen (pop) | no |
| 2 | "Send Reset Code" | `Pressable` | `onPress` | `account.createRecovery(email, redirectUrl)` | stays on screen, flips `sent` state | no |
| 3 | "Back to Login" (after sent) | `Pressable` | `onPress` | — | `/(auth)/login` (pop) | no |

### 5. Routing
- **Where users arrive from**: login screen's "Forgot password?" link.
- **Where users go next**:
  - User taps "Send Reset Code" → success state appears on same screen.
  - User taps "Back to Login" → returns to `/(auth)/login`.
  - User opens email, taps reset link → app opens at `/(auth)/reset-password?userId=...&secret=...`.
- **Back button behavior**: returns to login.

### 6. Duplicates / overlaps
None.

### 7. Open questions

**Q6.1 (resolved)**: Yes — rename "Send Reset Code" → "Send Reset Link" (Appwrite sends a link, not a code).

**Q6.2 (resolved)**: Yes — confirmed.
- Scheme: `keystone` (so `keystone://(auth)/reset-password?...` works)
- Universal link / app link domain: `keystone.amplytic.dev` (so `https://keystone.amplytic.dev/(auth)/reset-password?...` works on iOS universal links + Android app links)
- Will be implemented in `app.json` via `scheme`, `ios.associatedDomains`, `android.intentFilters`.
- The same domain will also host the Expo web build (for the universal link fallback page).

### 8. Implementation status
- [x] File exists (current)
- [ ] "Send Reset Code" → rename to "Send Reset Link" (pending Q6.1)
- [ ] Replace demo `setSent(true)` with real `account.createRecovery()` call
- [ ] Configure deep link scheme + universal link domain in `app.json` (pending Q6.2)
- [ ] Set reset-password redirect URL in Appwrite Console
- [ ] Test email actually arrives (via Appwrite SMTP / Gmail config)

---

<a id="screen-7"></a>
## Screen 7 of 65: `app/(auth)/reset-password.tsx` — Complete password reset (NEW)

### 1. Identity
- **File**: `app/(auth)/reset-password.tsx` (does NOT exist — to be created)
- **Route**: `/(auth)/reset-password`
- **Group**: `(auth)`
- **Layout**: `(auth)/_layout.tsx`
- **Purpose**: Reached via the link in the password reset email. Reads `userId` and `secret` from query params, lets the user enter a new password, then calls `account.updateRecovery()` to finalize the reset.

### 2. Who is this for?
- **Roles that can access**: anyone with a valid `userId` + `secret` (pre-auth, but link is secret-gated)
- **Tier gate**: n/a
- **Feature gate**: n/a
- **Department scope**: n/a

### 3. What data does it receive?

**Query params** (from the email link):
- `userId: string` — the Appwrite user ID whose password is being reset
- `secret: string` — one-time secret from the email link, valid for 1 hour (Appwrite default)

**State** (local):
- `newPassword: string`
- `confirmPassword: string`
- `showPassword: boolean`
- `submitting: boolean`
- `error: string | null`
- `success: boolean`

**Appwrite reads**: none

**Appwrite writes** (client SDK):
```typescript
// On "Reset Password" tap:
await account.updateRecovery(userId, secret, newPassword, confirmPassword);
// → Appwrite verifies the secret, updates the password, invalidates the secret.
// → If 400: secret invalid or expired — show "Link expired, request a new one"
// → If 200: success — show "Password reset" then redirect to login
```

**API route calls**: none.

**Cloud Function calls**: none.

### 4. Buttons / actions

| # | Button label | Component | Action | Triggers | Navigates to | Role-gated? |
|---|---|---|---|---|---|---|
| 1 | Back | `BackButton` | `onPress` | — | exits to `/(auth)/login` (pop) | no |
| 2 | "Reset Password" | `Pressable` | `onPress` | `account.updateRecovery(userId, secret, newPassword, confirmPassword)` | on success: `/(auth)/login` (replace) | no |
| 3 | "Request new link" (if expired) | `Pressable` | `onPress` | — | `/(auth)/forgot-password` (replace) | no |
| 4 | Show/hide password toggle | eye icon in password field | `onPress` | toggles `showPassword` | — | no |

### 5. Routing
- **Where users arrive from**: password reset email link (deep link). User taps link in email → app opens → Expo Router resolves `/(auth)/reset-password?userId=...&secret=...`.
- **Where users go next**:
  - On success: redirect to `/(auth)/login` (replace, so back button doesn't return to reset-password) with a toast "Password reset successfully. Please log in."
  - On expired secret: stay on screen, show "Link expired" state with "Request new link" button.
- **Back button behavior**: returns to login.

### 6. Duplicates / overlaps
None.

### 7. Open questions

**Q7.1 (resolved)**: Yes — strict password validation. Min 8 chars + uppercase + lowercase + number + special char. Enforced both client-side (in `reset-password.tsx` and `company-register.tsx` password fields) and server-side (in the API route where applicable). Appwrite's auth also has its own password policy configurable in Console, but we'll be stricter on the client to give immediate feedback.

**Q7.2 (resolved)**: Yes — auto-login after password reset. Call `account.createEmailPasswordSession(email, newPassword)` after `account.updateRecovery()` succeeds. Then route based on role (same as Screen 5).

### 8. Implementation status
- [ ] File created
- [ ] Reads `userId` + `secret` from query params
- [ ] Calls `account.updateRecovery()` on submit
- [ ] Auto-login after successful reset (pending Q7.2)
- [ ] Password validation rule implemented (pending Q7.1)
- [ ] Error state for expired / invalid secret
- [ ] Tested with a real reset email flow

---

<a id="screen-8"></a>
## Screen 8 of 65: `app/(auth)/company-register.tsx` — Company registration wizard (with tier picker + owner designation)

### 1. Identity
- **File**: `app/(auth)/company-register.tsx` (exists — but is currently a placeholder; full wizard lives in `/(admin)/company-setup.tsx` per Screen 19). This screen needs to be either:
- **(a) A simple email/password form that creates the Appwrite account, then redirects to `/(admin)/company-setup` (the existing 6-step wizard)** — current pattern.
- **(b) The full registration entry point including Step 1 (company basics) + Step 1.5 (tier picker) + Step 2 (admin/owner) + then redirect to `/(admin)/company-setup` for steps 3-6**.

I'll write this assuming **(b)** — the registration flow starts here, then continues in `company-setup`. Confirm.

- **Route**: `/(auth)/company-register`
- **Group**: `(auth)`
- **Layout**: `(auth)/_layout.tsx`
- **Purpose**: First step of the company registration flow. The visitor creates their Appwrite account, picks a company name, picks a tier, and designates the owner (themselves or someone else).

### 2. Who is this for?
- **Roles that can access**: anyone (pre-auth visitor — becomes `owner` or `administrator` after flow)
- **Tier gate**: n/a (this is where the tier is SET)
- **Feature gate**: n/a
- **Department scope**: n/a

### 3. What data does it receive?

**State** (multi-step form):

```typescript
// Step 1: Company basics
const [companyName, setCompanyName] = useState('');
const [industry, setIndustry] = useState<'technology' | 'healthcare' | 'finance' | 'education' | 'retail' | 'manufacturing' | 'consulting' | 'other'>('technology');
const [size, setSize] = useState<'1-10' | '11-50' | '51-200' | '200+'>('1-10');
const [country, setCountry] = useState('');

// Step 1.5: Tier picker (NEW)
const [planTier, setPlanTier] = useState<'free' | 'starter' | 'pro' | 'enterprise'>('free');

// Step 2: Account + Owner designation
const [adminEmail, setAdminEmail] = useState('');
const [adminPassword, setAdminPassword] = useState('');
const [adminFullName, setAdminFullName] = useState('');

// Owner designation (NEW per architecture)
const [ownershipMode, setOwnershipMode] = useState<'myself' | 'behalf_of'>('myself');
const [ownerEmail, setOwnerEmail] = useState(''); // shown if 'behalf_of'
const [myRole, setMyRole] = useState<'administrator' | 'hr' | 'manager' | 'employee'>('administrator');
// (only shown if ownershipMode === 'behalf_of')
```

**Query params**: none

**Appwrite reads** (client SDK, for anti-duplication check):
```typescript
// When the user types a company name, debounce-check against existing companies
// to warn if a similar name already exists
const similar = await databases.listDocuments('companies', [
  Query.search('name', companyName),
  Query.limit(5),
]);
// RLS allows public read on 'companies' table — see Open Questions
```

**Appwrite writes** (client SDK):
```typescript
// 1. Create the Appwrite account (always client SDK)
const user = await account.create(ID.unique(), adminEmail, adminPassword, adminFullName);

// 2. Create the session (auto-login the registerer)
await account.createEmailPasswordSession(adminEmail, adminPassword);

// 3. Call our server-side API route for the rest
//    (because teams.create() works via client SDK BUT setting labels needs API key)
const response = await fetch('/api/auth/register-company', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${await account.createJWT()}` },
  body: JSON.stringify({
    companyName, industry, size, country,
    planTier,
    ownershipMode, ownerEmail, myRole,
    adminEmail, adminFullName, adminUserId: user.$id,
  }),
});
```

**API route calls** (one — this is the key server-side route):

`POST /api/auth/register-company` — does the following server-side:
1. Verify the calling user (from JWT in Authorization header)
2. Create Appwrite Team with `teamId = companyId`, name = `companyName`, roles = `['owner', 'administrator', 'hr', 'manager', 'employee']`
3. Add calling user as team member with role = `myRole` (or `'owner'` if `ownershipMode === 'myself'`)
4. If `ownershipMode === 'behalf_of'`: send invite email to `ownerEmail` with role = `'owner'` via `teams.createMembership()`
5. Create `companies` table row with `plan_tier`, `owner_user_id` (either calling user or null-pending-acceptance), `name`, etc.
6. Create `company_preferences` row with default feature set based on `planTier`
7. Create `company_approval_policies` row with defaults based on `size`
8. Create default `departments` row ("General" — for small companies)
9. Call `users.updateLabels()` to set `keystoneEmployee` + `keystone<MyRole>` labels on the calling user (requires API key — this is why we need server-side)
10. Write `audit_logs` row: `action = 'company_registered'`
11. Return `{ companyId, teamId }`

**Cloud Function calls**: none — the API route does everything synchronously (the heavy `teams.createMembership()` for inviting the owner is fast, <1s).

### 4. Buttons / actions

| # | Button label | Component | Action | Triggers | Navigates to | Role-gated? |
|---|---|---|---|---|---|---|
| 1 | Back | `BackButton` | `onPress` | — | exits to login (pop) | no |
| 2 | Step 1: Continue (company basics filled) | `Pressable` | `onPress` | validates inputs, advances to Step 1.5 | stays on screen (Step 1.5) | no |
| 3 | Step 1.5: "Select Free" / "Select Starter" / "Select Pro" / "Contact Sales" (Enterprise) | tier cards | `onPress` | sets `planTier`, advances to Step 2 | stays on screen (Step 2) | no |
| 4 | Step 2: ownership checkbox "I am registering my own company" | `Pressable` | `onPress` | sets `ownershipMode = 'myself'` | shows/hides owner email field | no |
| 5 | Step 2: ownership checkbox "I'm registering on behalf of someone else" | `Pressable` | `onPress` | sets `ownershipMode = 'behalf_of'` | shows owner email + my-role picker | no |
| 6 | Step 2: "Create Account & Continue" (primary submit) | `Pressable` | `onPress` | `account.create()` + `account.createEmailPasswordSession()` + `POST /api/auth/register-company` | on success: `/(admin)/company-setup` (replace) — to continue with steps 3-6 | no |
| 7 | Anti-duplication warning: "A company called '<Name>' already exists. Join it instead?" | shown if similar name found | `onPress` | — | `/(auth)/login` (with prefilled email to "request access" — but we don't have a request-access flow, so just goes to login) | no |

### 5. Routing
- **Where users arrive from**: login screen's "Register Company" CTA.
- **Where users go next**:
  - On successful API route call → `/(admin)/company-setup` (replace) — continues with departments, pay schedule, employee import, feature selection, approval policy, complete.
  - On API route failure (e.g. email already in use) → stay on screen, show error.
- **Back button behavior**: returns to login.

### 6. Duplicates / overlaps
- This screen overlaps with `/(admin)/company-setup.tsx` (Screen 19). The split is:
  - `(auth)/company-register.tsx`: Steps 1, 1.5, 2 (account + company basics + tier + owner)
  - `(admin)/company-setup.tsx`: Steps 3, 4, 5, 5.5, 5.6, 6 (departments, pay, import, features, approval policy, complete)
- Not a duplicate — they're sequential parts of the same flow. Need to confirm where exactly the handoff happens.

### 7. Open questions

**Q8.1 (resolved)**: Skip the anti-duplication name check entirely. Two companies CAN have the same name — Keystone doesn't enforce unique company names. The only anti-abuse mechanism is the **multi-team rejection at invite-acceptance time** (per Q-architecture-1): a user can only belong to one company. So an intern can't register a fake "Acme Corp" AND join the real Acme Corp — they have to pick one. And if they register a fake company, the real Acme's owner won't be affected (different `companyId`, different team).

This also means we DON'T need a server-side `/api/company/check-name` route. Simpler.

**Q8.2 (resolved)**: Yes — pending-owner invite expires after 7 days, auto-revoke. The registerer can re-send or change the owner email via the dashboard banner.

**Q8.3 (resolved)**: Yes — notify the registerer (via in-app notification) when the designated owner accepts.

**Schema clarification**: we keep 2 separate tables — `announcements` (company-wide broadcasts) and `notifications` (per-user history of events). Both are company-scoped (rows have `company_id`) and permissioned so users only see their own notifications and only their company's announcements. The "Owner accepted" notification is written to `notifications` table with `target_user_id = registerer_userId`.

**Q8.4 (resolved)**: Yes — Enterprise tier uses "contact sales" flow. Company is created on Enterprise tier with `plan_status = 'trial_pending_sales'`. Our team contacts them within 24h. If they don't pay within 30 days, downgrade to Free.

### 8. Implementation status
- [x] File exists (basic — needs major rewrite)
- [ ] Step 1 (company basics) wired
- [ ] Step 1.5 (tier picker) added (NEW)
- [ ] Step 2 (account + owner designation) with ownership checkbox (NEW)
- [ ] Anti-duplication name check (pending Q8.1)
- [ ] `account.create()` + `account.createEmailPasswordSession()` wired
- [ ] `POST /api/auth/register-company` API route created and called
- [ ] Pending-owner state handling (pending Q8.2)
- [ ] Enterprise "contact sales" flow (pending Q8.4)
- [ ] Handoff to `/(admin)/company-setup` for steps 3-6
- [ ] Tested end-to-end

---

<a id="screen-9"></a>
## Screen 9 of 65: `app/(auth)/accept-invite.tsx` — Employee accepts invite via deep link (NEW, replaces `employee-register`)

### 1. Identity
- **File**: `app/(auth)/accept-invite.tsx` (does NOT exist — to be created)
- **Route**: `/(auth)/accept-invite`
- **Group**: `(auth)`
- **Layout**: `(auth)/_layout.tsx`
- **Purpose**: Reached via the invite email link. Reads `teamId`, `membershipId`, `secret` from query params. If the invitee doesn't have an Appwrite account, lets them create one. Then calls `account.updateTeamMembership()` to flip membership to active. After acceptance, calls `/api/sync-labels` to set the user's labels.

### 2. Who is this for?
- **Roles that can access**: anyone with a valid `teamId` + `membershipId` + `secret` (pre-auth or already-authed)
- **Tier gate**: n/a
- **Feature gate**: n/a
- **Department scope**: n/a

### 3. What data does it receive?

**Query params** (from the invite email link):
- `teamId: string` — the company's team ID (= companyId)
- `membershipId: string` — the pending membership ID
- `secret: string` — one-time secret from the email

**State** (local):
- `email: string` (pre-filled from membership's invitee email)
- `password: string` (only if new user — see flow below)
- `fullName: string` (only if new user)
- `submitting: boolean`
- `error: string | null`

**Appwrite reads** (client SDK):
```typescript
// 1. Check if user is already authenticated
const currentUser = await account.get(); // may throw 401 if not logged in

// 2. If authenticated: check if user already belongs to ANY team (multi-team rejection)
const teams = await teams.list();
if (teams.total > 0) {
  // User is already in a company — reject with multi-team error
  setError('This account is already associated with another company. ' +
           'To join this company, your previous employer must complete your offboarding first, ' +
           'or use a different email address.');
  return;
}

// 3. Also check users table for orphan rows (per Q-architecture-1)
const orphanRows = await databases.listDocuments('users', [
  Query.equal('$id', currentUser.$id),
  Query.notEqual('employment_status', 'terminated'),
]);
if (orphanRows.total > 0) {
  setError('Your previous employer must complete your offboarding first.');
  return;
}
```

**Appwrite writes** (client SDK):
```typescript
// Case A: New user (not authenticated)
//   Show password + full name form. On submit:
await account.create(ID.unique(), email, password, fullName);
await account.createEmailPasswordSession(email, password);

// Case B: Existing user (authenticated)
//   Skip account creation, just accept the membership.

// Both cases, then:
await account.updateTeamMembership(teamId, membershipId, userId, secret);
// → Appwrite verifies the secret, flips membership to active.
// → User is now in the team with their designated role.

// Then call our server-side label sync:
await fetch('/api/sync-labels', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${await account.createJWT()}` },
  body: JSON.stringify({ userId }),
});
```

**API route calls**:
- `POST /api/sync-labels` — calls `users.updateLabels()` with the user's role labels based on their new team membership. Requires API key, so server-side.

**Cloud Function calls**: none.

### 4. Buttons / actions

| # | Button label | Component | Action | Triggers | Navigates to | Role-gated? |
|---|---|---|---|---|---|---|
| 1 | Back | `BackButton` (if not from deep link) | `onPress` | — | exits to login | no |
| 2 | "Create Account & Accept Invite" (new user) | `Pressable` | `onPress` | `account.create()` + `account.createEmailPasswordSession()` + `account.updateTeamMembership()` + `POST /api/sync-labels` | `/(tabs)` (replace) — first screen of the employee app | no |
| 3 | "Accept Invite" (existing user) | `Pressable` | `onPress` | `account.updateTeamMembership()` + `POST /api/sync-labels` | `/(tabs)` (replace) | no |
| 4 | "Use a different email" (if multi-team rejected) | `Pressable` | `onPress` | — | `/(auth)/login` (replace) | no |

### 5. Routing
- **Where users arrive from**: invite email link (deep link). User taps "Accept Invite" in email → app opens → Expo Router resolves `/(auth)/accept-invite?teamId=...&membershipId=...&secret=...`.
- **Where users go next**:
  - On success: `/(tabs)` (replace) — employee app.
  - On multi-team rejection: stay on screen, show error + "Use a different email" CTA.
- **Back button behavior**: returns to login (or exits the app if launched directly from email).

### 6. Duplicates / overlaps
- **This screen replaces `app/(auth)/employee-register.tsx`** (Screen 10). The existing `employee-register.tsx` is an OTP-based flow that doesn't match our invite-only architecture. **Delete `employee-register.tsx` after this screen is built.**

### 7. Open questions

**Q9.1 (resolved)**: Yes — universal link fallback = a web page showing "Download the Keystone app" + App Store + Play Store links. We do NOT build a web version of accept-invite (mobile-first).

**Q9.2 (resolved)**: Yes — route directly to `/(tabs)`. The dashboard shows a "Welcome aboard" banner card for 7 days with quick links (set up profile, view team, etc.).

**Q9.3 (resolved)**: Yes — no on-screen prompt for profile data. The employee only edits their own profile fields later (avatar, phone, emergency contact) via `/(tabs)/profile`. Job title, department, level, reports_to are set by HR at invite time (single invite flow) or during bulk import (server-side operation).

### 8. Implementation status
- [ ] File created
- [ ] Reads query params (`teamId`, `membershipId`, `secret`)
- [ ] Detects if user is authenticated or new
- [ ] Multi-team rejection logic (per Q-architecture-1)
- [ ] Account creation (for new users)
- [ ] `account.updateTeamMembership()` call
- [ ] `POST /api/sync-labels` call
- [ ] Routing to `/(tabs)` on success (pending Q9.2)
- [ ] Error states (expired secret, already-accepted, multi-team)
- [ ] Universal link fallback page (pending Q9.1)
- [ ] `app/(auth)/employee-register.tsx` deleted (Screen 10)

---

<a id="screen-10"></a>
## Screen 10 of 65: `app/(auth)/employee-register.tsx` — ⚠️ DELETE (replaced by Screen 9)

### 1. Identity
- **File**: `app/(auth)/employee-register.tsx` (exists — 223 lines, OTP-based employee self-registration)
- **Route**: `/(auth)/employee-register`
- **Group**: `(auth)`
- **Layout**: `(auth)/_layout.tsx`

### Status: DELETE

Per our architecture decision (no self-registration), this screen conflicts with the invite-only flow. The new `app/(auth)/accept-invite.tsx` (Screen 9) replaces it entirely.

### Migration steps
1. Build `app/(auth)/accept-invite.tsx` (Screen 9).
2. Update `app/(auth)/login.tsx` (Screen 5) to remove the "Are you an employee? Join your team" link that points to this screen (per Q5.2 resolution: remove the link).
3. Delete `app/(auth)/employee-register.tsx`.
4. Delete the `components/screens/auth/employee-register/` folder (OtpInput and related).
5. Remove the `Stack.Screen name="employee-register"` reference if any.

### 8. Implementation status
- [x] File exists (currently — to be deleted)
- [ ] `app/(auth)/accept-invite.tsx` built (Screen 9)
- [ ] `app/(auth)/login.tsx` link removed
- [ ] This file deleted
- [ ] `components/screens/auth/employee-register/` folder deleted
- [ ] No references in any other file

---

<a id="screen-11"></a>
## Screen 11 of 65: `app/(tabs)/_layout.tsx` — Bottom tab bar (employee)

### 1. Identity
- **File**: `app/(tabs)/_layout.tsx` (exists — 76 lines)
- **Route**: not a route — the layout that renders the floating bottom tab bar for the employee daily app
- **Group**: `(tabs)`
- **Layout**: uses `expo-router/ui`'s `Tabs` + `TabSlot` + `TabTrigger` primitives (not the standard `Tabs` from `expo-router` — this is a custom floating-pill design)
- **Purpose**: Container for the 5 employee-facing tabs: Home (dashboard), Updates (announcements), Team (employee directory), Calendar (leave), Profile. Renders a floating pill-shaped tab bar at the bottom of the screen.

### 2. Who is this for?
- **Roles that can access**: all (employee / manager / hr / administrator / owner) — this is the daily-app tab bar
- **Tier gate**: all tiers (Free / Starter / Pro / Enterprise)
- **Feature gate**: none — all 5 tabs are core features (always enabled per Phase 4 spec)
- **Department scope**: n/a (layout doesn't filter by department — child screens do)

### 3. What data does it receive?
- **Query params**: none
- **Appwrite reads**: none (the layout itself is static — child screens handle their own data)
- **Appwrite writes**: none
- **API route calls**: none
- **Cloud Function calls**: none

**Reads from `useSession()`**:
- `roles[]` — used for future conditional tab visibility (see Q11.1)
- `enabledFeatures[]` — used to gate the "Updates" / "Calendar" tabs if those features are disabled (currently always shown — see Q11.2)

### 4. Buttons / actions

The tab bar has 5 `TabTrigger` buttons (the floating pill at the bottom):

| # | Tab name | Icon | Label | Navigates to | Notes |
|---|---|---|---|---|---|
| 1 | `index` | `home` | "Home" | `/(tabs)/` (dashboard) | Default tab on app open |
| 2 | `announcements` | `bell` | "Updates" | `/(tabs)/announcements` | Lists company announcements |
| 3 | `employees` | `users` | "Team" | `/(tabs)/employees` | Employee directory |
| 4 | `calendar` | `calendar` | "Calendar" | `/(tabs)/calendar` | Leave calendar + my requests |
| 5 | `profile` | `user` | "Profile" | `/(tabs)/profile` | Own profile + sign out |

### 5. Routing
- **Where users arrive from**:
  - Successful login (`/(auth)/login`) for non-admin/owner roles
  - Successful invite acceptance (`/(auth)/accept-invite`)
  - Successful password reset auto-login (`/(auth)/reset-password`)
  - Welcome screen auto-redirect if session exists (`app/index.tsx`)
- **Where users go next**: stays within `(tabs)` group until user signs out or navigates to a sibling group (`(employee)`, `(helper)`, `(settings)`, `(advanced)` via dashboard CTAs)
- **Back button behavior**: standard Expo Router — back goes to previous tab or exits the app if at root.

### 6. Duplicates / overlaps
None. The `(tabs)` group is the employee daily app; the `(admin-tabs)` group (Screen 25) is a separate tab bar for owners/administrators. They don't overlap.

### 7. Open questions

**Q11.1**: Should the tab bar adapt to the user's role? E.g.:
- An HR user might want a "Recruitment" tab in the bottom bar instead of having to navigate to it.
- A manager might want a "Pending Approvals" tab.

Currently the tab bar is identical for all roles. Two options:
- **(a)** Keep it identical for all roles (5 fixed tabs). Role-specific screens are reached via the dashboard's quick actions.
- **(b)** Adapt the tabs by role. E.g. HR gets `Recruitment` instead of `Calendar`. Owner gets `Admin` instead of `Updates`.

My recommendation: **(a)** — keep the tab bar identical. The dashboard is where role-specific CTAs live. This avoids confusing users who switch roles (or are promoted) and find their tab bar rearranged. Confirm?

**Q11.2**: Are all 5 tabs "core features" that can't be disabled? Per `04-owner-feature-selection.md`, the core features that are always enabled are:
- Dashboard ✓ (tab 1: Home)
- Announcements ✓ (tab 2: Updates)
- Employee Directory ✓ (tab 3: Team)
- Calendar (Leave) ✓ (tab 4: Calendar)
- Profile ✓ (tab 5: Profile)

So yes — all 5 tabs are always enabled. The owner can't disable any of them. Confirm?

**Q11.3**: The tab bar currently uses `position: 'absolute'` with `bottom: insets.bottom + 16`. This is a floating pill design. Should we keep this design or use the standard bottom-tab bar?

Keep as-is — it's the existing design language. Confirm?

### 8. Implementation status
- [x] File exists (current — 76 lines)
- [x] Decision: keep tab bar identical for all roles (Q11.1)
- [x] Decision: all 5 tabs are core, always enabled (Q11.2)
- [x] Decision: keep floating pill design (Q11.3)
- [ ] Replace `useTheme()` import with `useSession()` for theme (we'll keep `useTheme` for the dark/light mode token, but won't need role-based tab changes)
- [ ] Verify all 5 child routes are reachable from this layout
- [ ] Test tab switching animation
- [ ] Test on iOS + Android (the floating pill needs to handle safe area + keyboard)

---

<a id="screen-12"></a>
## Screen 12 of 65: `app/(tabs)/index.tsx` — Employee dashboard

### 1. Identity
- **File**: `app/(tabs)/index.tsx` (exists — 204 lines, currently uses hardcoded mock data)
- **Route**: `/(tabs)/` (default tab)
- **Group**: `(tabs)`
- **Layout**: `app/(tabs)/_layout.tsx`
- **Purpose**: The main landing screen for employees (and managers/HR/admins/owners who routed here per Q5.3 — actually no, owners/admins go to `/(admin-tabs)/index.tsx` per Q5.3). This screen shows a personalized summary: greeting, today's snapshot, check-in CTA, quick actions, wellbeing, training preview, recognition preview, helpdesk preview, shortcut links, recent activity.

### 2. Who is this for?
- **Roles that can access**: `employee` / `manager` / `hr` (per Q5.3 routing — owners/admins go to `(admin-tabs)`)
- **Tier gate**: all tiers
- **Feature gate**: most cards are conditional on `enabledFeatures[]`:
  - `DashboardHeader` — always
  - `MetricsRow` — always
  - `CheckInCard` — always (attendance is core)
  - `QuickActionsGrid` — always (the actions inside may be feature-gated)
  - `WellbeingCard` — only if `wellness` feature enabled
  - `TrainingPreviewCard` — only if `training` feature enabled
  - `RecognitionPreviewCard` — only if `recognition` feature enabled
  - `HelpdeskPreviewCard` — only if `helpdesk` feature enabled
  - `ShortcutLinks` — each link is feature-gated
  - `RecentActivityCard` — always
- **Department scope**: shows the user's own + their team's data. A manager sees their direct reports' activity; an employee sees only their own.

### 3. What data does it receive?

**Reads from `useSession()`** (preloaded, no extra DB calls):
- `user.name`, `user.email` — for header greeting
- `profile.job_title` — for header subtitle (was hardcoded "Software Engineer")
- `company.name` — for header company line (was hardcoded "Engineering Team")
- `profile.avatar_url` — for header avatar (was hardcoded initials "AR")
- `roles[]` — for conditional rendering (manager sees "Pending Approvals" widget, employee doesn't)
- `enabledFeatures[]` — for card visibility
- `planTier` — for "Upgrade" CTA if on Free tier and using >50% of storage cap

**Appwrite reads** (client SDK + RLS, lazy-loaded per card):

```typescript
// 1. MetricsRow — "Team" / "Attendance" / "Pending" cards
//    For an employee: shows own metrics only.
//    For a manager: shows direct reports' metrics.
//    For HR: shows company-wide metrics.

// For employee (own attendance this month):
const attendanceRecords = await tablesDB.listRows({
  databaseId, tableId: 'attendance_records',
  queries: [
    Query.equal('user_id', session.user.$id),
    Query.greaterThanEqual('date', firstOfMonth),
    Query.lessThanEqual('date', today),
  ],
});
// → compute attendance % = present_days / working_days

// For manager (direct reports' attendance):
const reports = session.directReports; // preloaded
const teamAttendance = await tablesDB.listRows({
  databaseId, tableId: 'attendance_records',
  queries: [
    Query.equal('user_id', reports), // IN clause
    Query.greaterThanEqual('date', firstOfMonth),
  ],
});

// "Pending" metric:
// For employee: count of their own pending leave requests + expense claims
const myPending = await tablesDB.listRows({
  databaseId, tableId: 'leave_requests',
  queries: [
    Query.equal('user_id', session.user.$id),
    Query.equal('status', 'pending'),
  ],
});

// For manager: count of pending items THEY need to action (direct reports' leave + expense)
const teamPending = await tablesDB.listRows({
  databaseId, tableId: 'leave_requests',
  queries: [
    Query.equal('approver_user_id', session.user.$id), // RLS lists only their reports
    Query.equal('status', 'pending'),
  ],
});

// 2. CheckInCard — today's attendance record
const todayAttendance = await tablesDB.listRows({
  databaseId, tableId: 'attendance_records',
  queries: [
    Query.equal('user_id', session.user.$id),
    Query.equal('date', today),
  ],
});
// → if exists and check_in_time is set: show "Checked in at HH:MM" + "Check Out" button
// → if exists and check_out_time is set: show "Worked HH:MM" + nothing actionable
// → if doesn't exist: show "Check In" button

// 3. WellbeingCard (only if wellness feature enabled)
const moodCheckins = await tablesDB.listRows({
  databaseId, tableId: 'mood_checkins',
  queries: [
    Query.equal('user_id', session.user.$id),
    Query.orderDesc('created_at'),
    Query.limit(1),
  ],
});
// → show latest mood + 7-day trend

// 4. TrainingPreviewCard (only if training feature enabled)
const myCourses = await tablesDB.listRows({
  databaseId, tableId: 'course_assignments', // pivot table
  queries: [
    Query.equal('user_id', session.user.$id),
    Query.notEqual('status', 'completed'),
  ],
});
// → show count of in-progress courses + next due

// 5. RecognitionPreviewCard (only if recognition feature enabled)
const recentRecognitions = await tablesDB.listRows({
  databaseId, tableId: 'recognitions',
  queries: [
    Query.equal('company_id', session.activeTenantId),
    Query.orderDesc('created_at'),
    Query.limit(3),
  ],
});
// → RLS allows employee to see company-wide recognitions (announcements-like)

// 6. HelpdeskPreviewCard (only if helpdesk feature enabled)
const myTickets = await tablesDB.listRows({
  databaseId, tableId: 'tickets',
  queries: [
    Query.equal('user_id', session.user.$id),
    Query.notEqual('status', 'closed'),
  ],
});

// 7. RecentActivityCard — recent events for this user
//    This is a denormalized view — we query multiple tables OR we maintain a
//    separate `recent_activity` table that gets written on key events.
//    For MVP: query notifications table (per-user)
const recentActivity = await tablesDB.listRows({
  databaseId, tableId: 'notifications',
  queries: [
    Query.equal('target_user_id', session.user.$id),
    Query.orderDesc('created_at'),
    Query.limit(5),
  ],
});

// 8. Welcome aboard banner (if user joined within last 7 days, per Q9.2)
const joinedRecently = new Date(session.profile.join_date) > new Date(Date.now() - 7 * 86400 * 1000);
if (joinedRecently) {
  // show "Welcome aboard!" banner card with quick links:
  // - "Set up your profile" → /(tabs)/profile
  // - "View your team" → /(tabs)/employees
  // - "See your leave balance" → /(employee)/time-off
}

// 9. Pending owner banner (if user is admin and company is in pending_owner state)
if (session.isAdministrator && session.company.owner_pending_email) {
  // show "Owner invite sent to <email>. They must accept to take ownership." banner
  // with "Re-send invite" / "Change owner email" buttons
}
```

**Appwrite writes** (client SDK + RLS):
```typescript
// CheckInCard "Check In" button:
await tablesDB.createRow({
  databaseId, tableId: 'attendance_records',
  rowId: ID.unique(),
  data: {
    company_id: session.activeTenantId,
    user_id: session.user.$id,
    date: today,
    check_in_time: new Date().toISOString(),
    // is_late computed server-side or client-side from company.work_start_time
  },
  permissions: [
    Permission.read(Role.user(session.user.$id)),
    Permission.read(Role.team(session.activeTenantId, 'manager')),
    Permission.read(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
    Permission.update(Role.user(session.user.$id)), // self can check out
    Permission.update(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
  ],
});

// CheckInCard "Check Out" button:
await tablesDB.updateRow({
  databaseId, tableId: 'attendance_records',
  rowId: todayAttendance.rows[0].$id,
  data: {
    check_out_time: new Date().toISOString(),
    work_hours: (Date.now() - checkInMs) / 3600000,
  },
});
```

**API route calls**: none for the dashboard itself (all reads + check-in/out are client SDK).

**Cloud Function calls**: none.

### 4. Buttons / actions

| # | Button | Component | Action | Triggers | Navigates to | Role-gated? |
|---|---|---|---|---|---|---|
| 1 | "Apply Leave" (QuickAction 1) | `QuickActionsGrid onActionPress(1)` | `onPress` | — | `/(tabs)/calendar` (push) | all |
| 2 | "View Payslip" (QuickAction 2) | `QuickActionsGrid onActionPress(2)` | `onPress` | — | `/(helper)/payroll` (push) | all |
| 3 | "Request Asset" (QuickAction 3) | `QuickActionsGrid onActionPress(3)` | `onPress` | — | `/(hr)/assets` (push) | all (but only employees whose company has assets feature enabled) |
| 4 | "Training" (QuickAction 4) | `QuickActionsGrid onActionPress(4)` | `onPress` | — | `/(hr)/training` (push) | all (only if training feature enabled) |
| 5 | "Check In" | `CheckInCard` | `onPress` | `tablesDB.createRow('attendance_records', ...)` | stays on screen, updates to "Checked in" state | all |
| 6 | "Check Out" | `CheckInCard` | `onPress` | `tablesDB.updateRow('attendance_records', ...)` | stays on screen, updates to "Worked HH:MM" state | all |
| 7 | "Attendance" shortcut | `ShortcutLinks` | `onPress` | — | `/(helper)/attendance` (push) | all |
| 8 | "Leave Management" shortcut | `ShortcutLinks` | `onPress` | — | `/(tabs)/calendar` (push) | all |
| 9 | "My Performance" shortcut | `ShortcutLinks` | `onPress` | — | `/(hr)/performance` (push) | all (only if performance feature enabled) |
| 10 | "Benefits" shortcut | `ShortcutLinks` | `onPress` | — | `/(advanced)/benefits` (push) | all (only if benefits feature enabled) |
| 11 | "Help and Support" shortcut | `ShortcutLinks` | `onPress` | — | `/(advanced)/helpdesk` (push) | all (only if helpdesk feature enabled) |
| 12 | "My Documents" shortcut | `ShortcutLinks` | `onPress` | — | `/(employee)/documents` (push) | all |
| 13 | "Team Directory" shortcut | `ShortcutLinks` | `onPress` | — | `/(tabs)/employees` (push) | all |
| 14 | "Expenses" shortcut | `ShortcutLinks` | `onPress` | — | `/(advanced)/expenses` (push) | all (only if expenses feature enabled) |
| 15 | "Goals & OKR" shortcut | `ShortcutLinks` | `onPress` | — | `/(advanced)/goals-okr` (push) | all (only if goals_okr feature enabled) |
| 16 | "Org Chart" shortcut | `ShortcutLinks` | `onPress` | — | `/(advanced)/org-chart` (push) | all (only if org_chart feature enabled) |
| 17 | "Re-send invite" (pending owner banner) | banner button | `onPress` | `teams.createMembership({ teamId, email: owner_email, roles: ['owner'] })` — sends a new invite email | stays on screen, updates "invite sent X seconds ago" | administrator only |
| 18 | "Change owner email" (pending owner banner) | banner button | `onPress` | opens modal to enter new email → re-sends invite | stays on screen | administrator only |
| 19 | "Set up your profile" (welcome aboard banner) | banner button | `onPress` | — | `/(tabs)/profile` (push) | new joiners only (within 7 days of join_date) |
| 20 | "View your team" (welcome aboard banner) | banner button | `onPress` | — | `/(tabs)/employees` (push) | new joiners only |
| 21 | "See your leave balance" (welcome aboard banner) | banner button | `onPress` | — | `/(employee)/time-off` (push) | new joiners only |
| 22 | (Future) "Pending Approvals" widget | NEW widget for managers | `onPress` | — | `/(tabs)/calendar?tab=pending` | manager only |

### 5. Routing
- **Where users arrive from**:
  - Tab bar "Home" tap (`/(tabs)/_layout.tsx`)
  - Post-login redirect for `employee` / `manager` / `hr` roles (Screen 5)
  - Post-invite-accept redirect (Screen 9)
  - Post-password-reset auto-login redirect (Screen 7)
- **Where users go next**:
  - Tap a QuickAction → various routes
  - Tap a ShortcutLink → various routes
  - Tap "Check In" / "Check Out" → stays on screen, updates state
- **Back button behavior**: standard — back exits to home (root of tab stack) or app.

### 6. Duplicates / overlaps
- The dashboard has a lot of "preview cards" (WellbeingCard, TrainingPreviewCard, RecognitionPreviewCard, HelpdeskPreviewCard). These overlap with the full-screen versions of those features:
  - `WellbeingCard` (preview) ↔ `/(employee)/wellness` (full)
  - `TrainingPreviewCard` (preview) ↔ `/(hr)/training` (full)
  - `RecognitionPreviewCard` (preview) ↔ `/(employee)/recognition` (full)
  - `HelpdeskPreviewCard` (preview) ↔ `/(advanced)/helpdesk` (full)

Not a duplicate — they're intentional previews that link to the full screens. The preview shows a 1-line summary + "View all" CTA.

### 7. Open questions

**Q12.1**: The current dashboard hardcodes the user (`name: "Alex"`, `role: "Software Engineer"`, etc.) and the activities. All of this needs to be replaced with real data from `useSession()` + Appwrite queries. Confirm the data sources I listed in §3 are correct? (Especially: is `recent_activity` separate from `notifications`, or are they the same table?)

Per Q8.3, we have `announcements` (company-wide) + `notifications` (per-user). The dashboard's `RecentActivityCard` should read from `notifications` (per-user history). Confirm?

**Q12.2**: The "Pending" metric in `MetricsRow` currently shows a hardcoded "2". For an employee, this should show their own pending items (pending leave requests + pending expense claims + pending document verifications). For a manager, it should show pending items THEY need to action (direct reports' leave + expense approvals).

For HR, this is trickier — they have company-wide pending items. Should HR's dashboard show company-wide pending counts? Or just their own + their direct reports' (if any)?

My recommendation: **HR sees company-wide pending counts** (they're the ones who action most of them). Confirm?

**Q12.3**: The dashboard currently has hardcoded `METRICS` array with 3 cards (Team, Attendance, Pending). For an employee, "Team" doesn't make sense (they don't manage anyone). Should the metrics adapt by role?

Options:
- **(a)** Employee sees: "Attendance" (own) + "Leave Balance" + "Pending" (own).
- **(b)** Manager sees: "Direct Reports" (count) + "Attendance" (team) + "Pending" (their approvals).
- **(c)** HR sees: "Employees" (company) + "Attendance" (company) + "Pending" (company-wide).

My recommendation: **(a) + (b) + (c)** — metrics adapt by role. Confirm?

**Q12.4 (resolved)**: Quick actions adapt by role. Based on HR industry standards (BambooHR access levels + Gusto role permissions + HR general practice), here's the matrix:

**Role → Capability Matrix (grounded in HR industry standards)**

Sources: BambooHR access levels doc, Gusto roles & permissions doc, BLS HR Manager occupational outlook, HR University role comparisons.

| Role | Who they are | Sees | Unique powers (nobody else can) |
|---|---|---|---|
| **owner** | CEO / founder / legal owner of company | Everything | Delete company, transfer ownership (with GitHub-style confirmation), change plan tier / billing, configure feature flags (Phase 4), promote someone to `administrator` |
| **administrator** | Trusted senior person (IT lead / Head of Ops / company secretary) | Everything except custom role config | Everything HR can do, PLUS: configure company settings (locations, holidays, policies, departments), configure payscale, finalize offboarding, promote to `hr` |
| **hr** | HR Manager / Generalist / People Ops | All employees (incl. salary + sensitive), all leave/expense/attendance, recruitment, training data | Employee lifecycle (invite, CRUD, terminate), approvals (any employee), payroll, recruitment pipeline, onboarding cases, performance reviews, HR reports, announcements, training courses, asset register |
| **manager** | Team Lead / Department Head / people-manager | Direct reports' data only (leave, attendance, performance, documents) — NOT peers' or other teams' data | Approve/reject leave for DIRECT REPORTS ONLY, approve expenses for reports (up to threshold), conduct reviews for reports, rate key results |
| **employee** | Individual contributor | Own data only | Self-service: apply leave, submit expenses, check in/out, upload docs, view payslips, submit tickets, mood check-ins, give recognition, complete training, set personal goals |

**QuickActionsGrid per role** (4 actions each):

| Role | Action 1 | Action 2 | Action 3 | Action 4 |
|---|---|---|---|---|
| employee | Apply Leave → `/(tabs)/calendar` | View Payslip → `/(helper)/payroll` | Request Asset → `/(hr)/assets` | Training → `/(hr)/training` |
| manager | Approve Leave → `/(tabs)/calendar?tab=pending` | Apply Leave → `/(tabs)/calendar` | View Payslip → `/(helper)/payroll` | My Team → `/(tabs)/employees?filter=reports` |
| hr | Add Employee → `/(admin)/employee-mgmt?action=invite` | Approvals Center → `/(tabs)/calendar?tab=pending` (with company-wide filter) | Run Payroll → `/(admin)/dashboard?action=run-payroll` | Recruitment → `/(hr)/recruitment` |
| administrator | Add Employee → `/(admin)/employee-mgmt?action=invite` | Approvals Center → `/(tabs)/calendar?tab=pending` | Company Settings → `/(admin)/company-settings` | Run Payroll → `/(admin)/dashboard?action=run-payroll` |
| owner | Plan & Billing → `/(settings)/billing` | Company Settings → `/(admin)/company-settings` | Add Employee → `/(admin)/employee-mgmt?action=invite` | Run Payroll → `/(admin)/dashboard?action=run-payroll` |

This matrix will be referenced by every screen entry below — when a screen says "role-gated: hr+", it means hr/administrator/owner can access. When it says "manager (direct reports only)", it means per-row RLS lists the manager's userId.

**Q12.5 (resolved)**: Yes — storage usage lives only in the billing screen (`/(settings)/billing`). The dashboard doesn't surface billing info. Owners/admins navigate to billing from settings.

### 8. Implementation status
- [x] File exists (current — 204 lines, hardcoded)
- [x] Role → capability matrix researched and documented (Q12.4)
- [x] Decision: metrics adapt by role (Q12.3)
- [x] Decision: quick actions adapt by role (Q12.4)
- [x] Decision: storage usage in billing screen only (Q12.5)
- [ ] Replace hardcoded `USER` with `useSession()` data
- [ ] Replace hardcoded `METRICS` with role-adaptive metrics
- [ ] Replace hardcoded `QUICK_ACTIONS` with role-adaptive actions (per matrix)
- [ ] Replace hardcoded `ACTIVITIES` with `notifications` table query
- [ ] `CheckInCard` wired to real `attendance_records` table
- [ ] `WellbeingCard` conditional on wellness feature + wired to `mood_checkins`
- [ ] `TrainingPreviewCard` conditional on training feature + wired to `course_assignments`
- [ ] `RecognitionPreviewCard` conditional on recognition feature + wired to `recognitions`
- [ ] `HelpdeskPreviewCard` conditional on helpdesk feature + wired to `tickets`
- [ ] `ShortcutLinks` filtered by `enabledFeatures[]`
- [ ] Welcome aboard banner (7-day window per Q9.2)
- [ ] Pending owner banner (for administrators in pending_owner companies)
- [ ] (Future) Pending Approvals widget for managers
- [ ] Tested on iOS + Android

---

<a id="screen-13"></a>
## Screen 13 of 65: `app/(tabs)/calendar.tsx` — Leave calendar + my requests

### 1. Identity
- **File**: `app/(tabs)/calendar.tsx` (exists — 71 lines, currently uses hardcoded `USER_ROLE = "manager"` and empty handlers)
- **Route**: `/(tabs)/calendar`
- **Group**: `(tabs)`
- **Layout**: `app/(tabs)/_layout.tsx`
- **Purpose**: The leave management hub. Three tabs: "My Leave" (own balances + apply form + own requests), "Calendar" (company-wide leave calendar + upcoming holidays), "Team" (team away list + leave summary + pending approvals for managers/HR+).

### 2. Who is this for?
- **Roles that can access**: all (`employee` / `manager` / `hr` / `administrator` / `owner`)
- **Tier gate**: all tiers
- **Feature gate**: "Calendar (Leave)" is a core feature — always enabled
- **Department scope**:
  - "My Leave" tab: shows the user's own data (per-row RLS `Role.user(self)`)
  - "Calendar" tab: shows ALL company approved leaves (per-row RLS `Role.team(companyId)` for read — every company member can see who's away)
  - "Team" tab: shows direct reports' data for managers, all employees' data for HR/admin/owner (per-row RLS uses specific userIds + role-based team permissions)

### 3. What data does it receive?

**Query params** (from dashboard CTAs and deep links):
- `?tab=myleave` (default) | `?tab=calendar` | `?tab=team` | `?tab=pending` (alias for team tab + scroll to PendingApprovals)

**Reads from `useSession()`**:
- `user.$id`, `activeTenantId`, `roles[]`, `directReports[]` (for managers)
- `approvalPolicy.leaveApprovers` — used to determine if user can approve
- `profile.reports_to` — to look up the user's own manager (for leave request routing)

**Appwrite reads** (client SDK + RLS):

```typescript
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// "My Leave" tab
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

// 1. LeaveBalanceRow — own leave balances for current year
const balances = await tablesDB.listRows({
  databaseId, tableId: 'leave_balances',
  queries: [
    Query.equal('user_id', session.user.$id),
    Query.equal('year', currentYear),
  ],
});
// → returns 1 row per leave type (e.g. annual, sick, casual, maternity, paternity)
// → each row has: total_days, used_days, remaining_days (= total - used)
// RLS: Role.user(self) — only the owner of the balance can read it.

// 2. MyRequestsList — own leave requests (all statuses)
const myRequests = await tablesDB.listRows({
  databaseId, tableId: 'leave_requests',
  queries: [
    Query.equal('user_id', session.user.$id),
    Query.orderDesc('created_at'),
    Query.limit(20),
  ],
});
// → returns pending / approved / rejected / cancelled requests
// RLS: read = [Role.user(self), Role.team(companyId, 'manager'), Role.team(companyId, ['hr', 'administrator', 'owner'])]
//      update = [Role.team(companyId, ['manager', 'hr', 'administrator', 'owner'])] (NOT self — can't approve own)
//      delete = [Role.team(companyId, 'owner')]

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// "Calendar" tab
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

// 3. CalendarGrid — company-wide approved leaves for current month
const approvedLeaves = await tablesDB.listRows({
  databaseId, tableId: 'leave_requests',
  queries: [
    Query.equal('company_id', session.activeTenantId),
    Query.equal('status', 'approved'),
    Query.greaterThanEqual('end_date', monthStart),
    Query.lessThanEqual('start_date', monthEnd),
  ],
});
// RLS: read = [Role.user(requester), Role.team(companyId, 'manager'), Role.team(companyId, ['hr', 'administrator', 'owner'])]
// → BUT! For the calendar, EVERY company member should see who's away (it's a public calendar).
// → Solution: the leave_request_reasons table is separate (sensitive — readable only by self + HR+).
//   The leave_requests row itself is readable by Role.team(companyId) — i.e. ALL company members see the dates + leave type.
//   The "reason" field is in leave_request_reasons with stricter RLS.
// → Important: this requires a schema change — move `reason` from `leave_requests` to `leave_request_reasons`.
//   Currently in the schema (Table 16 of 05-tables-schema.md), leave_requests HAS a reason column.
//   We need to either (a) split it, or (b) keep reason in leave_requests but tighten per-row RLS.
//   See Open Questions.

// 4. UpcomingHolidays — company holidays for next 30 days
const holidays = await tablesDB.listRows({
  databaseId, tableId: 'holidays',
  queries: [
    Query.equal('company_id', session.activeTenantId),
    Query.greaterThanEqual('date', today),
    Query.lessThanEqual('date', thirtyDaysFromNow),
    Query.orderAsc('date'),
  ],
});
// RLS: read = Role.team(companyId) — all members see company holidays.

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// "Team" tab (managers + HR/admin/owner only — see Q13.1)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

// 5a. For MANAGER: TeamAwayList — direct reports' upcoming leaves
const teamAway = await tablesDB.listRows({
  databaseId, tableId: 'leave_requests',
  queries: [
    Query.equal('approver_user_id', session.user.$id), // RLS lists only their reports' requests
    Query.equal('status', 'approved'),
    Query.greaterThanEqual('end_date', today),
    Query.orderAsc('start_date'),
  ],
});

// 5b. For HR/admin/owner: TeamAwayList — ALL company approved leaves upcoming
const allUpcoming = await tablesDB.listRows({
  databaseId, tableId: 'leave_requests',
  queries: [
    Query.equal('company_id', session.activeTenantId),
    Query.equal('status', 'approved'),
    Query.greaterThanEqual('end_date', today),
    Query.orderAsc('start_date'),
    Query.limit(50),
  ],
});

// 6. TeamLeaveSummary — aggregate stats
//    Manager: count of direct reports' used_days this year
//    HR+: company-wide leave usage stats
const teamSummary = await tablesDB.listRows({
  databaseId, tableId: 'leave_balances',
  queries: [
    // For manager:
    Query.equal('user_id', session.directReports), // IN clause
    Query.equal('year', currentYear),
    // For HR+: drop the user_id filter, just filter by company_id
  ],
});

// 7. PendingApprovals (manager / hr / admin / owner)
//    Manager: leaves where approver_user_id = self AND status = pending
//    HR/admin/owner: ALL pending leaves in company
const pendingForManager = await tablesDB.listRows({
  databaseId, tableId: 'leave_requests',
  queries: [
    Query.equal('approver_user_id', session.user.$id),
    Query.equal('status', 'pending'),
    Query.orderDesc('created_at'),
  ],
});

const pendingForHR = await tablesDB.listRows({
  databaseId, tableId: 'leave_requests',
  queries: [
    Query.equal('company_id', session.activeTenantId),
    Query.equal('status', 'pending'),
    Query.orderDesc('created_at'),
  ],
});
```

**Appwrite writes** (client SDK + RLS):

```typescript
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// QuickApplyForm — employee applies for leave
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

// Step 1: Look up the user's manager (for the per-row RLS)
const myProfile = session.profile; // already preloaded
const managerUserId = myProfile.reports_to;
// → if no manager (e.g. owner), approver_user_id = null and approvers list is just HR/admin/owner

// Step 2: Look up the leave_type_id from the leave_types table
const leaveType = await tablesDB.listRows({
  databaseId, tableId: 'leave_types',
  queries: [
    Query.equal('company_id', session.activeTenantId),
    Query.equal('name', selectedLeaveTypeName),
  ],
});

// Step 3: Create the leave request
await tablesDB.createRow({
  databaseId, tableId: 'leave_requests',
  rowId: ID.unique(),
  data: {
    company_id: session.activeTenantId,
    user_id: session.user.$id,
    leave_type_id: leaveType.rows[0].$id,
    start_date: startDate,
    end_date: endDate,
    is_half_day: isHalfDay,
    total_days: computedTotalDays, // client computes from date range + half-day flag
    status: 'pending',
    approver_user_id: managerUserId, // for fast querying
    created_at: new Date().toISOString(),
  },
  permissions: [
    // Read: self + their specific manager + HR/admin/owner
    Permission.read(Role.user(session.user.$id)),
    ...(managerUserId ? [Permission.read(Role.user(managerUserId))] : []),
    Permission.read(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
    // Update: manager + HR/admin/owner (NOT self — can't approve own request)
    ...(managerUserId ? [Permission.update(Role.user(managerUserId))] : []),
    Permission.update(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
    // Delete: owner only (HR can't delete; admin/owner can)
    Permission.delete(Role.team(session.activeTenantId, 'owner')),
  ],
});

// Step 4: Create the leave_request_reason row (sensitive reason)
await tablesDB.createRow({
  databaseId, tableId: 'leave_request_reasons',
  rowId: ID.unique(),
  data: {
    company_id: session.activeTenantId,
    leave_request_id: leaveRequestId,
    user_id: session.user.$id,
    reason: reasonText, // e.g. "Medical appointment"
  },
  permissions: [
    Permission.read(Role.user(session.user.$id)),
    ...(managerUserId ? [Permission.read(Role.user(managerUserId))] : []),
    Permission.read(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
    Permission.update(Role.user(session.user.$id)),
    Permission.delete(Role.team(session.activeTenantId, 'owner')),
  ],
});

// Step 5: Create a notification for the manager (in-app)
if (managerUserId) {
  await tablesDB.createRow({
    databaseId, tableId: 'notifications',
    rowId: ID.unique(),
    data: {
      company_id: session.activeTenantId,
      target_user_id: managerUserId,
      type: 'leave_request',
      title: 'New leave request',
      body: `${session.user.name} requested leave from ${startDate} to ${endDate}`,
      payload: JSON.stringify({ leave_request_id: leaveRequestId }),
      is_read: false,
      created_at: new Date().toISOString(),
    },
    permissions: [
      Permission.read(Role.user(managerUserId)),
      Permission.update(Role.user(managerUserId)),
      Permission.delete(Role.team(session.activeTenantId, 'owner')),
    ],
  });
}

// Step 6: Send a push notification via Appwrite Messaging (server-side, deferred)
//    — for now, the in-app notification above is enough. Push will be triggered
//    by a Cloud Function that listens for new notifications and sends pushes.
//    OR: we call /api/send-push from the client (but that requires the API route
//    which we haven't built yet). See Open Questions.
```

```typescript
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// PendingApprovals — manager / HR approves a leave request
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

// "Approve" button:
await tablesDB.updateRow({
  databaseId, tableId: 'leave_requests',
  rowId: leaveRequestId,
  data: {
    status: 'approved',
    approved_by: session.user.$id,
    approved_at: new Date().toISOString(),
  },
  // No need to re-specify permissions — updateRow keeps the existing per-row RLS
});

// Update the leave balance (increment used_days)
await tablesDB.updateRow({
  databaseId, tableId: 'leave_balances',
  rowId: balanceRowId, // looked up by user_id + leave_type_id + year
  data: {
    used_days: currentUsedDays + totalDays,
  },
});

// Notify the requester
await tablesDB.createRow({
  databaseId, tableId: 'notifications',
  rowId: ID.unique(),
  data: {
    company_id: session.activeTenantId,
    target_user_id: requesterId,
    type: 'leave_approved',
    title: 'Leave approved',
    body: `Your leave from ${startDate} to ${endDate} was approved by ${approverName}`,
    payload: JSON.stringify({ leave_request_id: leaveRequestId }),
    is_read: false,
    created_at: new Date().toISOString(),
  },
  permissions: [
    Permission.read(Role.user(requesterId)),
    Permission.update(Role.user(requesterId)),
    Permission.delete(Role.team(session.activeTenantId, 'owner')),
  ],
});

// Write audit log (client-side, since audit_logs table allows self-write)
await tablesDB.createRow({
  databaseId, tableId: 'audit_logs',
  rowId: ID.unique(),
  data: {
    company_id: session.activeTenantId,
    actor_user_id: session.user.$id,
    action: 'leave_approved',
    target_type: 'leave_request',
    target_id: leaveRequestId,
    payload: JSON.stringify({ old_status: 'pending', new_status: 'approved' }),
    created_at: new Date().toISOString(),
  },
  permissions: [
    Permission.read(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
    // Self can read own audit entries:
    Permission.read(Role.user(session.user.$id)),
  ],
});

// "Reject" button: same pattern, status = 'rejected', reason goes in leave_request_reasons
```

**API route calls**: none — per Q3.2, leave approval is client SDK (with UX hint that manager can only approve own reports — enforced by per-row RLS).

**Cloud Function calls**: none for this screen.

### 4. Buttons / actions

| # | Button | Component | Action | Triggers | Navigates to | Role-gated? |
|---|---|---|---|---|---|---|
| 1 | Tab "My Leave" | `TabSwitcher` | `onPress` | sets `activeTab = 'myleave'` | stays on screen | all |
| 2 | Tab "Calendar" | `TabSwitcher` | `onPress` | sets `activeTab = 'calendar'` | stays on screen | all |
| 3 | Tab "Team" | `TabSwitcher` | `onPress` | sets `activeTab = 'team'` | stays on screen | manager / hr / administrator / owner (see Q13.1) |
| 4 | "Apply Leave" (header CTA) | `HeaderBar onApply` | `onPress` | opens `QuickApplyForm` modal | stays on screen | all |
| 5 | Leave type picker (in QuickApplyForm) | dropdown | `onPress` | opens picker modal | stays on screen | all |
| 6 | Date range picker | `QuickApplyForm` | `onPress` | opens calendar picker | stays on screen | all |
| 7 | Half-day toggle | `QuickApplyForm` | `onPress` | toggles `is_half_day` | stays on screen | all |
| 8 | "Submit Request" (in QuickApplyForm) | `Pressable` | `onPress` | `tablesDB.createRow('leave_requests', ...)` + creates `leave_request_reasons` row + creates notification for manager | stays on screen, shows toast | all |
| 9 | "Cancel" (own pending request) | `MyRequestsList` row swipe action | `onPress` | `tablesDB.updateRow('leave_requests', id, { status: 'cancelled' })` | stays on screen, removes from list | self only (per-row RLS allows self update via `Role.user(self)` — but wait, we said self can't update status. See Q13.2.) |
| 10 | Calendar month navigation (< / >) | `CalendarGrid` | `onPress` | updates `currentMonth` state, re-fetches approved leaves for new range | stays on screen | all |
| 11 | Tap a leave marker in calendar | `CalendarGrid` | `onPress` | opens modal showing leave details (requester, type, dates — NOT reason) | stays on screen | all |
| 12 | "Approve" (in PendingApprovals) | `PendingApprovals` | `onPress` | `tablesDB.updateRow('leave_requests', id, { status: 'approved' })` + updates leave balance + creates notification | stays on screen, removes from list | manager (direct reports) / hr+ (all) |
| 13 | "Reject" (in PendingApprovals) | `PendingApprovals` | `onPress` | opens rejection reason modal → `tablesDB.updateRow(..., { status: 'rejected' })` + updates `leave_request_reasons.rejection_reason` + creates notification | stays on screen | manager (direct reports) / hr+ (all) |
| 14 | Tap team away item | `TeamAwayList` | `onPress` | opens leave detail modal | stays on screen | manager / hr+ |

### 5. Routing
- **Where users arrive from**:
  - Tab bar "Calendar" tap (`/(tabs)/_layout.tsx`)
  - Dashboard "Apply Leave" quick action → `?tab=myleave`
  - Dashboard "Approve Leave" quick action (managers/HR+) → `?tab=team` (scrolls to PendingApprovals)
  - Dashboard "Leave Management" shortcut → `?tab=myleave`
- **Where users go next**:
  - User taps a colleague's avatar in TeamAwayList → optionally navigates to `/(tabs)/employees?id=<userId>` (colleague's public profile)
- **Back button behavior**: standard — back goes to previous tab or home.

### 6. Duplicates / overlaps
- **Partial overlap with `/(employee)/time-off.tsx` (Screen 50)**: that screen shows the employee's own leave balances + history (a focused self-service view). This calendar screen also shows own balances in the "My Leave" tab.
- **Resolution**: `/(employee)/time-off.tsx` is the focused, single-purpose view (just balances + history list, no calendar grid, no team tab). `/(tabs)/calendar.tsx` is the comprehensive view with calendar + team + approvals.
- The dashboard's "Apply Leave" CTA goes to `/(tabs)/calendar?tab=myleave` (not to `/(employee)/time-off`).
- The dashboard's "See your leave balance" CTA (welcome aboard banner) goes to `/(employee)/time-off` (the focused view).

### 7. Open questions

**Q13.1**: Should the "Team" tab be visible to employees (who don't have direct reports)? Two options:
- **(a)** Hide the "Team" tab entirely for employees. They see only "My Leave" + "Calendar".
- **(b)** Show the "Team" tab but it displays the company-wide TeamAwayList (who's away this week) — no PendingApprovals section. Useful for employees to know who's out.

My recommendation: **(b)** — employees benefit from seeing who's away (planning purposes). Just hide the PendingApprovals section for them. Confirm?

**Q13.2**: Currently the per-row RLS for `leave_requests` does NOT grant `update` to `Role.user(self)` — only to manager/HR/admin/owner. This means an employee CANNOT cancel their own pending request (since cancel = update status to 'cancelled'). Two options:
- **(a)** Allow self-update but only for the `status` field transition `pending → cancelled` (not `pending → approved`). This requires field-level RLS which Appwrite doesn't have. So we'd need to trust the client to only send `status: 'cancelled'` and rely on audit logs to catch abuse.
- **(b)** Add a separate API route `POST /api/leave/[id]/cancel` that validates `user_id === callerUserId && status === 'pending'` then updates the row. Server-side enforcement.
- **(c)** Allow self-update on `leave_requests` (give `Role.user(self)` update permission) but accept the risk that a malicious employee could set `status: 'approved'` themselves. Audit log catches it; HR fixes manually.

My recommendation: **(b)** — small API route, server-side enforcement, audit logged. Better than (c) for HR data integrity. Confirm?

**Q13.3 (resolved + researched)**: Yes — use Appwrite's event-triggered Cloud Functions.

**Research findings** (verified from Appwrite docs):
- Appwrite 2.0 supports event triggers on TablesDB rows. Event format: `databases.[DATABASE_ID].tables.[TABLE_ID].rows.*.create`.
- When a `notifications` row is created, the CF fires with the event name in `x-appwrite-event` header + the full row payload in the body.
- The CF then calls `messaging.createPush(...)` from the Appwrite Server SDK to send a real push notification.

**Push notification pipeline** (verified):
1. Client (Expo app) requests push permission on app launch.
2. Client registers directly with **APNs** (iOS) or **FCM** (Android) — NOT with Expo's push token service.
   - On iOS: use `expo-notifications` to get the native APNs token (yes, we still install `expo-notifications` for the client-side token registration + permission flow, but we DON'T use Expo's relay service).
   - On Android: configure Firebase in `app.json`, get the FCM token.
3. Client calls `account.createPushTarget({ targetId, identifier: token })` to register the native token with Appwrite Messaging.
4. When a notification needs to be sent, the client (or CF) writes a row to the `notifications` table.
5. The event-triggered CF fires, looks up the target user's push target via `messaging.listTargets({ userId })`, and calls `messaging.createPush({ targets, title, body, data })`.
6. Appwrite routes the push through APNs/FCM to the user's device.
7. The native OS shows the notification banner.

**Setup steps** (one-time, in Appwrite Console):
1. Messaging → Providers → Add → Push → APNs: upload `.p8` auth key from Apple Developer.
2. Messaging → Providers → Add → Push → FCM: upload Firebase service account JSON.
3. Create CF `sendPushNotification` triggered on `databases.*.tables.notifications.rows.*.create`.

**Conclusion**: real Expo push notifications work via Appwrite Messaging, with the CF as the bridge. No separate `expo-server-sdk` needed.

**Q13.4 (resolved)**: Client-side gates are sufficient for UX hints. Per user: "no one can use the backend without our app which will be maintained by us" — so we don't need to defend against direct API access (CORS + Appwrite platform restrictions already block that). Client-side validation (disable submit if requested > remaining balance) is enough. Audit logs catch any attempt to bypass.

**Q13.5 (resolved + reversed)**: Keep `reason` on `leave_requests` table. Per user: "we need to consolidate for now as much as possible because our launch will happen on appwrite cloud, we are limited on read write operations."

**Approach**: instead of splitting into a separate `leave_request_reasons` table (which doubles our read/write operations for every leave request), keep `reason` as a column on `leave_requests`. The per-row RLS still enforces privacy — only the requester + their manager + HR/admin/owner can read the row at all. Other employees don't see the row in queries (they only see approved leaves via the calendar, where the row's RLS doesn't grant them read — see below).

**Wait — there's a contradiction**: the company calendar needs to show approved leaves to ALL employees (for planning). But if `leave_requests` RLS only grants read to self + manager + HR+, employees can't see approved leaves for colleagues.

**Resolution**: when a leave is approved, the client creates a SECOND row in a `calendar_events` table (a denormalized view) with these fields: `company_id`, `user_id`, `user_name`, `leave_type`, `start_date`, `end_date`, `created_at`. RLS on `calendar_events` = `Role.team(companyId)` (all company members read). This table has NO `reason` field. The calendar screen queries `calendar_events`, not `leave_requests`.

**Trade-off**: 1 extra write per approved leave (the `calendar_events` row), but saves the per-row RLS complexity of having to manage two RLS layers on `leave_requests`. And employees only ever query `calendar_events` (1 table) for the calendar view, not `leave_requests`.

**Confirmed approach**:
- `leave_requests` table: contains `reason` field. RLS = self + manager + HR+. Used for: my requests, manager approvals, HR view.
- `calendar_events` table: denormalized view of approved leaves. RLS = `Role.team(companyId)`. Used for: company-wide calendar. Written when leave is approved, deleted when leave is cancelled/terminated.

This is the consolidation strategy we'll apply across the schema: **denormalize for read efficiency, write to multiple tables only when the data needs different RLS**.

### 8. Implementation status
- [x] File exists (current — 71 lines, hardcoded)
- [x] Decision: "Team" tab visible to employees (without PendingApprovals) (Q13.1)
- [x] Decision: leave cancel via API route (Q13.2)
- [x] Decision: push notifications via Appwrite event-triggered CF + APNs/FCM (Q13.3, researched)
- [x] Decision: client-side UX hint for leave balance (Q13.4)
- [x] Decision: keep `reason` on `leave_requests`, add `calendar_events` denormalized table (Q13.5)
- [x] Added Screen 2c — local SQLite cache plan
- [ ] Replace hardcoded `USER_ROLE` with `useSession().roles[]`
- [ ] Replace empty `handleApply` with real form submission
- [ ] `LeaveBalanceRow` wired to `leave_balances` table (via `useCachedQuery`)
- [ ] `QuickApplyForm` wired to `leave_requests` write (client SDK)
- [ ] `MyRequestsList` wired to `leave_requests` (filtered by `user_id = self`, cached)
- [ ] `CalendarGrid` wired to `calendar_events` table (NEW — denormalized approved leaves)
- [ ] `UpcomingHolidays` wired to `holidays` table (cached, 1-day TTL)
- [ ] `TeamAwayList` adapts by role (manager: direct reports; hr+: all)
- [ ] `TeamLeaveSummary` aggregates by role
- [ ] `PendingApprovals` wired to `leave_requests` (status = pending, filtered by role)
- [ ] "Approve" / "Reject" buttons wired (client SDK updates + `calendar_events` write + `notifications` write + audit log)
- [ ] `POST /api/leave/[id]/cancel` API route created (per Q13.2)
- [ ] CF `sendPushNotification` created + triggered on `notifications.rows.*.create` event (per Q13.3)
- [ ] Schema: add `calendar_events` table (per Q13.5)
- [ ] Appwrite Console: configure APNs + FCM providers (per Q13.3)
- [ ] Client: register push target via `account.createPushTarget()` on login (per Q13.3)
- [ ] Tested on iOS + Android

---


<a id="screen-14"></a>
## Screen 14 of 65: `app/(tabs)/announcements.tsx` — Company announcements feed

### 1. Identity
- **File**: `app/(tabs)/announcements.tsx` (exists — 70 lines, currently uses hardcoded mock data from `CATEGORIES`, `FEATURED_ANNOUNCEMENT`, `LIST_ANNOUNCEMENTS`)
- **Route**: `/(tabs)/announcements`
- **Group**: `(tabs)`
- **Layout**: `app/(tabs)/_layout.tsx`
- **Purpose**: Company-wide announcements feed. Shows: header with bell icon, featured announcement (sticky), category filter chips, list of all announcements (newest first). Pagination via "Load More" button.

### 2. Who is this for?
- **Roles that can access**: all (`employee` / `manager` / `hr` / `administrator` / `owner`)
- **Tier gate**: all tiers (Announcements is a core feature — always enabled per Phase 4)
- **Feature gate**: none — always visible
- **Department scope**: company-wide (announcements are NOT department-scoped — every company member sees every announcement)

### 3. What data does it receive?

**Reads from `useSession()`**:
- `user.$id`, `activeTenantId`, `roles[]` — for determining if user can create + globally-pin announcements (HR+ only)

**Appwrite reads** (via `useCachedQuery` — read-through local SQLite cache, per Screen 2c):

```typescript
// 1. Globally-pinned announcements (the featured carousel)
//    is_pinned is a boolean on the announcements table, set by HR/admin/owner.
//    Multiple can be pinned; UI shows them in a carousel at the top.
const { data: pinnedAnnouncements } = useCachedQuery(
  'announcements',
  [
    Query.equal('company_id', session.activeTenantId),
    Query.equal('is_pinned', true),
    Query.orderDesc('pinned_at'),  // most recently pinned first
  ],
  { ttlMs: 5 * 60 * 1000, limit: 10 }  // 5 min TTL, max 10 pinned
);
// RLS: read = Role.team(companyId) — all company members see pinned announcements.

// 2. List of announcements (paginated, cursor-based, newest first)
//    Excludes pinned ones from the list (they show in the carousel above).
const [cursor, setCursor] = useState<string | undefined>(undefined);
const [allAnnouncements, setAllAnnouncements] = useState<Announcement[]>([]);

const { data: page, isLoading, isStale, hasMore, loadMore } = useCachedQuery(
  'announcements',
  [
    Query.equal('company_id', session.activeTenantId),
    Query.equal('is_pinned', false),  // pinned ones shown separately
    // Apply category filter if activeCategory !== 'all'
    ...(activeCategory !== 'all' ? [Query.equal('category', activeCategory)] : []),
    Query.orderDesc('created_at'),
  ],
  { ttlMs: 5 * 60 * 1000, limit: 25, cursor }  // 25 per page, cursor pagination
);
// Accumulate pages: when `loadMore()` is called, the new page is appended to allAnnouncements.

// 3. Categories for the filter chips — derived from the announcement_category enum
const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'company_update', label: 'Company' },
  { id: 'event', label: 'Events' },
  { id: 'holiday', label: 'Holidays' },
  { id: 'achievement', label: 'Recognition' },
  { id: 'urgent', label: 'Urgent' },
  // etc.
];

// 4. User's LOCAL pins (personal — stored only in SQLite, never in Appwrite)
//    These are announcements the user wants to keep visible at the top of THEIR list.
//    Stored in a separate local table (NOT cached_rows — this is purely local data, not a cache of Appwrite data).
const localPinnedIds: string[] = await getLocalPinnedAnnouncements(session.user.$id);
// → returns an array of announcement IDs the user has pinned for themselves.
// → These render at the top of the user's list, ABOVE the global carousel (or inline — UX TBD).
```

**Appwrite writes** (client SDK, hit Appwrite directly per Screen 2c §5):

```typescript
// Toggle GLOBAL pin on an announcement (HR/admin/owner only)
async function toggleGlobalPin(announcementId: string, isCurrentlyPinned: boolean) {
  // Role check (client-side UX hint; RLS enforces server-side)
  if (!session.isHR && !session.isAdministrator && !session.isOwner) {
    showToast('Only HR, administrators, or owners can pin announcements globally.');
    return;
  }

  try {
    await tablesDB.updateRow({
      databaseId, tableId: 'announcements',
      rowId: announcementId,
      data: {
        is_pinned: !isCurrentlyPinned,
        pinned_at: !isCurrentlyPinned ? new Date().toISOString() : null,
        pinned_by: !isCurrentlyPinned ? session.user.$id : null,
      },
    });
    await invalidateCacheForTable('announcements');
    showToast(!isCurrentlyPinned ? 'Announcement pinned globally' : 'Announcement unpinned');
  } catch (err) {
    showToast(err.code === 'NETWORK_ERROR'
      ? 'You are offline. Please reconnect and try again.'
      : `Failed to ${isCurrentlyPinned ? 'unpin' : 'pin'}: ${err.message}`
    );
  }
}

// Toggle LOCAL pin (personal — user pins for themselves; stored in local SQLite only)
async function toggleLocalPin(announcementId: string, isCurrentlyLocallyPinned: boolean) {
  // No Appwrite call — this is purely local state.
  const db = await getDb();
  if (isCurrentlyLocallyPinned) {
    await db.runAsync(
      'DELETE FROM local_pinned_announcements WHERE user_id = ? AND announcement_id = ?',
      [session.user.$id, announcementId]
    );
  } else {
    await db.runAsync(
      'INSERT OR IGNORE INTO local_pinned_announcements (user_id, announcement_id, pinned_at) VALUES (?, ?, ?)',
      [session.user.$id, announcementId, Date.now()]
    );
  }
  // Update React state — UI re-renders with the announcement moving to/from the local-pinned section.
}

// Create announcement (HR+ only)
async function createAnnouncement(data: {
  title: string;
  body: string;
  category: 'company_update' | 'event' | 'holiday' | 'achievement' | 'urgent' | ...;
  is_pinned?: boolean;
}) {
  if (!session.isHR && !session.isAdministrator && !session.isOwner) {
    throw new Error('Only HR, administrators, or owners can create announcements.');
  }
  await tablesDB.createRow({
    databaseId, tableId: 'announcements',
    rowId: ID.unique(),
    data: {
      company_id: session.activeTenantId,
      author_id: session.user.$id,
      title: data.title,
      body: data.body,
      category: data.category,
      is_pinned: data.is_pinned ?? false,
      pinned_at: data.is_pinned ? new Date().toISOString() : null,
      pinned_by: data.is_pinned ? session.user.$id : null,
      created_at: new Date().toISOString(),
    },
    permissions: [
      // All company members can read
      Permission.read(Role.team(session.activeTenantId)),
      // Only the author + HR/admin/owner can update or delete
      Permission.update(Role.user(session.user.$id)),
      Permission.update(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
      Permission.delete(Role.user(session.user.$id)),
      Permission.delete(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
    ],
  });
  await invalidateCacheForTable('announcements');
  // The CF triggered on announcements.rows.*.create will send a push to all company members (per Q14.5).
}

// Edit announcement (HR/admin/owner only, or own post)
// Delete announcement (HR/admin/owner only, or own post)
// → same pattern: client SDK updateRow / deleteRow + cache invalidation.
```

**API route calls**: none — all reads + writes are client SDK.

**Cloud Function calls**: none on this screen. But a CF triggered on `announcements.rows.*.create` (event-triggered per Screen 13 Q13.3 pattern) will:
1. Look up all company members' push targets via `messaging.listTargets()`.
2. Call `messaging.createPush({ targets, title, body, data })` for each user.
3. Also write a `notifications` table row per user (in-app notification).

This means **every announcement = push notification to every company member** (per Q14.5 resolution).

### 4. Buttons / actions

| # | Button | Component | Action | Triggers | Navigates to | Role-gated? |
|---|---|---|---|---|---|---|
| 1 | Bell icon (header) | `Header onBellPress` | `onPress` | — | `/(settings)/notifications` (push) | all |
| 2 | Globally-pinned announcement card (carousel) | `FeaturedAnnouncementCard onPress` | `onPress` | — | opens announcement detail modal (inline) | all |
| 3 | "Pin globally" button (on a pinned card) | inline button | `onPress` | `toggleGlobalPin(announcementId, true)` (HR+ only — opens unpin confirmation) | stays on screen | hr / administrator / owner only |
| 4 | Category filter chip | `CategoryFilters onSelect` | `onPress` | sets `activeCategory`, resets cursor, re-fetches | stays on screen | all |
| 5 | Announcement card (tap) | `AnnouncementCard` | `onPress` | — | opens announcement detail modal (inline) | all |
| 6 | "Pin locally" icon (star icon on card) | `AnnouncementCard onLocalPinPress` | `onPress` | `toggleLocalPin(announcementId, isLocallyPinned)` | stays on screen, icon toggles, card moves to/from "My Pinned" section at top | all |
| 7 | "Load More" button (footer) | `LoadMoreButton onPress` | `onPress` | calls `loadMore()` — fetches next page via cursor | stays on screen, appends new items | all |
| 8 | "New Announcement" FAB | floating action button | `onPress` | — | opens create-announcement modal | hr / administrator / owner only |
| 9 | "Edit Announcement" (long-press card) | `AnnouncementCard onLongPress` | `onPress` | — | opens edit-announcement modal | author / hr / administrator / owner only |
| 10 | "Pin globally" toggle (in edit modal) | toggle in modal | `onPress` | `toggleGlobalPin(announcementId, !is_pinned)` | stays on screen | hr / administrator / owner only |
| 11 | "Delete" (in edit modal) | button in modal | `onPress` | `tablesDB.deleteRow('announcements', id)` + cache invalidation | stays on screen, removes from list | author / hr / administrator / owner only |

### 5. Routing
- **Where users arrive from**:
  - Tab bar "Updates" tap (`/(tabs)/_layout.tsx`)
  - Push notification tap (when a new announcement is posted, the CF sends a push → tapping it opens this screen)
- **Where users go next**:
  - Tap bell icon → `/(settings)/notifications`
  - Tap announcement → inline detail modal (no navigation, just shows full text + comments)
  - (Future) Tap "New Announcement" FAB → inline create modal
- **Back button behavior**: standard — back goes to previous tab or home.

### 6. Duplicates / overlaps
None. The announcements screen is distinct from notifications (`/(settings)/notifications.tsx` — per-user history) and from the dashboard's announcements preview card (which links here).

### 7. Open questions (RESOLVED per user direction)

**Q14.1 (resolved)**: No likes, no comments, no bookmarks. Announcements are one-way messages (HR+ posts, employees read). Only two interactive features remain: **global pin** (HR+) and **local pin** (personal, stored in local SQLite).

**Q14.2 (resolved)**: No auto-read tracking. Too many writes.

**Q14.3 (resolved)**: HR+ only can create announcements. Managers ask HR if they want to broadcast.

**Q14.4 (resolved)**: Multiple announcements can be globally pinned simultaneously (shown in a carousel). No artificial limit (max 10 to keep the carousel manageable). HR+ decides which ones to pin.

**Q14.5 (resolved)**: Push notification for EVERY announcement, regardless of category. The CF triggered on `announcements.rows.*.create` sends a push to every company member. This is the user's explicit choice — they want announcements to be loud.

**Local pin storage** (NEW per user direction):
- Local pins are stored ONLY in local SQLite (in a `local_pinned_announcements` table), never in Appwrite.
- Schema: `user_id TEXT, announcement_id TEXT, pinned_at INTEGER` (PRIMARY KEY = user_id + announcement_id).
- Survives app restarts (persists in the SQLite file).
- Cleared on sign out (along with all other cache — per Screen 2c §8).
- No sync to Appwrite (truly personal — if the user signs in on another device, their local pins don't carry over). This is acceptable — local pins are a UX convenience, not user data.

### 8. Implementation status
- [x] File exists (current — 70 lines, hardcoded)
- [x] Decision: no likes, no comments, no bookmarks (Q14.1)
- [x] Decision: no auto-read tracking (Q14.2)
- [x] Decision: HR+ only can create announcements (Q14.3)
- [x] Decision: multiple globally-pinned, shown in carousel (Q14.4)
- [x] Decision: push for every announcement (Q14.5)
- [x] Decision: local pin stored in SQLite only, not synced to Appwrite
- [ ] Replace hardcoded `FEATURED_ANNOUNCEMENT` with `useCachedQuery` for globally-pinned announcements (carousel)
- [ ] Replace hardcoded `LIST_ANNOUNCEMENTS` with `useCachedQuery` for paginated list (cursor, excludes pinned)
- [ ] Replace hardcoded `CATEGORIES` with static enum (already correct — these are app constants)
- [ ] Add `local_pinned_announcements` table to SQLite schema (in `lib/local-cache/schema.ts`)
- [ ] Implement `toggleGlobalPin()` (HR+ only, client SDK update + cache invalidation)
- [ ] Implement `toggleLocalPin()` (all users, local SQLite write only)
- [ ] Implement `createAnnouncement()` (HR+ only, client SDK create + cache invalidation)
- [ ] Implement `editAnnouncement()` (author / HR+ only)
- [ ] Implement `deleteAnnouncement()` (author / HR+ only)
- [ ] "New Announcement" FAB (HR+ only)
- [ ] "Edit Announcement" long-press menu (author / HR+ only)
- [ ] "Pin globally" toggle in edit modal (HR+ only)
- [ ] "My Pinned" section at top of list (local pins)
- [ ] Push notification CF triggered on `announcements.rows.*.create` (all categories)
- [ ] Schema: add `is_pinned`, `pinned_at`, `pinned_by` columns to `announcements` table (if not already present)
- [ ] Tested on iOS + Android (cursor pagination + carousel + local pin persistence)

---

<a id="screen-15"></a>
## Screen 15 of 65: `app/(tabs)/employees.tsx` — Employee directory (public profiles)

### 1. Identity
- **File**: `app/(tabs)/employees.tsx` (exists — 76 lines, currently uses hardcoded `EMPLOYEES` + `DEPARTMENTS` mock data + client-side filtering via `useMemo`)
- **Route**: `/(tabs)/employees`
- **Group**: `(tabs)`
- **Layout**: `app/(tabs)/_layout.tsx`
- **Purpose**: Browse the company employee directory. Shows: header with search bar, department filter pills (horizontal scroll), paginated list of employee cards (avatar, name, job title, department, status badge). Tapping a card opens the colleague's public profile.

### 2. Who is this for?
- **Roles that can access**: all (`employee` / `manager` / `hr` / `administrator` / `owner`)
- **Tier gate**: all tiers (Employee Directory is a core feature — always enabled per Phase 4)
- **Feature gate**: none — always visible
- **Department scope**: company-wide (all company members can see all colleagues' public profiles via `Role.team(companyId)` RLS)

### 3. What data does it receive?

**Query params** (from dashboard CTAs and deep links):
- `?filter=reports` — manager view: show only direct reports (manager role only)
- `?filter=department&dept=<deptId>` — pre-filter by a specific department
- `?id=<userId>` — open a specific employee's profile directly (deep link from notifications, etc.)

**Reads from `useSession()`**:
- `user.$id`, `activeTenantId`, `roles[]`, `directReports[]` — for `?filter=reports` mode
- `profile.department_id` — for default department filter

**Appwrite reads** (via `useCachedQuery` — read-through local SQLite cache, per Screen 2c):

```typescript
// 1. Department list (for filter pills) — fetched once, cached 1 hour
const { data: departments } = useCachedQuery(
  'departments',
  [
    Query.equal('company_id', session.activeTenantId),
    Query.orderAsc('name'),
  ],
  { ttlMs: 60 * 60 * 1000, limit: 100 }  // 1 hour TTL, max 100 departments
);
// RLS: read = Role.team(companyId) — all company members see all departments.

// 2. Employee list (paginated, cursor-based) — filtered by search + department
const [cursor, setCursor] = useState<string | undefined>(undefined);
const [allEmployees, setAllEmployees] = useState<Employee[]>([]);

// Build the query based on active filters
const queries: any[] = [
  Query.equal('company_id', session.activeTenantId),
  Query.equal('employment_status', 'active'),  // hide terminated employees by default
];

// Department filter
if (activeDepartment !== 'All') {
  const dept = departments.find(d => d.name === activeDepartment);
  if (dept) queries.push(Query.equal('department_id', dept.$id));
}

// Search filter — Appwrite Query.search() does full-text search across indexed columns
if (searchQuery.trim()) {
  queries.push(Query.search('full_name', searchQuery.trim()));
  // OR if full_name isn't indexed for search, fall back to:
  // queries.push(Query.startsWith('full_name', searchQuery.trim()));
  // We'll use startsWith for simplicity — Appwrite's search() requires a full-text index.
}

// Manager "direct reports" filter
if (filterMode === 'reports') {
  queries.push(Query.equal('reports_to', session.user.$id));
}

queries.push(Query.orderAsc('full_name'));

const { data: page, isLoading, isStale, hasMore, loadMore } = useCachedQuery(
  'users',
  queries,
  { ttlMs: 5 * 60 * 1000, limit: 25, cursor }  // 5 min TTL, 25 per page, cursor pagination
);
// RLS: read = Role.team(companyId) — all company members can read the `users` table.
//       (The `users_sensitive` table with salary etc. has stricter RLS — only HR+ can read.)

// 3. Employee status counts (for filter tabs: All / Active / On Leave / Probation)
//    This is a separate query — we fetch the total count per status.
//    Actually, Appwrite doesn't support COUNT queries directly. We have two options:
//    (a) Fetch all employees (paginated) and count client-side — expensive for large companies.
//    (b) Maintain a denormalized `company_stats` table updated by a CF on users.rows.*.create/delete.
//    For MVP: skip the status counts. Just show "All" + department filters.
```

**Appwrite writes**: none — this screen is read-only (browsing the directory). Writes happen on the colleague's profile screen (Screen 16) or the admin employee management screen (Screen 21/27).

**API route calls**: none.

**Cloud Function calls**: none.

### 4. Buttons / actions

| # | Button | Component | Action | Triggers | Navigates to | Role-gated? |
|---|---|---|---|---|---|---|
| 1 | Search bar | `EmployeeHeader onSearchChange` | `onChangeText` | sets `searchQuery`, debounces 300ms, resets cursor, re-fetches | stays on screen | all |
| 2 | Department filter pill | `DepartmentFilterPills onSelect` | `onPress` | sets `activeDepartment`, resets cursor, re-fetches | stays on screen | all |
| 3 | "All" department pill | `DepartmentFilterPills` | `onPress` | sets `activeDepartment = 'All'`, resets cursor, re-fetches | stays on screen | all |
| 4 | Employee card (tap) | `EmployeeCard onPress` | `onPress` | — | `/(tabs)/profile?userId=<colleagueUserId>` (push) — opens colleague's public profile | all |
| 5 | (Implicit) scroll to bottom | `FlatList onEndReached` | n/a | calls `loadMore()` — fetches next page via cursor | stays on screen, appends new items | all |
| 6 | (Future) "My Reports" toggle | filter chip | `onPress` | sets `filterMode = 'reports'`, resets cursor, re-fetches with `reports_to = self` | stays on screen | manager only |

### 5. Routing
- **Where users arrive from**:
  - Tab bar "Team" tap (`/(tabs)/_layout.tsx`)
  - Dashboard "Team Directory" shortcut → `/(tabs)/employees`
  - Dashboard "My Team" quick action (managers only) → `/(tabs)/employees?filter=reports`
  - Calendar screen "Team Away" → taps a colleague → `/(tabs)/employees?id=<userId>`
  - Push notification tap (when a colleague joins the company) → `/(tabs)/employees?id=<userId>`
- **Where users go next**:
  - Tap employee card → `/(tabs)/profile?userId=<colleagueUserId>` — opens the colleague's public profile (Screen 16, which handles both "own profile" and "colleague profile" modes based on the `userId` query param)
- **Back button behavior**: standard — back goes to previous tab or home.

### 6. Duplicates / overlaps
**MAJOR DUPLICATE FLAG** — this screen overlaps with TWO other employee-related screens:
- `app/(admin-tabs)/employees.tsx` (Screen 27) — admin employee management (CRUD, terminate, role change)
- `app/(admin)/employee-mgmt.tsx` (Screen 21) — possibly the same as Screen 27? (flagged in TOC as duplicate)

**Resolution**: this screen (`(tabs)/employees.tsx`) is the **read-only public directory** for ALL roles. It shows colleagues' public profiles (name, job title, department, avatar, employment status). It does NOT have admin actions (invite, terminate, role change).

The admin screens (21 and 27) are separate — they're for HR/admin/owner to manage employees (CRUD, terminate, role change, bulk import). They have different UI and different RLS permissions.

The current file's `handleEmployeePress = (_employee: Employee) => {}` is empty — it needs to navigate to the colleague's profile.

### 7. Open questions (RESOLVED)

**Q15.1 (resolved)**: Tap employee card → `/(tabs)/profile?userId=<colleagueId>`. Reuse the profile screen (Screen 16) with a `userId` param. Fewer screens, simpler navigation.

**Q15.2 (resolved)**: Search by `full_name` + `job_title` (not department — that's a separate filter). Requires Appwrite full-text index on both columns.

**Q15.3 (resolved)**: Only active employees in directory. Terminated employees are hidden (their `users` row stays with `employment_status = 'terminated'`, but the directory filters by `active`). HR+ can see terminated employees via the admin employee-mgmt screen (Screen 21).

**Q15.4 (resolved)**: No employee count per department for MVP. Just show department names on the filter pills.

**Q15.5 (resolved)**: Direct reports only for managers (`reports_to = self`). No indirect/skip-level reports for MVP.

### 8. Implementation status
- [x] File exists (current — 76 lines, hardcoded)
- [x] Decision: tap employee card → `/(tabs)/profile?userId=<colleagueId>` (Q15.1)
- [x] Decision: search by full_name + job_title (Q15.2)
- [x] Decision: only active employees in directory (Q15.3)
- [x] Decision: no employee count per department (Q15.4)
- [x] Decision: direct reports only for managers (Q15.5)
- [ ] Replace hardcoded `EMPLOYEES` with `useCachedQuery` for `users` table (cursor pagination)
- [ ] Replace hardcoded `DEPARTMENTS` with `useCachedQuery` for `departments` table (1-hour TTL)
- [ ] Implement search with debounce (300ms) — `Query.search('full_name', q)` + `Query.search('job_title', q)` (or startsWith fallback)
- [ ] Implement department filter — `Query.equal('department_id', deptId)`
- [ ] Implement `?filter=reports` mode — `Query.equal('reports_to', session.user.$id)` (managers only)
- [ ] Implement `?id=<userId>` deep link — auto-navigate to colleague profile
- [ ] Wire `handleEmployeePress` to navigate to `/(tabs)/profile?userId=<colleagueId>`
- [ ] Appwrite Console: create full-text index on `users.full_name` and `users.job_title` (for `Query.search()`)
- [ ] Infinite scroll via `loadMore()` + cursor pagination
- [ ] Empty state UI ("No employees found" / "No direct reports")
- [ ] Tested on iOS + Android (search + filter + pagination + deep link)

---


<a id="screen-16"></a>
## Screen 16 of 65: `app/(tabs)/profile.tsx` — Own profile + colleague profile (dual mode)

### 1. Identity
- **File**: `app/(tabs)/profile.tsx` (exists — 124 lines, currently uses hardcoded mock data: "Sarah Kim", "sarah.kim@keystone.app", etc.)
- **Route**: `/(tabs)/profile`
- **Group**: `(tabs)`
- **Layout**: `app/(tabs)/_layout.tsx`
- **Purpose**: Shows a user profile. **Dual mode** based on `userId` query param:
  - **Own profile mode** (no `userId` param, or `userId === session.user.$id`): shows own profile with edit buttons for avatar/phone/address/emergency contact + quick actions (sign out, settings, etc.).
  - **Colleague profile mode** (`userId !== session.user.$id`): shows a colleague's public profile (read-only, no edit buttons, no quick actions). Visible fields are limited by RLS.

### 2. Who is this for?
- **Roles that can access**: all (`employee` / `manager` / `hr` / `administrator` / `owner`)
- **Tier gate**: all tiers
- **Feature gate**: none — Profile is a core feature
- **Department scope**: any company member's profile is viewable (RLS enforces `Role.team(companyId)` read on `users` table)

### 3. What data does it receive?

**Query params**:
- `?userId=<id>` — optional. If absent or equals `session.user.$id` → own profile mode. If present and different → colleague profile mode.

**Reads from `useSession()`**:
- `user.$id`, `user.email`, `user.name` — for own profile mode
- `profile.*` (level, reports_to, department_id, employment_status, join_date, phone, location, emergency_contact_*) — for own profile mode
- `roles[]` — for determining what edit buttons to show

**Appwrite reads** (via `useCachedQuery`):

```typescript
// Determine whose profile we're viewing
const { userId: queryUserId } = useLocalSearchParams();
const isOwnProfile = !queryUserId || queryUserId === session.user.$id;
const targetUserId = isOwnProfile ? session.user.$id : queryUserId as string;

// 1. Fetch the target user's profile (own or colleague)
const { data: userProfile, isLoading } = useCachedQuery(
  'users',
  [Query.equal('$id', targetUserId)],
  { ttlMs: 5 * 60 * 1000, limit: 1 }  // 5 min TTL, single row
);
// RLS: read = Role.team(companyId) — all company members can read the `users` table.
// So a colleague's profile is readable. But the row only contains PUBLIC fields:
//   $id, email, full_name, avatar_url, company_id, job_title, level, reports_to,
//   department_id, location_id, employment_type, employment_status, join_date.
//
// SENSITIVE fields (salary, emergency_contact_*, phone, address) are in a SEPARATE
// `users_sensitive` table with stricter RLS:
//   read = Role.user(self) + Role.team(companyId, ['hr', 'administrator', 'owner']).
// So when viewing a colleague's profile, we can't see their phone/emergency contact/salary.

// 2. If HR+ viewing a colleague, also fetch their sensitive data
const canSeeSensitive = isOwnProfile || session.isHR || session.isAdministrator || session.isOwner;
const { data: userSensitive } = useCachedQuery(
  'users_sensitive',
  [Query.equal('user_id', targetUserId)],
  { ttlMs: 5 * 60 * 1000, limit: 1, enabled: canSeeSensitive }  // only fetch if permitted
);

// 3. Fetch the target user's department (for display name)
const { data: department } = useCachedQuery(
  'departments',
  [Query.equal('$id', userProfile?.department_id)],
  { ttlMs: 60 * 60 * 1000, limit: 1, enabled: !!userProfile?.department_id }
);

// 4. Fetch the target user's manager (for "Reports to" field)
const { data: manager } = useCachedQuery(
  'users',
  [Query.equal('$id', userProfile?.reports_to)],
  { ttlMs: 5 * 60 * 1000, limit: 1, enabled: !!userProfile?.reports_to }
);

// 5. Stats row — for own profile: leave balance, attendance %, payslips count.
//    For colleague profile: only public stats (join_date tenure, level).
const { data: leaveBalances } = useCachedQuery(
  'leave_balances',
  [
    Query.equal('user_id', targetUserId),
    Query.equal('year', currentYear),
  ],
  {
    ttlMs: 30 * 1000,  // 30 sec TTL
    limit: 10,
    enabled: isOwnProfile || canSeeSensitive,  // only own or HR+ can see leave balances
  }
);
// RLS: read = Role.user(self) + Role.team(companyId, ['hr', 'administrator', 'owner']).
// So employees can't see colleagues' leave balances — only their own or HR+ can see all.
```

**Appwrite writes** (own profile mode only — colleague profile is read-only):

```typescript
// Edit avatar (own profile only)
async function updateAvatar(fileUri: string) {
  // 1. Upload the file to Storage (employee-documents bucket or a dedicated avatars bucket)
  const fileId = ID.unique();
  const file = await storage.createFile(
    'avatars',  // bucket ID
    fileId,
    InputFile.fromUri(fileUri),
    [
      Permission.read(Role.user(session.user.$id)),
      Permission.read(Role.team(session.activeTenantId)),  // all company members can see avatar
      Permission.update(Role.user(session.user.$id)),
      Permission.delete(Role.user(session.user.$id)),
    ]
  );

  // 2. Update the users row with the new avatar_url
  await tablesDB.updateRow({
    databaseId, tableId: 'users',
    rowId: session.user.$id,
    data: { avatar_url: file.$id },  // store the file ID; client resolves to view URL
  });

  // 3. Invalidate cache
  await invalidateCacheForTable('users');
  await session.refresh();  // update session context with new avatar
}

// Edit phone / location / emergency contact (own profile only)
async function updatePersonalInfo(fields: { phone?: string; location?: string; emergency_contact_name?: string; emergency_contact_phone?: string }) {
  // These fields are in the `users_sensitive` table (not the public `users` table).
  // The user can update their own sensitive row.
  await tablesDB.updateRow({
    databaseId, tableId: 'users_sensitive',
    rowId: sensitiveRowId,  // looked up via user_id = self
    data: fields,
  });
  await invalidateCacheForTable('users_sensitive');
}

// Note: the user CANNOT update these fields on their own:
//   - job_title, level, reports_to, department_id, employment_type, employment_status
//   These are HR+ only. RLS on `users` table:
//     update = Role.team(companyId, ['hr', 'administrator', 'owner']).
//   So if an employee tries to update their job_title, Appwrite rejects with 403.
//   The client UI simply doesn't show edit buttons for these fields in own-profile mode.
```

**API route calls**: none — all reads + writes are client SDK.

**Cloud Function calls**: none.

### 4. Buttons / actions

| # | Button | Component | Action | Triggers | Navigates to | Role-gated? |
|---|---|---|---|---|---|---|
| 1 | Avatar (tap to edit) | `AvatarWithEdit onEdit` | `onPress` | opens image picker (camera/library) → `updateAvatar(fileUri)` | stays on screen | own profile only |
| 2 | "Edit Personal Info" | `PersonalInfoCard` edit button | `onPress` | opens edit modal → `updatePersonalInfo(fields)` | stays on screen | own profile only |
| 3 | "Edit Work Info" | `WorkInfoCard` edit button | `onPress` | — | `/(admin)/employee-mgmt?userId=<id>&action=edit` (push) — navigates to admin employee management screen for HR+ editing | hr / administrator / owner only (button hidden for others) |
| 4 | Quick action: "Settings" | `QuickActions` | `onPress` | — | `/(settings)/settings` (push) | own profile only |
| 5 | Quick action: "Notifications" | `QuickActions` | `onPress` | — | `/(settings)/notifications` (push) | own profile only |
| 6 | Quick action: "Sign Out" | `QuickActions` | `onPress` | `session.signOut()` | `/(auth)/login` (replace) | own profile only |
| 7 | Quick action: "Billing & Plan" | `QuickActions` | `onPress` | — | `/(settings)/billing` (push) | owner only (button hidden for others) |
| 8 | (Colleague profile) "Send Message" | `QuickActions` | `onPress` | — | (future) opens chat screen | colleague profile only |
| 9 | (Colleague profile) "View Team" | `QuickActions` | `onPress` | — | `/(tabs)/employees?filter=department&dept=<deptId>` | colleague profile only |
| 10 | (Manager viewing report) "Approve Leave" | `QuickActions` | `onPress` | — | `/(tabs)/calendar?tab=pending` | manager viewing direct report only |

### 5. Routing
- **Where users arrive from**:
  - Tab bar "Profile" tap → own profile mode
  - Employee directory (`/(tabs)/employees`) → tap a colleague card → `/(tabs)/profile?userId=<colleagueId>`
  - Calendar screen "Team Away" → tap a colleague → `/(tabs)/profile?userId=<colleagueId>`
  - Push notification tap → `/(tabs)/profile?userId=<userId>`
- **Where users go next**:
  - Own profile: Settings, Notifications, Billing, Sign Out
  - Colleague profile: (future) chat, view team
  - HR+ editing work info: `/(admin)/employee-mgmt?userId=<id>&action=edit`
- **Back button behavior**: standard — back goes to previous screen (directory, calendar, etc.).

### 6. Duplicates / overlaps
- **Partial overlap with `/(admin)/employee-mgmt.tsx` (Screen 21)**: HR+ editing an employee's work info navigates to that screen. This profile screen is for VIEWING; the admin screen is for EDITING work info (job title, level, department, salary, etc.).
- Not a true duplicate — they serve different purposes.

### 7. Open questions (RESOLVED)

**Q16.1 (resolved)**: Show both — role label as subtitle (e.g. "HR Manager", "Engineering Lead", "Employee") + employment_status as badge (e.g. "Active", "Probation", "On Leave"). The role label is derived from the user's team membership `roles[]` array.

**Q16.2 (resolved)**: Yes — managers see direct reports' leave balances + attendance (via per-row RLS that lists the manager's userId). Consistent with the calendar screen (Screen 13).

**Q16.3 (resolved)**: Yes — "View Documents" button reuses the documents screen with `userId` param (HR+ only). Same dual-mode pattern as this profile screen.

**Q16.4 (resolved)**: NO dedicated avatar bucket. Use **Appwrite's native `getPhoto()` method** (contributed to Appwrite by the user). This method handles avatar storage + retrieval natively — no custom bucket, no custom RLS, no custom upload flow. The user is still improving it; we'll defer avatar implementation details until it's stable.

**Q16.5 (resolved)**: Yes — show salary on own profile (Compensation card). Hidden on colleague profile unless HR+.

**Additional resolution (per user direction on terminated employees)**:
- When an employee is terminated (via offboarding finalize), we do NOT delete their `users` row, `users_sensitive` row, attendance records, leave requests, payslips, documents, etc.
- We only **remove them from the Appwrite Team** (via `teams.deleteMembership()`) + kill their sessions (via `account.deleteSessions()`) + rewrite per-row RLS to remove `Role.user(userId)`.
- Their `users` row stays with `employment_status = 'terminated'`.
- They do NOT appear in the employee directory (Screen 15 filters by `employment_status = 'active'`).
- HR+ can still see their data via the admin employee-mgmt screen (Screen 21) by filtering for terminated employees.

### 8. Implementation status
- [x] File exists (current — 124 lines, hardcoded)
- [x] Decision: dual mode via `userId` query param (Q15.1)
- [x] Decision: show role label + status badge (Q16.1)
- [x] Decision: managers see direct reports' leave balances (Q16.2)
- [x] Decision: "View Documents" button reuses documents screen with `userId` param (Q16.3)
- [x] Decision: use Appwrite's native `getPhoto()` method, no dedicated avatar bucket (Q16.4)
- [x] Decision: show salary on own profile (Q16.5)
- [x] Decision: terminated employees' data is preserved, only team membership + sessions are revoked
- [ ] Replace hardcoded "Sarah Kim" with `useCachedQuery` for `users` table (targetUserId)
- [ ] Implement dual mode (own profile vs colleague profile) based on `userId` query param
- [ ] Fetch `users_sensitive` only if `canSeeSensitive` (own or HR+)
- [ ] Fetch department name (join via `department_id`)
- [ ] Fetch manager name (join via `reports_to`)
- [ ] Avatar: use Appwrite's native `getPhoto()` method (deferred until method is stable)
- [ ] "Edit Personal Info" modal → `tablesDB.updateRow('users_sensitive', ...)`
- [ ] "Edit Work Info" button → navigates to `/(admin)/employee-mgmt?userId=<id>&action=edit` (HR+ only)
- [ ] Quick actions: Settings, Notifications, Billing (owner only), Sign Out
- [ ] Colleague profile: "Send Message" (future), "View Team", "Approve Leave" (manager only)
- [ ] Compensation card on own profile (salary from `users_sensitive`)
- [ ] Stats row adapts by mode (own: leave + attendance + payslips; colleague: tenure + level; manager viewing report: + leave balance)
- [ ] Appwrite Console: create `users_sensitive` table with RLS (read = self + HR+)
- [ ] Tested on iOS + Android (own profile + colleague profile + HR+ viewing + manager viewing report)

---


<a id="screen-17"></a>
## Screen 17 of 65: `app/(admin)/_layout.tsx` — Admin layout (no tab bar)

### 1. Identity
- **File**: `app/(admin)/_layout.tsx` (exists — 11 lines, identical to `(auth)/_layout.tsx`)
- **Route**: not a route — the layout that wraps all `(admin)` group screens
- **Group**: `(admin)`
- **Layout**: a bare `Stack` with `headerShown: false`
- **Purpose**: Container for admin setup + config screens: dashboard, company-setup wizard, company-settings, employee-mgmt, data-import, payscale-config, onboarding-builder. No tab bar — these are full-screen pushed views (not daily-use tabs).

### 2. Who is this for?
- **Roles that can access**: `hr` / `administrator` / `owner` (enforced per-screen, not at layout level — see Q17.1)
- **Tier gate**: all tiers
- **Feature gate**: depends on the screen (e.g. payscale-config is admin+ only)
- **Department scope**: company-wide (admin screens are not department-scoped)

### 3. What data does it receive?
- **Query params**: none (layout doesn't read them — child screens do)
- **Appwrite reads**: none directly
- **Appwrite writes**: none
- **API route calls**: none
- **Cloud Function calls**: none

**Reads from `useSession()`**:
- `roles[]` — used per-screen for role gating (the layout itself doesn't gate, but each child screen checks `session.isHR || session.isAdministrator || session.isOwner`)

### 4. Buttons / actions
None — just renders a `Stack` with `headerShown: false` screen options.

### 5. Routing
- **Child screens** (in order of navigation likelihood):
  - `company-setup.tsx` — the 6-step registration wizard (Steps 3–6, continuing from `(auth)/company-register`)
  - `dashboard.tsx` — admin landing (separate from `(tabs)/index.tsx`)
  - `company-settings.tsx` — departments / locations / holidays / policies / approval-policy / features
  - `employee-mgmt.tsx` — employee CRUD + invite + terminate
  - `data-import.tsx` — bulk CSV import
  - `payscale-config.tsx` — pay grades / salary structures / deductions
  - `onboarding-builder.tsx` — onboarding template designer
- **Back button behavior**: standard Expo Router stack — back goes to previous screen.

### 6. Duplicates / overlaps
- The `(admin)` group vs `(admin-tabs)` group (Screen 25) — see Q17.2.
- This layout is for "one-off setup and configuration screens" (used rarely, outside the daily tab bar).

### 7. Open questions

**Q17.1**: Should the admin layout enforce role gating at the layout level (redirect non-HR+ users away)?

Two options:
- **(a)** Layout-level gate: `useEffect` checks `session.isHR || session.isAdministrator || session.isOwner`. If false → `router.replace('/(tabs)')`. Prevents any non-HR+ user from accessing any `(admin)` screen.
- **(b)** Per-screen gate: each child screen checks roles individually. More flexible (e.g. company-setup is accessible to anyone who just registered, even before they have a role assigned).

My recommendation: **(b)** — per-screen gate. The `company-setup` wizard is accessed right after registration (before roles are fully loaded in some edge cases). Other admin screens gate individually. Confirm?

**Q17.2**: The `(admin)` group vs `(admin-tabs)` group — what's the distinction?

Current understanding:
- `(admin)` = one-off setup + config screens (company-setup wizard, company-settings, payscale-config, onboarding-builder, data-import). Used rarely, pushed from the dashboard.
- `(admin-tabs)` = daily admin tools (index/dashboard, employees, analytics, settings). Used frequently, has its own tab bar.

If this is correct, then:
- `(admin)` screens are pushed (not in a tab bar) — accessed via dashboard CTAs.
- `(admin-tabs)` screens are in a tab bar — the owner/admin's "home base".

But there's overlap: `(admin)/dashboard.tsx` (Screen 18) vs `(admin-tabs)/index.tsx` (Screen 26) — both are "admin dashboard". And `(admin)/company-settings.tsx` (Screen 20) vs `(admin-tabs)/settings.tsx` (Screen 29) — both are "settings". And `(admin)/employee-mgmt.tsx` (Screen 21) vs `(admin-tabs)/employees.tsx` (Screen 27) — both are "employee management".

**Need user input on Screen 18 (next)** — I'll flag these duplicates when I get there. For now, this layout is fine as-is.

### 8. Implementation status
- [x] File exists (basic — 11 lines)
- [x] Decision: per-screen role gating, not layout-level (Q17.1)
- [x] Decision: `(admin)` = one-off setup/config, `(admin-tabs)` = daily tools (Q17.2 — pending confirmation on Screen 18)
- [ ] All child screens have role checks

---

<a id="screen-18"></a>
## Screen 18 of 65: `app/(admin)/dashboard.tsx` — ⚠️ DELETE (merged into Screen 26)

### Status: DELETE

Per user direction: this screen was a misunderstanding of wording. `/(admin)/dashboard.tsx` is DELETED. Its features (admin KPIs, pending approvals, setup checklist, pending owner banner, quick actions) merge into `/(admin-tabs)/index.tsx` (Screen 26), which becomes the single admin dashboard.

### Migration steps
1. Read the current `app/(admin)/dashboard.tsx` and extract any features NOT already in `app/(admin-tabs)/index.tsx`.
2. Merge those features into `app/(admin-tabs)/index.tsx` (Screen 26).
3. Delete `app/(admin)/dashboard.tsx`.
4. Update the company-setup wizard (Screen 19) — its final step ("Step 6: Complete") should navigate to `/(admin-tabs)` (replace) instead of `/(admin)/dashboard`.
5. Update any dashboard CTAs in `app/(tabs)/index.tsx` (Screen 12) that pointed to `/(admin)/dashboard` — they should point to `/(admin-tabs)` instead.
6. Remove `Stack.Screen name="dashboard"` references if any.

### Decisions (RESOLVED)

**Q18.1 (resolved)**: No split — `/(admin)/dashboard.tsx` is deleted. `/(admin-tabs)/index.tsx` (Screen 26) is the single admin dashboard, handling both post-registration landing AND daily admin use. The setup checklist (invite employees, configure payscale, etc.) is shown as a banner card on the admin dashboard for the first 7 days after registration, then disappears.

**Q18.2 (resolved)**: HR routes to `/(tabs)` (same as employees/managers). HR accesses admin tools via dashboard quick actions (which adapt by role per Q12.4: HR gets "Add Employee" + "Approvals Center" + "Run Payroll" + "Recruitment"). Only `owner` and `administrator` route to `/(admin-tabs)` after login.

### 8. Implementation status
- [x] Decision: DELETE this screen, merge features into `/(admin-tabs)/index.tsx` (Screen 26)
- [x] Decision: HR routes to `/(tabs)` after login
- [ ] Features extracted from `app/(admin)/dashboard.tsx`
- [ ] Features merged into `app/(admin-tabs)/index.tsx` (Screen 26)
- [ ] `app/(admin)/dashboard.tsx` deleted
- [ ] Company-setup wizard Step 6 navigates to `/(admin-tabs)` instead of `/(admin)/dashboard`
- [ ] Dashboard CTAs in `app/(tabs)/index.tsx` updated to point to `/(admin-tabs)`

---


<a id="screen-19"></a>
## Screen 19 of 65: `app/(admin)/company-setup.tsx` — Registration wizard (Steps 3–6)

### 1. Identity
- **File**: `app/(admin)/company-setup.tsx` (exists — 257 lines, currently has 6 steps but per Screen 8, Steps 1/1.5/2 happen in `(auth)/company-register.tsx`)
- **Route**: `/(admin)/company-setup`
- **Group**: `(admin)`
- **Layout**: `app/(admin)/_layout.tsx`
- **Purpose**: Continuation of the company registration wizard. After the user completes Steps 1 (company basics), 1.5 (tier picker), and 2 (admin account + owner designation) in `(auth)/company-register.tsx`, they're redirected here for Steps 3–6: departments, pay schedule, employee import, feature selection, approval policy, and completion.

> **⚠️ HANDOFF QUESTION**: The current file has 6 steps (1–6). But per Screen 8, Steps 1/1.5/2 happen in `(auth)/company-register.tsx`. So this wizard should:
> - **(a)** Start at Step 3 (departments) and go through Step 6 (complete). The `ProgressStepper` shows "Step 3 of 6" through "Step 6 of 6". Steps 1–2 are NOT shown here.
> - **(b)** Keep all 6 steps here, and `(auth)/company-register.tsx` is just a simple email/password form that creates the Appwrite account, then redirects to Step 1 of this wizard.
>
> **My recommendation**: **(a)** — Steps 1/1.5/2 in `(auth)/company-register.tsx` (Screen 8), Steps 3–6 here. The handoff is clean: `(auth)/company-register` creates the Appwrite account + team + company row + labels, then `router.replace('/(admin)/company-setup')` to continue with departments/pay/import/features.
>
> **Need user confirmation on Q19.1.**

### 2. Who is this for?
- **Roles that can access**: the user who just registered (or was designated as owner/administrator). They're authenticated but the company is in `pending_setup` state until this wizard completes.
- **Tier gate**: n/a (this is where the tier was SET in Step 1.5)
- **Feature gate**: n/a (this is where features are SELECTED in Step 5.5)
- **Department scope**: company-wide (this is where departments are CREATED in Step 3)

### 3. What data does it receive?

**Query params**:
- (none — the wizard state is passed via `useSession()` since the company was just created)

**Reads from `useSession()`**:
- `activeTenantId` — the company ID just created
- `company.plan_tier` — set in Step 1.5 (for feature gating in Step 5.5)
- `company.name`, `company.industry`, `company.size` — set in Step 1 (for display in the wizard header)

**State** (local — multi-step form):

```typescript
// The wizard state is passed from (auth)/company-register.tsx via session context
// or via a shared store (Zustand/Context). Steps 1-2 data is already persisted to Appwrite.
// This wizard handles Steps 3-6:

const [currentStep, setCurrentStep] = useState(3);  // starts at 3 (per Q19.1)

// Step 3: Departments
const [departments, setDepartments] = useState<Department[]>([]);
//   - Each dept: { name, head_user_id (optional), color }
//   - For small companies (size 1-10): default to single "General" dept
//   - For larger companies: prompt to add at least 1 real dept

// Step 4: Pay Schedule
const [payFrequency, setPayFrequency] = useState<'weekly' | 'bi_weekly' | 'semi_monthly' | 'monthly'>('monthly');
const [currency, setCurrency] = useState('USD');
const [firstPayDate, setFirstPayDate] = useState<string>('');
const [setupPayscaleLater, setSetupPayscaleLater] = useState(false);

// Step 5: Employee Import
const [importMethod, setImportMethod] = useState<'csv' | 'manual' | 'skip' | null>(null);
const [csvFile, setCsvFile] = useState<string | null>(null);
const [importedData, setImportedData] = useState<ImportedEmployee[]>([]);

// Step 5.5: Feature Selection (NEW)
const [enabledFeatures, setEnabledFeatures] = useState<string[]>([]);
const [enabledLevels, setEnabledLevels] = useState<number[]>([]);

// Step 5.6: Approval Policy (NEW)
const [leaveApprovers, setLeaveApprovers] = useState<string[]>([]);
const [expenseApprovers, setExpenseApprovers] = useState<string[]>([]);
const [expenseAutoApproveThreshold, setExpenseAutoApproveThreshold] = useState(0);
const [documentVerifiers, setDocumentVerifiers] = useState<string[]>([]);

// Step 6: Complete (no state — just a success screen)
```

**Appwrite reads**: none (the company was just created; we have everything in session)

**Appwrite writes** (client SDK, at the end of each step):

```typescript
// Step 3: Create departments
for (const dept of departments) {
  await tablesDB.createRow({
    databaseId, tableId: 'departments',
    rowId: ID.unique(),
    data: {
      company_id: session.activeTenantId,
      name: dept.name,
      head_user_id: dept.head_user_id || null,
      color: dept.color || '#FF5A1F',
      created_at: new Date().toISOString(),
    },
    permissions: [
      Permission.read(Role.team(session.activeTenantId)),
      Permission.update(Role.team(session.activeTenantId, ['administrator', 'owner'])),
      Permission.delete(Role.team(session.activeTenantId, 'owner')),
    ],
  });
}

// Step 4: Create payscale_config row
await tablesDB.createRow({
  databaseId, tableId: 'payscale_config',
  rowId: ID.unique(),
  data: {
    company_id: session.activeTenantId,
    pay_frequency: payFrequency,
    currency,
    first_pay_date: firstPayDate,
    setup_payscale_later: setupPayscaleLater,
    created_at: new Date().toISOString(),
  },
  permissions: [
    Permission.read(Role.team(session.activeTenantId)),
    Permission.update(Role.team(session.activeTenantId, ['administrator', 'owner'])),
    Permission.delete(Role.team(session.activeTenantId, 'owner')),
  ],
});

// Step 5: Employee import
//   - If CSV: parse the file client-side, create users + team memberships in batches
//   - If manual: skip (user will invite individually later)
//   - If skip: do nothing
// For each imported employee:
//   1. account.create() — creates the Appwrite account (client SDK, requires no API key)
//      Wait — account.create() creates the account but the imported user doesn't have a session.
//      We need teams.createMembership() instead, which sends an invite email.
//   2. teams.createMembership({ teamId, email, roles: ['employee'], name }) — sends invite
//   3. Create users table row with their profile data
//   4. After all memberships created, call /api/sync-labels for each (or batch)
// Actually, bulk import is heavy — per Screen 64, this should be a Cloud Function.
// For MVP: only "skip" and "manual" (invite individually later) are supported.
// CSV import is deferred to the bulk-import CF (Screen 64).

// Step 5.5: Save feature selection
await tablesDB.createRow({
  databaseId, tableId: 'company_preferences',
  rowId: ID.unique(),
  data: {
    company_id: session.activeTenantId,
    enabled_features: enabledFeatures,
    enabled_levels: enabledLevels,
    created_at: new Date().toISOString(),
  },
  permissions: [
    Permission.read(Role.team(session.activeTenantId)),
    Permission.update(Role.team(session.activeTenantId, ['owner'])),
    Permission.delete(Role.team(session.activeTenantId, 'owner')),
  ],
});

// Step 5.6: Save approval policy
await tablesDB.createRow({
  databaseId, tableId: 'company_approval_policies',
  rowId: ID.unique(),
  data: {
    company_id: session.activeTenantId,
    leave_approvers: leaveApprovers,
    expense_approvers: expenseApprovers,
    expense_auto_approve_threshold_cents: expenseAutoApproveThreshold,
    document_verifiers: documentVerifiers,
    offboarding_initiators: ['hr', 'administrator', 'owner'],
    offboarding_finalizers: ['administrator', 'owner'],
    created_at: new Date().toISOString(),
  },
  permissions: [
    Permission.read(Role.team(session.activeTenantId)),
    Permission.update(Role.team(session.activeTenantId, ['owner'])),
    Permission.delete(Role.team(session.activeTenantId, 'owner')),
  ],
});

// Step 6: Mark company setup as complete
await tablesDB.updateRow({
  databaseId, tableId: 'companies',
  rowId: session.activeTenantId,
  data: {
    setup_completed_at: new Date().toISOString(),
    setup_status: 'complete',
  },
});

// Invalidate cache for all affected tables
await invalidateCacheForTable('departments');
await invalidateCacheForTable('payscale_config');
await invalidateCacheForTable('company_preferences');
await invalidateCacheForTable('company_approval_policies');
await invalidateCacheForTable('companies');

// Navigate to admin dashboard
router.replace('/(admin-tabs)');
```

**API route calls**:
- `/api/sync-labels` — called after Step 5 (bulk import) if any new team memberships were created. (Per Screen 8, this is needed because `users.updateLabels()` requires an API key.)
- `/api/auth/register-company` was already called in Step 2 (Screen 8) — NOT called again here.

**Cloud Function calls**:
- `bulkImportEmployees` — deferred (per Screen 64). Step 5 only supports "manual" (invite individually later) or "skip" for MVP.

### 4. Buttons / actions

| # | Button | Component | Action | Triggers | Navigates to | Role-gated? |
|---|---|---|---|---|---|---|
| 1 | Back | `BackButton` / `WizardNav onBack` | `onPress` | `goBack()` — decrements `currentStep` | stays on screen (previous step) | registrant only |
| 2 | "Continue" / "Next" | `WizardNav onNext` | `onPress` | validates current step → `goNext()` → writes data to Appwrite | stays on screen (next step) | registrant only |
| 3 | "Skip for now" | `WizardNav onSkip` | `onPress` | skips to next step without saving (for Steps 3–5; Step 5.5 + 5.6 can't be skipped — they get defaults) | stays on screen (next step) | registrant only |
| 4 | Step 3: "Add Department" | `Step3Departments` | `onPress` | adds a new empty department row to the form | stays on screen | registrant only |
| 5 | Step 3: "Remove Department" (swipe) | `Step3Departments` | `onPress` | removes a department from the form | stays on screen | registrant only |
| 6 | Step 4: Pay frequency picker | `Step4PaySchedule` | `onPress` | opens picker modal → sets `payFrequency` | stays on screen | registrant only |
| 7 | Step 4: Currency picker | `Step4PaySchedule` | `onPress` | opens picker modal → sets `currency` | stays on screen | registrant only |
| 8 | Step 4: First pay date picker | `Step4PaySchedule` | `onPress` | opens date picker → sets `firstPayDate` | stays on screen | registrant only |
| 9 | Step 4: "Set up payscale later" toggle | `Step4PaySchedule` | `onPress` | sets `setupPayscaleLater = true`, allows skipping payscale config (Screen 23) for now | stays on screen | registrant only |
| 10 | Step 5: "Import from CSV" | `Step5ImportMigrate` | `onPress` | opens file picker → parses CSV → shows preview | stays on screen | registrant only |
| 11 | Step 5: "Invite manually later" | `Step5ImportMigrate` | `onPress` | sets `importMethod = 'manual'`, skips to Step 5.5 | stays on screen | registrant only |
| 12 | Step 5: "Skip for now" | `Step5ImportMigrate` | `onPress` | sets `importMethod = 'skip'`, skips to Step 5.5 | stays on screen | registrant only |
| 13 | Step 5.5: Feature toggle | feature card | `onPress` | toggles feature in `enabledFeatures` array | stays on screen | registrant only |
| 14 | Step 5.5: Level chip | level chip | `onPress` | toggles level in `enabledLevels` array | stays on screen | registrant only |
| 15 | Step 5.5: "Use recommended" | button | `onPress` | resets features/levels to size-based defaults | stays on screen | registrant only |
| 16 | Step 5.6: "Use defaults" | button | `onPress` | sets approval policy to size-based defaults (per Q12.4 research) | stays on screen | registrant only |
| 17 | Step 5.6: "Customize" | button | `onPress` | unlocks approval policy fields for editing | stays on screen | registrant only |
| 18 | Step 6: "Go to Dashboard" | `Step6Complete` | `onPress` | marks company setup complete → `router.replace('/(admin-tabs)')` | `/(admin-tabs)` (replace) | registrant only |

### 5. Routing
- **Where users arrive from**:
  - `(auth)/company-register.tsx` (Screen 8) — after Steps 1/1.5/2 complete, `router.replace('/(admin)/company-setup')`
- **Where users go next**:
  - Step 6 "Go to Dashboard" → `/(admin-tabs)` (replace) — the admin is now in their daily tab bar
- **Back button behavior**: back goes to previous step. If at Step 3 (first step of this wizard), back returns to `(auth)/company-register` (but that screen is already replaced, so back exits the wizard entirely — the user is committed at this point).

### 6. Duplicates / overlaps
- Overlaps with `(auth)/company-register.tsx` (Screen 8) — the two screens together form the complete registration flow. Not a duplicate — they're sequential.
- The feature selection (Step 5.5) also exists as a standalone screen `/(admin)/feature-selection` (per `04-owner-feature-selection.md`) — but per Q19.2, we'll use it inline in the wizard only, and also as a tab in `/(admin)/company-settings` (Screen 20) for later reconfiguration.

### 7. Open questions

**Q19.1 (resolved)**: Yes — wizard starts at Step 3. Steps 1/1.5/2 are done in `(auth)/company-register.tsx` (Screen 8). The `ProgressStepper` shows "Step 3 of 6" through "Step 6 of 6".

**Q19.2 (resolved)**: Yes — Step 5.5 (features) + 5.6 (approval policy) are in the wizard. Pre-filled with size-based defaults (per Q12.4 research). Owner can override or skip with defaults. Owner can reconfigure later via `/(admin)/company-settings` → Features tab + Approval Policy tab.

**Q19.3 (resolved)**: YES — support CSV import in the wizard. The client parses the CSV, shows a preview, and the user confirms. Then the client calls the `bulkImportEmployees` Cloud Function (async) and shows "Importing X employees..." progress. The CF handles the heavy work (creating Appwrite accounts + team memberships + users table rows + label syncs) in the background. The wizard can continue while the CF runs — the user navigates to the admin dashboard and the import completes asynchronously. A notification is sent when the import finishes (success or partial failure with error report).

**Q19.4 (resolved)**: Yes — wizard is resumable. Persist `currentStep` + form data to local storage. On app reopen, if `company.setup_status !== 'complete'`, redirect to the wizard at the saved step.

### 8. Implementation status
- [x] File exists (current — 257 lines, 6 steps)
- [x] Decision: start at Step 3 (pending Q19.1)
- [x] Decision: Step 5.5 + 5.6 in the wizard (pending Q19.2)
- [x] Decision: no CSV import in wizard (pending Q19.3)
- [x] Decision: wizard is resumable (pending Q19.4)
- [ ] Update `INITIAL_FORM_DATA` — remove Steps 1-2 fields (they're in Screen 8 now)
- [ ] Update `currentStep` initial value to 3
- [ ] Update `TOTAL_STEPS` to 6 (Steps 3-6 = 4 steps, but stepper shows "3 of 6" through "6 of 6")
- [ ] Add Step 5.5 (feature selection) component — `Step5.5FeatureSelection`
- [ ] Add Step 5.6 (approval policy) component — `Step5.6ApprovalPolicy`
- [ ] Wire Step 3 to `tablesDB.createRow('departments', ...)`
- [ ] Wire Step 4 to `tablesDB.createRow('payscale_config', ...)`
- [ ] Wire Step 5 to CSV import via `bulkImportEmployees` CF (async) + "manual" + "skip" options
- [ ] Wire Step 5.5 to `tablesDB.createRow('company_preferences', ...)`
- [ ] Wire Step 5.6 to `tablesDB.createRow('company_approval_policies', ...)`
- [ ] Wire Step 6 to `tablesDB.updateRow('companies', ..., { setup_status: 'complete' })` → `router.replace('/(admin-tabs)')`
- [ ] Implement resumable wizard (persist step to local storage)
- [ ] Pre-fill feature/policy defaults based on company size (per Q12.4 research)
- [ ] "Use recommended" / "Use defaults" / "Customize" buttons
- [ ] Tested on iOS + Android (full wizard flow + resume)

---


<a id="screen-20"></a>
## Screen 20 of 65: `app/(admin)/company-settings.tsx` — Company settings (tabs)

### 1. Identity
- **File**: `app/(admin)/company-settings.tsx` (exists — 42 lines, currently has 4 tabs: General / Departments / Locations / PoliciesHolidays)
- **Route**: `/(admin)/company-settings`
- **Group**: `(admin)`
- **Layout**: `app/(admin)/_layout.tsx`
- **Purpose**: Company-wide configuration screen with multiple tabs. Owner/administrator reconfigures company settings after the initial setup wizard. Currently has 4 tabs; we'll add 2 more (Features + Approval Policy) per the architecture decisions.

### 2. Who is this for?
- **Roles that can access**: `administrator` / `owner` (HR cannot configure company settings — only admin/owner per the role matrix in Screen 12)
- **Tier gate**: all tiers
- **Feature gate**: none (company settings is always accessible to admin/owner)
- **Department scope**: company-wide

### 3. What data does it receive?

**Query params**:
- `?tab=general` (default) | `?tab=departments` | `?tab=locations` | `?tab=policies` | `?tab=features` (NEW) | `?tab=approval-policy` (NEW)

**Reads from `useSession()`**:
- `activeTenantId`, `roles[]`, `company.*`, `planTier`

**Appwrite reads** (via `useCachedQuery`):

```typescript
// Tab: General — company info (name, industry, size, country, website, founded_date)
const { data: company } = useCachedQuery('companies', [Query.equal('$id', session.activeTenantId)], { ttlMs: 60 * 60 * 1000, limit: 1 });

// Tab: Departments
const { data: departments } = useCachedQuery('departments', [Query.equal('company_id', session.activeTenantId), Query.orderAsc('name')], { ttlMs: 60 * 60 * 1000, limit: 100 });

// Tab: Locations
const { data: locations } = useCachedQuery('locations', [Query.equal('company_id', session.activeTenantId), Query.orderAsc('name')], { ttlMs: 60 * 60 * 1000, limit: 100 });

// Tab: Policies + Holidays
const { data: holidays } = useCachedQuery('holidays', [Query.equal('company_id', session.activeTenantId), Query.orderAsc('date'), Query.greaterThanEqual('date', currentYearStart)], { ttlMs: 24 * 60 * 60 * 1000, limit: 100 });
const { data: leaveTypes } = useCachedQuery('leave_types', [Query.equal('company_id', session.activeTenantId)], { ttlMs: 60 * 60 * 1000, limit: 50 });

// Tab: Features (NEW — reconfiguration of Step 5.5 from the wizard)
const { data: companyPrefs } = useCachedQuery('company_preferences', [Query.equal('company_id', session.activeTenantId)], { ttlMs: 60 * 60 * 1000, limit: 1 });
const { data: featureFlags } = useCachedQuery('feature_flags', [], { ttlMs: 24 * 60 * 60 * 1000, limit: 100 });  // the catalog of toggleable features

// Tab: Approval Policy (NEW — reconfiguration of Step 5.6 from the wizard)
const { data: approvalPolicy } = useCachedQuery('company_approval_policies', [Query.equal('company_id', session.activeTenantId)], { ttlMs: 60 * 60 * 1000, limit: 1 });
```

**Appwrite writes** (client SDK):

```typescript
// Tab: General — update company info
await tablesDB.updateRow({ databaseId, tableId: 'companies', rowId: session.activeTenantId, data: { name, industry, country, ... } });
await invalidateCacheForTable('companies');

// Tab: Departments — create / update / delete
await tablesDB.createRow({ databaseId, tableId: 'departments', rowId: ID.unique(), data: { company_id, name, head_user_id, color, ... }, permissions: [...] });
await tablesDB.updateRow({ databaseId, tableId: 'departments', rowId, data: { name, head_user_id, ... } });
await tablesDB.deleteRow({ databaseId, tableId: 'departments', rowId });
await invalidateCacheForTable('departments');

// Tab: Locations — same CRUD pattern
// Tab: Policies (holidays, leave types) — same CRUD pattern

// Tab: Features — update company_preferences.enabled_features
await tablesDB.updateRow({ databaseId, tableId: 'company_preferences', rowId: prefsRowId, data: { enabled_features: newFeaturesArray } });
await invalidateCacheForTable('company_preferences');
// Note: if a feature is disabled, the corresponding screens become hidden across the app.
//       Existing data is preserved (not deleted) — just the UI hides the feature.

// Tab: Approval Policy — update company_approval_policies
await tablesDB.updateRow({ databaseId, tableId: 'company_approval_policies', rowId: policyRowId, data: { leave_approvers: newApprovers, ... } });
await invalidateCacheForTable('company_approval_policies');
```

**API route calls**: none — all CRUD is client SDK.

**Cloud Function calls**: none.

### 4. Buttons / actions

| # | Button | Component | Action | Triggers | Navigates to | Role-gated? |
|---|---|---|---|---|---|---|
| 1 | Tab: "General" | `TabNavigation` | `onPress` | sets `activeTab = 'general'` | stays on screen | admin+ |
| 2 | Tab: "Departments" | `TabNavigation` | `onPress` | sets `activeTab = 'departments'` | stays on screen | admin+ |
| 3 | Tab: "Locations" | `TabNavigation` | `onPress` | sets `activeTab = 'locations'` | stays on screen | admin+ |
| 4 | Tab: "Policies" | `TabNavigation` | `onPress` | sets `activeTab = 'policies'` | stays on screen | admin+ |
| 5 | Tab: "Features" (NEW) | `TabNavigation` | `onPress` | sets `activeTab = 'features'` | stays on screen | owner only (per Q19.2 — feature selection is owner-only) |
| 6 | Tab: "Approval Policy" (NEW) | `TabNavigation` | `onPress` | sets `activeTab = 'approval-policy'` | stays on screen | admin+ |
| 7 | "Save" (header) | `SettingsHeader onSave` | `onPress` | saves all changes in the active tab | stays on screen, shows toast | admin+ |
| 8 | Department: "Add" | `DepartmentsTab` | `onPress` | opens add-department modal → `tablesDB.createRow('departments', ...)` | stays on screen | admin+ |
| 9 | Department: "Edit" (tap row) | `DepartmentsTab` | `onPress` | opens edit-department modal → `tablesDB.updateRow(...)` | stays on screen | admin+ |
| 10 | Department: "Delete" (swipe) | `DepartmentsTab` | `onPress` | confirmation dialog → `tablesDB.deleteRow(...)` | stays on screen | owner only |
| 11 | Location: "Add" / "Edit" / "Delete" | `LocationsTab` | same as departments | same pattern | stays on screen | admin+ / owner for delete |
| 12 | Holiday: "Add" / "Edit" / "Delete" | `PoliciesHolidaysTab` | same pattern | same pattern | stays on screen | admin+ / owner for delete |
| 13 | Leave type: "Add" / "Edit" / "Delete" | `PoliciesHolidaysTab` | same pattern | same pattern | stays on screen | admin+ / owner for delete |
| 14 | Feature: toggle on/off | `FeaturesTab` (NEW) | `onPress` | toggles feature in `enabled_features` array → `tablesDB.updateRow('company_preferences', ...)` | stays on screen | owner only |
| 15 | Approval Policy: edit field | `ApprovalPolicyTab` (NEW) | `onPress` | opens edit modal → `tablesDB.updateRow('company_approval_policies', ...)` | stays on screen | admin+ |
| 16 | Back | `BackButton` | `onPress` | — | exits to previous screen (pop) | admin+ |

### 5. Routing
- **Where users arrive from**:
  - Admin dashboard quick action "Company Settings" → `/(admin)/company-settings`
  - Profile screen "Edit Work Info" button (HR+ only) → `/(admin)/company-settings?tab=general`
- **Where users go next**:
  - Back → returns to admin dashboard or previous screen
- **Back button behavior**: standard.

### 6. Duplicates / overlaps
- **DUPLICATE with `/(admin-tabs)/settings.tsx` (Screen 29)** — see Screen 29 for resolution.
- This screen = company-wide config (departments, locations, policies, features, approval policy).
- Screen 29 = likely personal settings or admin preferences (TBD when we get to it).

### 7. Open questions

**Q20.1 (resolved)**: Yes — Features tab visible to admin+, but only owner can toggle features. Admin sees the tab and the current configuration, but can't change it (greyed out with "Owner only" badge).

**Q20.2 (resolved)**: Disabling a feature = purely UI hiding. The `company_preferences.enabled_features` array tracks which features are enabled. The client checks `enabledFeatures.includes('wellness')` before rendering the wellness tab/button/screen. No server-side blocking, no data changes, no RLS changes. Data stays in Appwrite untouched — the feature is just hidden from the UI. Re-enabling restores the UI immediately (data was never touched).

**Q20.3 (resolved)**: Yes — department head can be set from both company-settings (Departments tab → edit dept → pick head from employee list) and employee-mgmt (employee detail → "Make department head" button). Both update the same `departments.head_user_id` column.

### 8. Implementation status
- [x] File exists (current — 42 lines, 4 tabs)
- [x] Decision: Features tab visible to admin+, but only owner can toggle (Q20.1)
- [x] Decision: disabling a feature preserves data (Q20.2)
- [x] Decision: department head can be set from both company-settings + employee-mgmt (Q20.3)
- [ ] Add "Features" tab (NEW — owner-only editing)
- [ ] Add "Approval Policy" tab (NEW — admin+ editing)
- [ ] Wire General tab to `tablesDB.updateRow('companies', ...)`
- [ ] Wire Departments tab to CRUD on `departments` table
- [ ] Wire Locations tab to CRUD on `locations` table
- [ ] Wire Policies tab to CRUD on `holidays` + `leave_types` tables
- [ ] Wire Features tab to `tablesDB.updateRow('company_preferences', ...)`
- [ ] Wire Approval Policy tab to `tablesDB.updateRow('company_approval_policies', ...)`
- [ ] Department head picker (select from employee list)
- [ ] Feature cards show lock icon if `min_plan_tier > company.plan_tier`
- [ ] "Save" button per tab (or auto-save on change — TBD)
- [ ] Cache invalidation after each write
- [ ] Tested on iOS + Android

---


<a id="screen-21"></a>
## Screen 21 of 65: `app/(admin)/employee-mgmt.tsx` — ⚠️ DUPLICATE with Screen 27 → MERGE

### 1. Identity
- **File**: `app/(admin)/employee-mgmt.tsx` (exists — 110 lines)
- **Route**: `/(admin)/employee-mgmt`
- **Group**: `(admin)`
- **Layout**: `app/(admin)/_layout.tsx`

### Status: MERGE INTO SCREEN 27

**Confirmed duplicate**: `app/(admin)/employee-mgmt.tsx` and `app/(admin-tabs)/employees.tsx` (Screen 27) are **literally identical files** — same imports, same component logic, same hardcoded `EMPLOYEES` mock data. Both import from `@/components/screens/admin/employee-mgmt`.

### Resolution (per user pattern from Screen 18)
Following the same pattern as `/(admin)/dashboard.tsx` (Screen 18, which was deleted and merged into `/(admin-tabs)/index.tsx`):

- **DELETE** `app/(admin)/employee-mgmt.tsx`
- **KEEP** `app/(admin-tabs)/employees.tsx` (Screen 27) as the single employee management screen
- Screen 27 will be the full implementation plan for employee management (CRUD, invite, terminate, role change, bulk import, etc.)
- Any features unique to `(admin)/employee-mgmt.tsx` (if any differ) will be merged into Screen 27

### Why this resolution
- `(admin)` group = one-off setup/config screens (company-setup wizard, company-settings, payscale-config, onboarding-builder, data-import)
- `(admin-tabs)` group = daily admin tools (dashboard, employees, analytics, settings) — accessed via the admin tab bar
- Employee management is a **daily admin tool** (HR invites employees regularly, manages their profiles, terminates), so it belongs in `(admin-tabs)`, not `(admin)`.
- The `(admin)/employee-mgmt.tsx` route was likely created as a placeholder during the demo phase, duplicating the `(admin-tabs)/employees.tsx` route.

### Migration steps
1. Read `app/(admin)/employee-mgmt.tsx` and `app/(admin-tabs)/employees.tsx` — confirm they're identical (or identify any differences).
2. If identical: delete `app/(admin)/employee-mgmt.tsx`.
3. If not identical: merge any unique features from `(admin)/employee-mgmt.tsx` into `(admin-tabs)/employees.tsx`, then delete `(admin)/employee-mgmt.tsx`.
4. Update all references to `/(admin)/employee-mgmt` to point to `/(admin-tabs)/employees` instead:
   - Dashboard quick action "Add Employee" → `/(admin-tabs)/employees?action=invite`
   - Dashboard quick action "Run Payroll" stays as `/(helper)/payroll?action=run`
   - Profile screen "Edit Work Info" button → `/(admin-tabs)/employees?userId=<id>&action=edit`
   - Company-setup wizard Step 5 "Invite manually later" → `/(admin-tabs)/employees?action=invite`
   - Company-setup wizard Step 5 CSV import → `/(admin-tabs)/employees?action=import` (or `/(admin)/data-import` per Screen 22)
5. Remove `Stack.Screen name="employee-mgmt"` references if any.

### 8. Implementation status
- [x] File exists (110 lines, identical to Screen 27)
- [x] Decision: DELETE this screen, merge into `/(admin-tabs)/employees.tsx` (Screen 27)
- [ ] Confirmed files are identical (or differences identified + merged)
- [ ] `app/(admin)/employee-mgmt.tsx` deleted
- [ ] All references updated to point to `/(admin-tabs)/employees`
- [ ] Screen 27 fully planned (see Screen 27 entry)

---


<a id="screen-22"></a>
## Screen 22 of 65: `app/(admin)/data-import.tsx` — Bulk CSV import wizard

### 1. Identity
- **File**: `app/(admin)/data-import.tsx` (exists — 160 lines, multi-step wizard: select type → upload → map columns → preview → summary → complete)
- **Route**: `/(admin)/data-import`
- **Group**: `(admin)`
- **Layout**: `app/(admin)/_layout.tsx`
- **Purpose**: Standalone bulk import wizard for importing employees (and potentially other data types) from a CSV file. Accessed after the initial company setup wizard (Step 5 CSV option) or independently from the admin dashboard. This is the full version of the CSV import flow — the company-setup wizard (Screen 19) calls the same `bulkImportEmployees` CF but with a simplified flow.

### 2. Who is this for?
- **Roles that can access**: `hr` / `administrator` / `owner`
- **Tier gate**: all tiers (but employee count is capped per tier — import will fail if it exceeds `company.employee_cap`)
- **Feature gate**: none — bulk import is always available to HR+
- **Department scope**: company-wide (imported employees are assigned to departments specified in the CSV)

### 3. What data does it receive?

**State** (multi-step wizard):

```typescript
// Step: select — choose import type
const [selectedType, setSelectedType] = useState<ImportType | null>(null);
//   ImportType = 'employees' | 'departments' | 'leave_balances' | 'pay_grades'
//   For MVP: only 'employees' is supported. Others are future.

// Step: upload — CSV file
const [uploadedFile, setUploadedFile] = useState<string | null>(null);

// Step: map columns — CSV header → Appwrite column mapping
const [columnMappings, setColumnMappings] = useState<ColumnMapping[]>([]);
//   e.g. [{ csvHeader: 'Full Name', targetField: 'full_name' }, ...]

// Step: preview — first 10 rows parsed + mapped
// (shown from MOCK_PREVIEW_DATA in current code — needs real parsing)

// Step: summary — total rows, valid rows, invalid rows, warnings
const [sendInvitations, setSendInvitations] = useState(true);
//   If true: each imported employee gets an invite email via teams.createMembership()

// Step: complete — success/failure report
```

**Reads from `useSession()`**:
- `activeTenantId`, `company.employee_cap`, `company.plan_tier`
- `roles[]` — for role check (HR+ only)

**Appwrite reads**:
- None directly — the CSV is parsed client-side.

**Appwrite writes** (client SDK):

```typescript
// Step: complete — trigger the bulk import Cloud Function
// The client does NOT create rows directly. Instead:
// 1. Upload the CSV file to Storage (employee-imports bucket)
const fileId = await storage.createFile(
  'employee-imports',
  ID.unique(),
  InputFile.fromUri(uploadedFile),
  [
    Permission.read(Role.user(session.user.$id)),
    Permission.read(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
    Permission.delete(Role.team(session.activeTenantId, 'owner')),
  ]
);

// 2. Call the bulkImportEmployees CF (async)
const execution = await functions.createExecution({
  functionId: 'bulkImportEmployees',
  body: JSON.stringify({
    companyId: session.activeTenantId,
    fileId: fileId,            // the CF reads the CSV from Storage
    columnMappings: columnMappings,
    sendInvitations: sendInvitations,
    invitedBy: session.user.$id,
  }),
  async: true,                 // async — don't wait for completion
});

// 3. Show "Import started" state with execution ID
// 4. The CF processes the CSV in the background:
//    - Reads the file from Storage
//    - Parses each row
//    - For each row: creates Appwrite account (users.create with API key),
//      creates team membership (teams.createMembership with email + roles),
//      creates users table row, syncs labels (users.updateLabels)
//    - Writes a notification when complete: "Import complete: X employees added, Y errors"
// 5. The client polls the CF execution status, OR waits for the push notification.
```

**API route calls**: none — the CF is called directly via `functions.createExecution()`.

**Cloud Function calls**:
- `bulkImportEmployees` (async) — the heavy operation that creates all the Appwrite accounts + team memberships + users table rows + label syncs. This CF is documented in Screen 64.

### 4. Buttons / actions

| # | Button | Component | Action | Triggers | Navigates to | Role-gated? |
|---|---|---|---|---|---|---|
| 1 | Import type selector (employees) | `ImportTypeList` | `onPress` | sets `selectedType = 'employees'`, advances to upload step | stays on screen | hr+ |
| 2 | "Upload CSV" | `UploadStep` | `onPress` | opens file picker → sets `uploadedFile` | stays on screen | hr+ |
| 3 | "Download template" | `UploadStep` | `onPress` | downloads a CSV template with correct headers | stays on screen | hr+ |
| 4 | Column mapping picker | `PreviewStep` | `onPress` | opens picker for each CSV header → maps to Appwrite column | stays on screen | hr+ |
| 5 | "Send invitations" toggle | `SummaryStep` | `onPress` | toggles `sendInvitations` | stays on screen | hr+ |
| 6 | "Start Import" | `SummaryStep` | `onPress` | uploads CSV to Storage + calls `bulkImportEmployees` CF (async) | stays on screen, shows "Import started" | hr+ |
| 7 | "View Progress" (after import started) | `CompleteStep` | `onPress` | navigates to CF execution status page (or polls) | stays on screen | hr+ |
| 8 | "Done" (after import complete) | `CompleteStep` | `onPress` | — | `/(admin-tabs)/employees` (replace) — see imported employees | hr+ |
| 9 | Back | `BackButton` | `onPress` | `goBack()` — returns to previous step | stays on screen (previous step) | hr+ |
| 10 | Cancel | wizard cancel | `onPress` | — | exits to `/(admin-tabs)` (pop) | hr+ |

### 5. Routing
- **Where users arrive from**:
  - Admin dashboard "Data Import" quick action → `/(admin)/data-import`
  - Company-setup wizard Step 5 "Import from CSV" → `/(admin)/data-import` (or inline in the wizard per Screen 19 Q19.3 — both paths call the same CF)
- **Where users go next**:
  - "Done" → `/(admin-tabs)/employees` — see the imported employees in the directory
- **Back button behavior**: standard — back goes to previous step or exits the wizard.

### 6. Duplicates / overlaps
- **Partial overlap with Screen 19 (company-setup wizard Step 5)**: the wizard also has a CSV import option. Per Q19.3 resolution, the wizard calls the same `bulkImportEmployees` CF. This screen is the standalone full-version wizard with more options (column mapping, preview, summary, send invitations toggle). The wizard's Step 5 is a simplified version.
- Not a true duplicate — the wizard is for first-run import; this screen is for ongoing imports (e.g. quarterly bulk hires).

### 7. Open questions

**Q22.1 (resolved)**: Yes — both. Poll CF execution status while on screen (progress bar) + push notification when done (in case user navigated away).

**Q22.2 (resolved)**: Yes — skip existing employees in CSV (report as "already exists" in summary). Don't upsert.

**Q22.3 (resolved)**: 500 rows max per import for ALL tiers. No Enterprise exception. The CF rejects imports larger than 500 rows.

### 8. Implementation status
- [x] File exists (current — 160 lines, multi-step wizard)
- [x] Decision: poll + push notification for import completion (Q22.1)
- [x] Decision: skip existing employees (Q22.2)
- [x] Decision: cap at 500 rows per import (Q22.3)
- [ ] Replace hardcoded `MOCK_PREVIEW_DATA` with real CSV parsing (client-side, using `papaparse` or similar)
- [ ] Wire "Start Import" to `storage.createFile('employee-imports', ...)` + `functions.createExecution('bulkImportEmployees', { async: true })`
- [ ] Implement CF execution polling (every 5s while on screen)
- [ ] Push notification on CF completion (via event-triggered CF on `functions.*.executions.*.update`)
- [ ] "Download template" button generates a CSV with correct headers
- [ ] Column mapping UI (CSV header → Appwrite column picker)
- [ ] Preview step (first 10 rows parsed + mapped)
- [ ] Summary step (total rows, valid rows, invalid rows, send invitations toggle)
- [ ] Complete step (success/failure report with per-row errors)
- [ ] Appwrite Console: create `employee-imports` bucket
- [ ] Appwrite Console: create `bulkImportEmployees` CF (Screen 64)
- [ ] Tested on iOS + Android (small CSV + large CSV + error handling)

---


<a id="screen-23"></a>
## Screen 23 of 65: `app/(admin)/payscale-config.tsx` — Pay grades / salary structures / deductions

### 1. Identity
- **File**: `app/(admin)/payscale-config.tsx` (exists — 83 lines, 3 tabs: grades / structures / deductions)
- **Route**: `/(admin)/payscale-config`
- **Group**: `(admin)`
- **Layout**: `app/(admin)/_layout.tsx`
- **Purpose**: Configure the company's payscale: pay grades (min/max salary per role), salary structures (earnings + deductions breakdown), and deductions/benefits toggles. Used by admin/owner to set up the compensation framework before running payroll.

### 2. Who is this for?
- **Roles that can access**: `administrator` / `owner` (HR cannot configure payscale — per the role matrix in Screen 12, payscale config is admin+ only)
- **Tier gate**: all tiers
- **Feature gate**: none (Payroll is a core feature — always enabled)
- **Department scope**: company-wide (pay grades can be department-specific, but the config screen is company-wide)

### 3. What data does it receive?

**Query params**:
- `?tab=grades` (default) | `?tab=structures` | `?tab=deductions`
- `?dept=<deptId>` — pre-select a department filter

**Reads from `useSession()`**:
- `activeTenantId`, `roles[]`

**Appwrite reads** (via `useCachedQuery`):

```typescript
// Tab: Pay Grades — list of pay grades for this company
const { data: payGrades } = useCachedQuery(
  'pay_grades',
  [
    Query.equal('company_id', session.activeTenantId),
    Query.orderAsc('min_base_salary'),
  ],
  { ttlMs: 60 * 60 * 1000, limit: 100 }  // 1 hour TTL
);
// RLS: read = Role.team(companyId, ['hr', 'administrator', 'owner']) — HR+ can read.
//       create/update/delete = Role.team(companyId, ['administrator', 'owner']) — admin+ only.

// Tab: Salary Structures — earnings + deductions templates per department
const { data: salaryStructures } = useCachedQuery(
  'salary_structures',
  [
    Query.equal('company_id', session.activeTenantId),
    // Optionally filter by department
    ...(selectedDepartment !== 'all' ? [Query.equal('department_id', selectedDepartment)] : []),
  ],
  { ttlMs: 60 * 60 * 1000, limit: 100 }
);

// Tab: Deductions/Benefits — list of configurable deductions (tax, insurance, retirement, etc.)
const { data: deductions } = useCachedQuery(
  'deductions',
  [
    Query.equal('company_id', session.activeTenantId),
  ],
  { ttlMs: 60 * 60 * 1000, limit: 100 }
);

// Departments (for filter dropdown)
const { data: departments } = useCachedQuery(
  'departments',
  [Query.equal('company_id', session.activeTenantId), Query.orderAsc('name')],
  { ttlMs: 60 * 60 * 1000, limit: 100 }
);
```

**Appwrite writes** (client SDK):

```typescript
// Create pay grade
await tablesDB.createRow({
  databaseId, tableId: 'pay_grades',
  rowId: ID.unique(),
  data: {
    company_id: session.activeTenantId,
    department_id: selectedDeptId,  // nullable — if null, applies to all departments
    role_name: 'Senior Engineer',
    min_base_salary: 8000000,  // in cents ($80,000)
    max_base_salary: 12000000,  // in cents ($120,000)
    currency: 'USD',
    created_at: new Date().toISOString(),
  },
  permissions: [
    Permission.read(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
    Permission.update(Role.team(session.activeTenantId, ['administrator', 'owner'])),
    Permission.delete(Role.team(session.activeTenantId, 'owner')),
  ],
});
await invalidateCacheForTable('pay_grades');

// Update / delete pay grade — same pattern
// Create / update / delete salary structure — same pattern
// Toggle deduction/benefit active state — same pattern (just updates the `active` boolean)
```

**API route calls**: none — all CRUD is client SDK.

**Cloud Function calls**: none.

### 4. Buttons / actions

| # | Button | Component | Action | Triggers | Navigates to | Role-gated? |
|---|---|---|---|---|---|---|
| 1 | Back | `PayscaleHeader onBack` | `onPress` | — | exits to previous screen (pop) | admin+ |
| 2 | Settings (gear icon) | `PayscaleHeader onSettings` | `onPress` | — | `/(admin)/company-settings?tab=general` (push) | admin+ |
| 3 | Tab: "Pay Grades" | `TabNav` | `onPress` | sets `activeTab = 'grades'` | stays on screen | admin+ |
| 4 | Tab: "Salary Structures" | `TabNav` | `onPress` | sets `activeTab = 'structures'` | stays on screen | admin+ |
| 5 | Tab: "Deductions" | `TabNav` | `onPress` | sets `activeTab = 'deductions'` | stays on screen | admin+ |
| 6 | Department filter dropdown | `PayGradesTab` | `onPress` | opens dept picker → sets `selectedDepartment` | stays on screen | admin+ |
| 7 | Pay grade: "Add" | `PayGradesTab` FAB | `onPress` | opens add-pay-grade modal → `tablesDB.createRow('pay_grades', ...)` | stays on screen | admin+ |
| 8 | Pay grade: "Edit" (tap card) | `PayGradesTab` | `onPress` | opens edit modal → `tablesDB.updateRow(...)` | stays on screen | admin+ |
| 9 | Pay grade: "Delete" (swipe) | `PayGradesTab` | `onPress` | confirmation → `tablesDB.deleteRow(...)` | stays on screen | owner only |
| 10 | Salary structure: "Add" / "Edit" / "Delete" | `SalaryStructuresTab` | same pattern | same pattern | stays on screen | admin+ / owner for delete |
| 11 | Deduction: toggle active | `DeductionsTab` | `onPress` | toggles `active` boolean → `tablesDB.updateRow(...)` | stays on screen | admin+ |
| 12 | Deduction: "Add" / "Edit" | `DeductionsTab` | `onPress` | opens modal → CRUD | stays on screen | admin+ |
| 13 | "Save" (bottom action bar) | `BottomActionBar` | `onPress` | saves all pending changes in the active tab | stays on screen, shows toast | admin+ |

### 5. Routing
- **Where users arrive from**:
  - Admin dashboard "Configure Payscale" quick action → `/(admin)/payscale-config`
  - Company-setup wizard Step 4 "Set up payscale later" = false → `/(admin)/payscale-config` (or inline in the wizard)
- **Where users go next**:
  - Back → returns to admin dashboard or previous screen
  - Settings gear → `/(admin)/company-settings`
- **Back button behavior**: standard.

### 6. Duplicates / overlaps
None. This screen is the only payscale configuration screen.

### 7. Open questions (RESOLVED)

**Q23.1 (resolved)**: Yes — amounts in cents (integer). Standard practice in financial software.

**Q23.2 (resolved)**: Yes — pay grades support both company-wide (department_id = null) + department-specific. Department-specific grades take priority over company-wide when both exist for the same role.

**Q23.3 (resolved)**: Yes — salary structure is per pay grade. Employees inherit it. Overrides per employee are done via `salary_changes` (salary change approval flow).

**Q23.4 (NEW — resolved)**: Multi-currency support. Per user direction: "a company can have international employees; we should have a currency that can reflect our multinational userbase."

**Research findings** (from ADP, Papaya Global, Rippling, OmniHR): all global HRIS systems support multi-currency. The standard pattern is:
- Each **pay grade** has a `currency` field (e.g. `USD`, `EUR`, `BDT`, `INR`). Different pay grades can have different currencies.
- Each **employee** has a `pay_currency` field on their `users_sensitive` row (set by HR when the employee is invited/onboarded). This determines which currency their salary is paid in.
- The `payscale_config` table (from company-setup wizard Step 4) has a `default_currency` field — used for reporting/aggregation, but individual employees can be on a different currency.
- **Payroll runs** are per-currency: HR can't mix USD and EUR employees in the same payroll run. Each run specifies a currency, and only employees matching that currency are included.
- **Reports** show amounts in the employee's native currency, with an optional "convert to default currency" toggle (using a daily exchange rate fetched from an API — deferred for MVP; for now, reports just show native currency per employee).

**Schema changes**:
- `pay_grades.currency` — ISO 4217 code (e.g. `USD`, `EUR`, `BDT`). Default = company's `default_currency`.
- `users_sensitive.pay_currency` — ISO 4217 code. Default = the currency of the employee's assigned pay grade.
- `payroll_runs.currency` — ISO 4217 code. Only employees with matching `pay_currency` are included.
- `payscale_config.default_currency` — the company's primary currency for reporting.

**UI changes on this screen**:
- Each pay grade card shows its currency badge (e.g. "USD" or "EUR" or "BDT").
- The "Add Pay Grade" modal has a currency picker (defaulting to the company's default_currency).
- The salary range bar shows amounts in the grade's currency.
- A filter pill at the top lets admin filter pay grades by currency.

### 8. Implementation status
- [x] File exists (current — 83 lines, 3 tabs)
- [x] Decision: amounts in cents (Q23.1)
- [x] Decision: pay grades support both company-wide + department-specific (Q23.2)
- [x] Decision: salary structure is per pay grade (Q23.3)
- [x] Decision: multi-currency support — each pay grade has its own currency (Q23.4)
- [ ] Replace hardcoded `INITIAL_BENEFITS` with `useCachedQuery` for `deductions` table
- [ ] Wire Pay Grades tab to CRUD on `pay_grades` table (with currency field)
- [ ] Wire Salary Structures tab to CRUD on `salary_structures` table
- [ ] Wire Deductions tab to CRUD on `deductions` table
- [ ] Department filter dropdown
- [ ] Currency filter pills (NEW — filter pay grades by currency)
- [ ] Currency picker in "Add Pay Grade" modal (NEW — ISO 4217 dropdown)
- [ ] Currency badge on each pay grade card (NEW)
- [ ] Salary input in cents (display divides by 100, shows currency symbol)
- [ ] Pay grade card shows range bar (min → max) + currency
- [ ] "Save" bottom action bar
- [ ] Cache invalidation after each write
- [ ] Schema: add `currency` column to `pay_grades`, `payroll_runs` tables
- [ ] Schema: add `pay_currency` column to `users_sensitive` table
- [ ] Schema: add `default_currency` column to `payscale_config` table
- [ ] Appwrite Console: create `pay_grades`, `salary_structures`, `deductions` tables with RLS
- [ ] Tested on iOS + Android

---


<a id="screen-24"></a>
## Screen 24 of 65: `app/(admin)/onboarding-builder.tsx` — Onboarding template designer

### 1. Identity
- **File**: `app/(admin)/onboarding-builder.tsx` (exists — 311 lines, the most complex screen in the `(admin)` group)
- **Route**: `/(admin)/onboarding-builder`
- **Group**: `(admin)`
- **Layout**: `app/(admin)/_layout.tsx`
- **Purpose**: Admin/owner designs onboarding templates — reusable blueprints for new-hire onboarding. Each template defines: basic info (name, description, target role), tasks (broken down by phase: pre-boarding / Day 1 / Week 1 / Month 1), document requirements, and automation rules. HR later assigns a template to a new hire via `(hr)/onboarding.tsx` (Screen 32).

### 2. Who is this for?
- **Roles that can access**: `administrator` / `owner` (HR cannot create/edit templates — they can only USE them via Screen 32)
- **Tier gate**: all tiers (but the Onboarding feature itself must be enabled in `company_preferences.enabled_features`)
- **Feature gate**: `enabled_features.includes('onboarding')` — if Onboarding is disabled, this screen is unreachable (the admin dashboard quick action is hidden)
- **Department scope**: company-wide (templates are not department-specific — any template can be assigned to any new hire)

### 3. What data does it receive?

**Query params**:
- `?templateId=<id>` — open a specific template for editing (deep link from the template list)
- `?action=new` — start creating a new template

**Reads from `useSession()`**:
- `activeTenantId`, `roles[]`, `enabledFeatures[]`

**Appwrite reads** (via `useCachedQuery`):

```typescript
// List view — all onboarding templates for this company
const { data: templates } = useCachedQuery(
  'onboarding_templates',
  [
    Query.equal('company_id', session.activeTenantId),
    Query.orderDesc('updated_at'),
  ],
  { ttlMs: 60 * 60 * 1000, limit: 100 }  // 1 hour TTL
);
// RLS: read = Role.team(companyId, ['hr', 'administrator', 'owner']) — HR+ can read templates.
//       create/update/delete = Role.team(companyId, ['administrator', 'owner']) — admin+ only.

// Editor view — when a specific template is opened
const { data: template } = useCachedQuery(
  'onboarding_templates',
  [Query.equal('$id', selectedTemplateId)],
  { ttlMs: 60 * 60 * 1000, limit: 1 }
);

// Tasks for this template (stored in a separate table)
const { data: templateTasks } = useCachedQuery(
  'onboarding_template_tasks',
  [
    Query.equal('template_id', selectedTemplateId),
    Query.orderAsc('sort_order'),
  ],
  { ttlMs: 60 * 60 * 1000, limit: 200 }
);

// Document requirements for this template
const { data: templateDocs } = useCachedQuery(
  'onboarding_template_documents',
  [
    Query.equal('template_id', selectedTemplateId),
  ],
  { ttlMs: 60 * 60 * 1000, limit: 50 }
);
```

**Appwrite writes** (client SDK):

```typescript
// Create a new template
const templateRow = await tablesDB.createRow({
  databaseId, tableId: 'onboarding_templates',
  rowId: ID.unique(),
  data: {
    company_id: session.activeTenantId,
    name: 'Software Engineer Onboarding',
    description: 'Standard onboarding for engineering hires',
    target_role: 'employee',
    is_active: true,
    created_by: session.user.$id,
    created_at: new Date().toISOString(),
  },
  permissions: [
    Permission.read(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
    Permission.update(Role.team(session.activeTenantId, ['administrator', 'owner'])),
    Permission.delete(Role.team(session.activeTenantId, 'owner')),
  ],
});

// Add a task to the template
await tablesDB.createRow({
  databaseId, tableId: 'onboarding_template_tasks',
  rowId: ID.unique(),
  data: {
    template_id: templateRow.$id,
    title: 'Set up laptop and dev environment',
    description: 'IT will provision a MacBook with the standard dev stack',
    phase: 'preboarding',  // 'preboarding' | 'day1' | 'week1' | 'month1'
    assigned_to_role: 'it',  // who does this task: 'employee' | 'hr' | 'it' | 'manager'
    estimated_duration_hours: 2,
    sort_order: 1,
    is_required: true,
  },
  permissions: [
    Permission.read(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
    Permission.update(Role.team(session.activeTenantId, ['administrator', 'owner'])),
    Permission.delete(Role.team(session.activeTenantId, ['administrator', 'owner'])),
  ],
});

// Add a document requirement
await tablesDB.createRow({
  databaseId, tableId: 'onboarding_template_documents',
  rowId: ID.unique(),
  data: {
    template_id: templateRow.$id,
    document_type: 'id_verification',  // 'id_verification' | 'contract' | 'tax_form' | 'bank_details' | etc.
    is_required: true,
    description: 'Government-issued ID (passport or driver\'s license)',
  },
  permissions: [/* same as tasks */],
});

// Update / delete — same pattern
// Automation rules (stored as JSON on the template row, or in a separate table)
await tablesDB.updateRow({
  databaseId, tableId: 'onboarding_templates',
  rowId: templateRow.$id,
  data: {
    automation_rules: JSON.stringify([
      { trigger: 'task_completed', condition: 'all_preboarding_done', action: 'send_welcome_email' },
      { trigger: 'day1', action: 'create_announcement' },
    ]),
  },
});

await invalidateCacheForTable('onboarding_templates');
await invalidateCacheForTable('onboarding_template_tasks');
await invalidateCacheForTable('onboarding_template_documents');
```

**API route calls**: none.

**Cloud Function calls**: none for the builder. (When HR assigns a template to a new hire in Screen 32, a CF may create the onboarding case + tasks from the template.)

### 4. Buttons / actions

| # | Button | Component | Action | Triggers | Navigates to | Role-gated? |
|---|---|---|---|---|---|---|
| 1 | List view: "New Template" | `TemplateListView` FAB | `onPress` | sets `viewMode = 'editor'`, `editorStep = 'basic'`, `selectedTemplate = null` | stays on screen (editor view) | admin+ |
| 2 | List view: tap a template card | `TemplateListView` | `onPress` | sets `selectedTemplate`, `viewMode = 'editor'` | stays on screen (editor view) | admin+ |
| 3 | List view: "Edit" (template card menu) | `TemplateListView` | `onPress` | same as tap | stays on screen | admin+ |
| 4 | List view: "Delete" (template card menu) | `TemplateListView` | `onPress` | confirmation → `tablesDB.deleteRow('onboarding_templates', id)` | stays on screen | owner only |
| 5 | List view: "Duplicate" (template card menu) | `TemplateListView` | `onPress` | copies template + tasks + docs → creates new template | stays on screen | admin+ |
| 6 | Editor: Back | `EditorHeader` | `onPress` | saves draft → `viewMode = 'list'` | stays on screen (list view) | admin+ |
| 7 | Editor: Step "Basic Info" | `EditorStepIndicator` | `onPress` | sets `editorStep = 'basic'` | stays on screen | admin+ |
| 8 | Editor: Step "Tasks" | `EditorStepIndicator` | `onPress` | sets `editorStep = 'tasks'` | stays on screen | admin+ |
| 9 | Editor: Step "Documents" | `EditorStepIndicator` | `onPress` | sets `editorStep = 'documents'` | stays on screen | admin+ |
| 10 | Editor: Step "Automation" | `EditorStepIndicator` | `onPress` | sets `editorStep = 'automation'` | stays on screen | admin+ |
| 11 | Tasks: "Add Task" | `TasksBuilderStep` | `onPress` | opens add-task menu (pre-boarding / Day 1 / Week 1 / Month 1) → `tablesDB.createRow('onboarding_template_tasks', ...)` | stays on screen | admin+ |
| 12 | Tasks: edit task (tap) | `TasksBuilderStep` | `onPress` | opens edit modal → `tablesDB.updateRow(...)` | stays on screen | admin+ |
| 13 | Tasks: delete task (swipe) | `TasksBuilderStep` | `onPress` | `tablesDB.deleteRow(...)` | stays on screen | admin+ |
| 14 | Tasks: reorder (drag) | `TasksBuilderStep` | `onDragEnd` | updates `sort_order` for affected tasks → batch `tablesDB.updateRow(...)` | stays on screen | admin+ |
| 15 | Documents: "Add Document" | `DocumentsStep` | `onPress` | opens add-document modal → `tablesDB.createRow('onboarding_template_documents', ...)` | stays on screen | admin+ |
| 16 | Documents: edit / delete | `DocumentsStep` | `onPress` | CRUD | stays on screen | admin+ |
| 17 | Automation: toggle rule | `AutomationStep` | `onPress` | toggles rule active → updates `automation_rules` JSON on template | stays on screen | admin+ |
| 18 | Editor: "Preview" | `BottomNav` | `onPress` | sets `viewMode = 'preview'` — shows the template as a new hire would see it | stays on screen (preview view) | admin+ |
| 19 | Editor: "Save" | `BottomNav` | `onPress` | saves all changes → `tablesDB.updateRow('onboarding_templates', ...)` | stays on screen, shows toast | admin+ |
| 20 | Preview: "Back to Editor" | `PreviewBottomNav` | `onPress` | sets `viewMode = 'editor'` | stays on screen (editor view) | admin+ |
| 21 | Preview: "Publish" | `PreviewBottomNav` | `onPress` | sets `is_active = true` → `tablesDB.updateRow(...)` → `viewMode = 'list'` | stays on screen (list view) | admin+ |

### 5. Routing
- **Where users arrive from**:
  - Admin dashboard "Onboarding Builder" quick action → `/(admin)/onboarding-builder`
- **Where users go next**:
  - Back → returns to admin dashboard
- **Back button behavior**: standard.

### 6. Duplicates / overlaps
- **Partial overlap with `/(hr)/onboarding.tsx` (Screen 32)**: the builder (this screen) is for DESIGNING templates; the HR screen is for ASSIGNING templates to new hires and tracking progress. Not a duplicate — they serve different purposes (design vs execution).

### 7. Open questions (RESOLVED)

**Q24.1 (resolved)**: Yes — support draft/published state. `is_active` boolean on the template. Drafts have `is_active = false` and don't appear in HR's template picker. The "Publish" button sets `is_active = true`.

**Q24.2 (resolved)**: No task dependencies for MVP. Just `sort_order` for suggested order. HR can complete tasks in any order.

**Q24.3 (resolved)**: No template library for MVP. Each company builds their own templates.

**Q24.4 (NEW — resolved)**: Default template hardcoded in the app. Per user direction: "we will give one template like some prewritten hard-coded tasks on the app which the admin can remove."

**Implementation**:
- A `DEFAULT_TEMPLATES` constant in `lib/onboarding-defaults.ts` contains one pre-written template with standard onboarding tasks (based on HR industry best practices — see research below).
- When a company first enables the Onboarding feature (in the company-setup wizard Step 5.5 or later in company-settings), this default template is automatically created as a row in the `onboarding_templates` table.
- The admin can then customize it: remove tasks, add tasks, rename, etc. Changes sync to the backend.
- The admin can also create additional templates from scratch.

**Q24.5 (NEW — resolved)**: Multiple templates per role. Per user direction: "multiple roles need multiple ways of onboarding, like you wouldn't make the onboarding same for an intern and HR."

**Research findings** (from Creately's Role-Specific Job Onboarding Guide + SHRM + Cornerstone OnDemand): the industry standard is to create role-specific onboarding templates. Key role categories:

| Role category | Onboarding focus | Example tasks |
|---|---|---|
| **Technical** (developers, engineers) | Tool access, codebase orientation, pair programming, security processes | Set up dev environment, Git access, codebase walkthrough, pair programming session, CI/CD training |
| **Customer-facing** (sales, support, success) | Product knowledge, customer personas, communication skills | Product demo training, customer persona review, shadowing calls, CRM setup |
| **Leadership** (managers, directors, executives) | Strategic context, stakeholder mapping, reporting expectations | Company strategy briefing, stakeholder mapping, 1:1 with team, OKR alignment |
| **Administrative/HR** | Company policies, compliance, HR tools, confidentiality | HR policy training, payroll system access, confidentiality agreement, employee handbook review |
| **Interns/Temporary** | Simplified onboarding — billing, basic access, conduct policies | Basic account setup, code of conduct, tool access, team introduction (shorter duration) |

**Implementation**:
- The `onboarding_templates` table has a `target_role_category` field: `all` | `technical` | `customer_facing` | `leadership` | `administrative` | `intern` | `custom`.
- When HR assigns a template to a new hire (Screen 32), the system suggests templates matching the new hire's role category first, with a fallback to `all` templates.
- The default hardcoded template (Q24.4) has `target_role_category = 'all'` — a general-purpose template. Admin can create additional role-specific templates.
- The "New Template" modal lets the admin pick a role category. If they pick `technical`, the app pre-fills with a suggested technical onboarding template (hardcoded suggestions the admin can edit/remove).

**Q24.6 (NEW — resolved)**: Per-employee progress tracking + manager visibility. Per user direction: "we will track each employee progress so that the person they report to will be able to see the progress, what they did or did not do."

**Implementation**:
- When HR assigns a template to a new hire (Screen 32), the system creates:
  - An `onboarding_cases` row: links the new hire to the template, with `status = 'in_progress'` and `progress_percent = 0`.
  - Multiple `onboarding_tasks` rows: one per task in the template, each with `status = 'pending'`, `assigned_to` (the new hire's userId or a specific role), `assigned_to_role` (who should complete it), and `due_date` (computed from the task's phase + the new hire's start date).
- **Progress tracking**:
  - Each `onboarding_tasks` row has a `status` field: `pending` | `in_progress` | `completed` | `skipped` | `overdue`.
  - When a task is marked complete (by the assignee), the `onboarding_cases.progress_percent` is recomputed: `completed_tasks / total_tasks * 100`.
  - A task is auto-marked `overdue` if `due_date < now AND status = 'pending'`.
- **Manager visibility**:
  - The new hire's manager (the user's `reports_to`) can see the onboarding case progress via:
    - A card on the dashboard (if manager role) showing "Alice's onboarding: 60% complete (3 of 5 tasks done)".
    - The HR onboarding screen (Screen 32) shows all cases — managers see only their direct reports' cases.
  - Per-row RLS on `onboarding_cases` and `onboarding_tasks`: `read = Role.user(new_hire_userId)` + `Role.user(manager_userId)` + `Role.team(companyId, ['hr', 'administrator', 'owner'])`.
  - The manager can see which tasks are done, which are pending, and which are overdue. The manager can also mark tasks complete on behalf of the new hire (e.g. "IT setup was done by me").

### 8. Implementation status
- [x] File exists (current — 311 lines, complex)
- [x] Decision: draft/published state (Q24.1)
- [x] Decision: no task dependencies for MVP (Q24.2)
- [x] Decision: no template library for MVP (Q24.3)
- [x] Decision: default hardcoded template auto-created when Onboarding feature enabled (Q24.4)
- [x] Decision: multiple templates per role category — `target_role_category` field (Q24.5)
- [x] Decision: per-employee progress tracking + manager visibility (Q24.6)
- [ ] Create `lib/onboarding-defaults.ts` with `DEFAULT_TEMPLATES` constant (one general-purpose template + suggested task sets per role category)
- [ ] Auto-create default template when Onboarding feature is first enabled
- [ ] Replace hardcoded `INITIAL_TEMPLATES` / `INITIAL_TASKS` / `INITIAL_DOCUMENTS` / `AUTOMATION_RULES` with `useCachedQuery`
- [ ] Wire list view to `onboarding_templates` table (cursor pagination, filter by `target_role_category`)
- [ ] Wire editor Basic Info step to `tablesDB.createRow` / `updateRow('onboarding_templates', ...)` with `target_role_category` field
- [ ] Wire Tasks step to CRUD on `onboarding_template_tasks` table
- [ ] Wire Documents step to CRUD on `onboarding_template_documents` table
- [ ] Wire Automation step to `automation_rules` JSON field on template
- [ ] Task reorder (drag-and-drop) → batch update `sort_order`
- [ ] "Preview" view (renders template as new hire would see it)
- [ ] "Publish" button sets `is_active = true`
- [ ] "Duplicate" template (copy template + tasks + docs)
- [ ] Role category picker in "New Template" modal (pre-fills suggested tasks)
- [ ] Schema: add `target_role_category` column to `onboarding_templates` table
- [ ] Schema: create `onboarding_cases` table (links new hire to template, tracks progress)
- [ ] Schema: create `onboarding_tasks` table (per-employee task instances with status + due_date)
- [ ] RLS on `onboarding_cases` + `onboarding_tasks`: self + manager + HR+ can read
- [ ] Cache invalidation after each write
- [ ] Appwrite Console: create tables with RLS
- [ ] Feature gate: hide this screen if `!enabledFeatures.includes('onboarding')`
- [ ] Tested on iOS + Android (create / edit / preview / publish / duplicate / delete + role categories)

---


<a id="screen-25"></a>
## Screen 25 of 65: `app/(admin-tabs)/_layout.tsx` — Admin tab bar (owner/administrator daily app)

### 1. Identity
- **File**: `app/(admin-tabs)/_layout.tsx` (exists — 65 lines)
- **Route**: not a route — the layout that renders the floating bottom tab bar for the admin daily app
- **Group**: `(admin-tabs)`
- **Layout**: uses `expo-router/ui`'s `Tabs` + `TabSlot` + `TabTrigger` (same pattern as `(tabs)/_layout.tsx` Screen 11, but with dark background `#0E0F0C` and `AdminTabButton` component instead of `TabButton`)
- **Purpose**: Container for the 4 admin-facing tabs: Overview (dashboard), People (employee management), Company (settings), Payscale (pay grades/analytics). Renders a floating dark pill-shaped tab bar at the bottom.

### 2. Who is this for?
- **Roles that can access**: `owner` / `administrator` (per Q5.3, these roles route here after login; HR routes to `/(tabs)`)
- **Tier gate**: all tiers
- **Feature gate**: none — all 4 tabs are always visible to admin/owner
- **Department scope**: n/a (layout doesn't filter by department — child screens do)

### 3. What data does it receive?
- **Query params**: none
- **Appwrite reads**: none (the layout itself is static — child screens handle their own data)
- **Appwrite writes**: none
- **API route calls**: none
- **Cloud Function calls**: none

**Reads from `useSession()`**:
- `roles[]` — to verify the user is owner/administrator (if not, redirect to `/(tabs)`)

### 4. Buttons / actions

The tab bar has 4 `TabTrigger` buttons (the floating dark pill at the bottom):

| # | Tab name | Icon | Label | Navigates to | Notes |
|---|---|---|---|---|---|
| 1 | `index` | `layout` | "Overview" | `/(admin-tabs)/` (dashboard) | Default tab — KPIs, pending approvals, quick actions, setup checklist banner |
| 2 | `employees` | `users` | "People" | `/(admin-tabs)/employees` | Employee management (CRUD, invite, terminate, role change) |
| 3 | `settings` | `settings` | "Company" | `/(admin-tabs)/settings` | Company settings (departments, locations, policies, features, approval policy) |
| 4 | `analytics` | `dollar-sign` | "Payscale" | `/(admin-tabs)/analytics` | Payscale config + analytics dashboard |

> **NOTE**: The current code labels tab 4 as "Payscale" with a `dollar-sign` icon but routes to `analytics`. Per Screen 28 (`(admin-tabs)/analytics.tsx`), this is the analytics screen, not the payscale screen. The payscale config is at `/(admin)/payscale-config.tsx` (Screen 23), accessed via a CTA from the Overview tab.
>
> This is a naming mismatch — the tab says "Payscale" but the screen is analytics. Needs resolution — see Q25.1.

### 5. Routing
- **Where users arrive from**:
  - Post-login redirect for `owner` / `administrator` (per Q5.3)
  - Company-setup wizard Step 6 "Go to Dashboard" → `router.replace('/(admin-tabs)')`
- **Where users go next**: stays within `(admin-tabs)` group until user signs out or navigates to a sibling group (`(admin)` for config screens, `(tabs)` for employee view, `(settings)` for personal settings, `(advanced)` for advanced features)
- **Back button behavior**: standard Expo Router — back goes to previous tab or exits the app if at root.

### 6. Duplicates / overlaps
- **DUPLICATE with `(tabs)/_layout.tsx` (Screen 11)** — but NOT a true duplicate. The `(tabs)` group is the employee/manager/HR daily app (Home, Updates, Team, Calendar, Profile). The `(admin-tabs)` group is the owner/administrator daily app (Overview, People, Company, Payscale). They have different tabs, different styling (admin is dark pill), and different role access.
- The `(admin-tabs)/settings.tsx` (Screen 29) is a **DUPLICATE** with `(admin)/company-settings.tsx` (Screen 20) — will be resolved when we reach Screen 29.

### 7. Open questions

**Q25.1 (resolved)**: Keep tab 4 as is — payscale IS a kind of analytics. Don't rename. Both payscale config and analytics are accessible from multiple places, only if needed.

**Q25.2 (resolved)**: Yes — use Expo Router's protected route pattern (not just `useEffect` redirect). Expo Router supports `<Redirect>` component and route-level guards. The `(admin-tabs)` group is wrapped in a protected route that checks `session.isOwner || session.isAdministrator` — if false, redirects to `/(tabs)`.

### 8. Implementation status
- [x] File exists (current — 65 lines)
- [x] Decision: rename tab 4 to "Analytics" with `bar-chart` icon (Q25.1)
- [x] Decision: role-based gate — redirect non-owner/admin to `/(tabs)` (Q25.2)
- [ ] Rename tab 4 label from "Payscale" to "Analytics"
- [ ] Change tab 4 icon from `dollar-sign` to `bar-chart`
- [ ] Add role gate `useEffect` (redirect non-owner/admin to `/(tabs)`)
- [ ] Verify all 4 child routes are reachable from this layout
- [ ] Test tab switching animation
- [ ] Test on iOS + Android (dark pill design + safe area + keyboard)

---

<a id="screen-26"></a>
## Screen 26 of 65: `app/(admin-tabs)/index.tsx` — Admin dashboard (merged from Screen 18)

### 1. Identity
- **File**: `app/(admin-tabs)/index.tsx` (exists)
- **Route**: `/(admin-tabs)/` (default tab in the admin tab bar)
- **Group**: `(admin-tabs)`
- **Layout**: `app/(admin-tabs)/_layout.tsx`
- **Purpose**: The single admin dashboard. Merges features from the deleted `/(admin)/dashboard.tsx` (Screen 18). Shows: company KPIs (employee count, attendance %, pending approvals), pending approvals feed, pending invitations, recent activity, quick actions (adapted by role per Q12.4 matrix), setup checklist banner (for first 7 days after registration), and pending-owner banner (for administrators in companies with pending owner).

### 2. Who is this for?
- **Roles that can access**: `owner` / `administrator` (enforced by the layout's role gate, Screen 25 Q25.2)
- **Tier gate**: all tiers
- **Feature gate**: none (always visible to admin/owner)
- **Department scope**: company-wide

### 3. What data does it receive?

**Query params**:
- `?action=run-payroll` — deep link to trigger the payroll run flow (from dashboard quick action)
- `?action=invite` — deep link to trigger the invite employee flow

**Reads from `useSession()`**:
- `user.$id`, `activeTenantId`, `roles[]`, `company.*`
- `company.owner_pending_email` — for the pending-owner banner
- `company.setup_completed_at` — for the setup checklist banner (show if < 7 days ago)
- `planTier` — for upgrade CTA if on Free tier

**Appwrite reads** (via `useCachedQuery`):

```typescript
// 1. Company stats — employee count (active only)
const { data: activeEmployees } = useCachedQuery(
  'users',
  [
    Query.equal('company_id', session.activeTenantId),
    Query.equal('employment_status', 'active'),
    Query.limit(500),  // for count — may exceed 1 page, but we only need total
  ],
  { ttlMs: 5 * 60 * 1000 }  // 5 min TTL
);

// 2. Pending approvals — leave requests
const { data: pendingLeaves } = useCachedQuery(
  'leave_requests',
  [
    Query.equal('company_id', session.activeTenantId),
    Query.equal('status', 'pending'),
    Query.orderDesc('created_at'),
  ],
  { ttlMs: 30 * 1000, limit: 100 }  // 30 sec TTL
);

// 3. Pending approvals — expense claims
const { data: pendingExpenses } = useCachedQuery(
  'expense_claims',
  [
    Query.equal('company_id', session.activeTenantId),
    Query.equal('status', 'pending'),
    Query.orderDesc('created_at'),
  ],
  { ttlMs: 30 * 1000, limit: 100 }
);

// 4. Pending approvals — document verifications
const { data: pendingDocs } = useCachedQuery(
  'documents',
  [
    Query.equal('company_id', session.activeTenantId),
    Query.equal('status', 'pending_verification'),
    Query.orderDesc('created_at'),
  ],
  { ttlMs: 30 * 1000, limit: 100 }
);

// 5. Pending invitations — via Teams API (not TablesDB, not cached by useCachedQuery)
//    Fetched fresh: teams.listMemberships({ teamId, queries: [Query.equal('confirm', false)] })

// 6. Recent activity (notifications for this admin user)
const { data: recentActivity } = useCachedQuery(
  'notifications',
  [
    Query.equal('target_user_id', session.user.$id),
    Query.orderDesc('created_at'),
  ],
  { ttlMs: 30 * 1000, limit: 10 }
);

// 7. Onboarding progress (for managers who have direct reports currently onboarding)
//    Only shown if the admin also has direct reports (rare but possible)
const { data: onboardingCases } = useCachedQuery(
  'onboarding_cases',
  [
    Query.equal('company_id', session.activeTenantId),
    Query.equal('status', 'in_progress'),
  ],
  { ttlMs: 5 * 60 * 1000, limit: 50 }
);
```

**Appwrite writes**: none — this is a dashboard (read-only). All actions navigate to other screens.

**API route calls**: none.

**Cloud Function calls**: none directly. (The "Run Payroll" quick action navigates to `/(helper)/payroll?action=run`, which triggers the `runPayroll` CF — but that's handled by Screen 57, not here.)

### 4. Buttons / actions

| # | Button | Component | Action | Triggers | Navigates to | Role-gated? |
|---|---|---|---|---|---|---|
| 1 | "Invite Employee" (quick action) | quick action card | `onPress` | — | `/(admin-tabs)/employees?action=invite` (push) | owner+ |
| 2 | "Approvals Center" (quick action) | quick action card | `onPress` | — | `/(tabs)/calendar?tab=pending` (push) | owner+ |
| 3 | "Company Settings" (quick action) | quick action card | `onPress` | — | `/(admin)/company-settings` (push) | owner+ |
| 4 | "Run Payroll" (quick action) | quick action card | `onPress` | — | `/(helper)/payroll?action=run` (push) | owner+ |
| 5 | "Pending Leaves" card (tap) | KPI card | `onPress` | — | `/(tabs)/calendar?tab=pending` (push) | owner+ |
| 6 | "Pending Expenses" card (tap) | KPI card | `onPress` | — | `/(advanced)/expenses?tab=pending` (push) | owner+ |
| 7 | "Pending Documents" card (tap) | KPI card | `onPress` | — | `/(admin-tabs)/employees?tab=documents` (push) | owner+ |
| 8 | "Pending Invitations" card (tap) | card | `onPress` | — | `/(admin-tabs)/employees?tab=invitations` (push) | owner+ |
| 9 | "Recent Activity" item (tap) | activity list | `onPress` | — | depends on notification type (deep link to relevant screen) | owner+ |
| 10 | Setup checklist item (tap) | checklist banner | `onPress` | — | navigates to the relevant setup screen (e.g. "Configure Payscale" → `/(admin)/payscale-config`) | owner+ |
| 11 | "Re-send invite" (pending owner banner) | banner button | `onPress` | `teams.createMembership({ teamId, email, roles: ['owner'] })` | stays on screen | administrator only |
| 12 | "Change owner email" (pending owner banner) | banner button | `onPress` | opens modal → re-sends invite | stays on screen | administrator only |
| 13 | "Switch to Employee View" (header) | header button | `onPress` | — | `/(tabs)` (replace) — owner/admin can switch to the employee app view | owner+ |
| 14 | "Upgrade Plan" CTA (if Free tier) | banner | `onPress` | — | `/(settings)/billing` (push) | owner only |

### 5. Routing
- **Where users arrive from**:
  - Post-login redirect for `owner` / `administrator` (per Q5.3)
  - Company-setup wizard Step 6 "Go to Dashboard" → `router.replace('/(admin-tabs)')`
  - Tab bar "Overview" tap
- **Where users go next**:
  - Various admin screens via quick actions + KPI cards
  - "Switch to Employee View" → `/(tabs)` (the employee app)
- **Back button behavior**: standard — this is the root of the admin tab stack.

### 6. Duplicates / overlaps
- **Merged from `/(admin)/dashboard.tsx` (Screen 18, DELETED)**. All features from Screen 18 are now here.
- **Partial overlap with `/(tabs)/index.tsx` (Screen 12, employee dashboard)**: both are dashboards. But this one is admin-focused (company-wide KPIs, pending approvals across the company, setup checklist, pending owner banner). The employee dashboard is personal (own metrics, own quick actions, own recent activity). They serve different audiences.
- The "Switch to Employee View" button (action 13) lets owners/admins switch to the employee app — useful for owners who also do employee work.

### 7. Open questions (RESOLVED)

**Q26.1 (resolved + expanded)**: No "Welcome aboard" banner on the admin dashboard for the admin/owner. BUT — **both admin and invited employees should see pending onboarding tasks on their dashboard**.

- **Admin/owner**: sees a setup checklist banner (if company setup is incomplete — everything is optional, they can skip and configure later). Also sees onboarding progress of their direct reports (if any).
- **Invited employee**: sees their own onboarding task progress on the employee dashboard (`/(tabs)/index.tsx` Screen 12). A card showing "Onboarding: 60% complete (3 of 5 tasks done)" with a link to the onboarding details.

This means the employee dashboard (Screen 12) also needs an onboarding progress card.

**Q26.2 (resolved)**: Yes — "Switch to Employee View" as a header icon (top-right) that calls `router.replace('/(tabs)')`.

**Q26.3 (NEW — resolved)**: Everything in the company-setup wizard is optional. Per user direction: "if he chooses the emp count then thats enough for us to deduce what he needs or not. He can skip and configure later."

- The wizard still goes through Steps 3-6, but every step has a "Skip for now" button.
- If the user picks company size in Step 1 (Screen 8), the system deduces sensible defaults for departments, pay schedule, features, and approval policy.
- The user can skip all of Steps 3-6 and go straight to the dashboard. The setup checklist banner on the admin dashboard shows what's still unconfigured, with quick links.

### 8. Implementation status
- [x] File exists
- [x] Decision: merged from Screen 18 (deleted)
- [x] Decision: no "Welcome aboard" banner on admin dashboard (Q26.1)
- [x] Decision: onboarding tasks shown on both admin + employee dashboards (Q26.1)
- [x] Decision: "Switch to Employee View" as header icon (Q26.2)
- [x] Decision: everything in wizard is optional, skip and configure later (Q26.3)
- [ ] Replace hardcoded data with `useCachedQuery` for company stats + pending approvals
- [ ] KPI cards: employee count, attendance %, pending leaves/expenses/docs
- [ ] Pending invitations card (via Teams API)
- [ ] Recent activity feed (from `notifications` table)
- [ ] Quick actions adapted by role (per Q12.4 matrix — but owner/admin get the same set since both are admin+)
- [ ] Setup checklist banner (optional steps — shows what's unconfigured)
- [ ] Onboarding progress card (for admin viewing direct reports' onboarding)
- [ ] Pending owner banner (for administrators)
- [ ] "Switch to Employee View" header icon → `router.replace('/(tabs)')`
- [ ] "Upgrade Plan" CTA (if Free tier)
- [ ] Tested on iOS + Android

---


<a id="screen-27"></a>
## Screen 27 of 65: `app/(admin-tabs)/employees.tsx` — Employee management (CRUD + invite + terminate + role change)

### 1. Identity
- **File**: `app/(admin-tabs)/employees.tsx` (exists — 109 lines, currently uses hardcoded `EMPLOYEES` mock data + client-side filtering)
- **Route**: `/(admin-tabs)/employees`
- **Group**: `(admin-tabs)`
- **Layout**: `app/(admin-tabs)/_layout.tsx`
- **Purpose**: The HR/admin/owner employee management screen. Browse all employees (including terminated), search, filter by status, invite new employees, edit employee work info, change roles, terminate, bulk import. This is the MERGED version of the deleted `/(admin)/employee-mgmt.tsx` (Screen 21).

### 2. Who is this for?
- **Roles that can access**: `hr` / `administrator` / `owner` (NOT employees or managers — this is admin-only)
- **Tier gate**: all tiers
- **Feature gate**: none (Employee Management is a core feature)
- **Department scope**: company-wide (HR+ can see all employees regardless of department)

### 3. What data does it receive?

**Query params**:
- `?action=invite` — open the invite employee modal directly
- `?action=import` — navigate to the CSV import wizard (`/(admin)/data-import`)
- `?action=edit&userId=<id>` — open the edit modal for a specific employee (from profile screen "Edit Work Info" button)
- `?tab=all` (default) | `?tab=active` | `?tab=probation` | `?tab=on_leave` | `?tab=terminated` | `?tab=invitations`
- `?userId=<id>` — deep link to a specific employee (auto-expand their card)

**Reads from `useSession()`**:
- `user.$id`, `activeTenantId`, `roles[]`, `directReports[]`

**Appwrite reads** (via `useCachedQuery`):

```typescript
// Employee list (paginated, cursor-based) — includes terminated (unlike Screen 15 directory)
const queries: any[] = [
  Query.equal('company_id', session.activeTenantId),
];

// Status filter
if (activeFilter === 'active') queries.push(Query.equal('employment_status', 'active'));
else if (activeFilter === 'probation') queries.push(Query.equal('employment_status', 'probation'));
else if (activeFilter === 'on_leave') queries.push(Query.equal('employment_status', 'on_leave'));
else if (activeFilter === 'terminated') queries.push(Query.equal('employment_status', 'terminated'));
// 'all' = no status filter

// Search
if (searchQuery.trim()) {
  queries.push(Query.search('full_name', searchQuery.trim()));
}

queries.push(Query.orderDesc('created_at'));

const { data: employees, isLoading, hasMore, loadMore } = useCachedQuery(
  'users',
  queries,
  { ttlMs: 30 * 1000, limit: 25, cursor }  // 30 sec TTL, 25 per page
);
// RLS: read = Role.team(companyId, ['hr', 'administrator', 'owner']) — HR+ can read ALL employees
//       (including terminated — the directory (Screen 15) filters them out, but here we show all).

// Pending invitations — via Teams API (not TablesDB)
// teams.listMemberships({ teamId, queries: [Query.equal('confirm', false)] })
```

**Appwrite writes** (client SDK):

```typescript
// Invite employee
await teams.createMembership({
  teamId: session.activeTenantId,
  email: inviteEmail,
  roles: [inviteRole],  // 'employee' | 'manager' | 'hr'
  name: inviteFullName,
  url: 'https://keystone.amplytic.dev/(auth)/accept-invite',
});
// → Appwrite sends invite email via SMTP
// → Creates a pending team membership
// → After invitee accepts: creates users table row + calls /api/sync-labels

// Edit employee work info (job_title, level, reports_to, department_id, employment_type, employment_status)
await tablesDB.updateRow({
  databaseId, tableId: 'users',
  rowId: employeeId,
  data: { job_title, level, reports_to, department_id, employment_type, employment_status },
});
await invalidateCacheForTable('users');

// Change role (needs API route for label sync)
await teams.updateMembershipRoles({
  teamId: session.activeTenantId,
  membershipId: membershipId,
  roles: [newRole],
});
// → Then call /api/sync-labels to update the user's labels
await fetch('/api/sync-labels', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${await account.createJWT()}` },
  body: JSON.stringify({ userId: targetUserId }),
});

// Terminate employee (triggers offboarding — but NOT finalize here)
await tablesDB.updateRow({
  databaseId, tableId: 'users',
  rowId: employeeId,
  data: { employment_status: 'terminated', exit_date: new Date().toISOString() },
});
// → Then navigate to offboarding flow (Screen 47) to finalize (kill sessions + rewrite RLS)
// → OR call the offboarding initiate API route

// Make department head
await tablesDB.updateRow({
  databaseId, tableId: 'departments',
  rowId: departmentId,
  data: { head_user_id: employeeId },
});
await invalidateCacheForTable('departments');
```

**API route calls**:
- `POST /api/sync-labels` — after role change (requires API key for `users.updateLabels()`)
- `POST /api/employees/[id]/change-role` — alternative to client-side `teams.updateMembershipRoles()` + `/api/sync-labels` (single API route that does both atomically — per Screen 63)

**Cloud Function calls**:
- None directly. Terminate triggers the offboarding finalize CF via Screen 47.

### 4. Buttons / actions

| # | Button | Component | Action | Triggers | Navigates to | Role-gated? |
|---|---|---|---|---|---|---|
| 1 | Search bar | `Header onSearchChange` | `onChangeText` | sets `searchQuery`, debounces 300ms, resets cursor, re-fetches | stays on screen | hr+ |
| 2 | Filter tab: All / Active / Probation / On Leave / Terminated / Invitations | `FilterTabs onSelect` | `onPress` | sets `activeFilter`, resets cursor, re-fetches | stays on screen | hr+ |
| 3 | Employee card (tap to expand) | `EmployeeCard onToggle` | `onPress` | toggles `expandedEmployeeId` — shows action buttons | stays on screen | hr+ |
| 4 | "Invite Employee" (quick action bar) | `QuickActionsBar onAdd` | `onPress` | opens invite modal → `teams.createMembership()` | stays on screen, shows success toast | hr+ |
| 5 | "Bulk Import" (quick action bar) | `QuickActionsBar onBulk` | `onPress` | — | `/(admin)/data-import` (push) | admin+ |
| 6 | "Export" (quick action bar) | `QuickActionsBar onExport` | `onPress` | generates CSV of all employees (client-side) → share sheet | stays on screen | hr+ |
| 7 | Expanded card: "Edit" | `EmployeeCard onAction('edit')` | `onPress` | opens edit modal → `tablesDB.updateRow('users', ...)` | stays on screen | hr+ |
| 8 | Expanded card: "Change Role" | `EmployeeCard onAction('role')` | `onPress` | opens role picker → `teams.updateMembershipRoles()` + `/api/sync-labels` | stays on screen | owner only (admin can't promote to admin/owner; hr can't change roles at all) |
| 9 | Expanded card: "Make Dept Head" | `EmployeeCard onAction('head')` | `onPress` | `tablesDB.updateRow('departments', ..., { head_user_id: employeeId })` | stays on screen | admin+ |
| 10 | Expanded card: "Terminate" | `EmployeeCard onAction('terminate')` | `onPress` | opens confirmation modal → `tablesDB.updateRow('users', ..., { employment_status: 'terminated' })` → navigate to offboarding | `/(advanced)/offboarding?userId=<id>&action=initiate` (push) | owner only (HR can't terminate) |
| 11 | Expanded card: "View Profile" | `EmployeeCard onAction('view')` | `onPress` | — | `/(tabs)/profile?userId=<colleagueId>` (push) | hr+ |
| 12 | Expanded card: "View Documents" | `EmployeeCard onAction('docs')` | `onPress` | — | `/(employee)/documents?userId=<colleagueId>` (push) | hr+ |
| 13 | "Load More" (implicit scroll) | `FlatList onEndReached` | n/a | calls `loadMore()` — fetches next page via cursor | stays on screen | hr+ |

### 5. Routing
- **Where users arrive from**:
  - Admin tab bar "People" tap
  - Admin dashboard "Invite Employee" quick action → `?action=invite`
  - Admin dashboard "Pending Invitations" card → `?tab=invitations`
  - Admin dashboard "Pending Documents" card → `?tab=documents` (filtered)
  - Profile screen "Edit Work Info" → `?action=edit&userId=<id>`
  - Company-setup wizard Step 5 "Invite manually later" → `?action=invite`
- **Where users go next**:
  - Edit modal → stays on screen
  - "View Profile" → `/(tabs)/profile?userId=<id>`
  - "View Documents" → `/(employee)/documents?userId=<id>`
  - "Bulk Import" → `/(admin)/data-import`
  - "Terminate" → `/(advanced)/offboarding?userId=<id>&action=initiate`
- **Back button behavior**: standard — back goes to admin dashboard (root of admin tab stack).

### 6. Duplicates / overlaps
- **Merged from `/(admin)/employee-mgmt.tsx` (Screen 21, DELETED)**. This is the single employee management screen.
- **Partial overlap with `/(tabs)/employees.tsx` (Screen 15, employee directory)**: the directory is read-only (all roles can browse colleagues). This screen is admin-only with CRUD actions. Different RLS, different UI.
- **Partial overlap with `/(tabs)/profile.tsx` (Screen 16, profile)**: the profile screen shows a single employee's detail (read + edit own fields). This screen shows a list + CRUD actions. The "View Profile" button navigates to Screen 16.

### 7. Open questions (RESOLVED + RESEARCHED)

**Q27.1 (resolved + researched)**: Research findings from Gusto's role management docs (verified):

> "Only the Account owner (Primary admin) can add, remove, or edit roles and permissions for other people. Even All access admins cannot manage roles."

> BambooHR: "Only owners can change roles. Full Admins can do everything EXCEPT manage roles."

**Confirmed: only the OWNER can change roles.** Not administrators, not HR. This is the industry standard across Gusto, BambooHR, and Workday.

**Role change authority matrix**:

| Action | owner | administrator | hr | manager | employee |
|---|:---:|:---:|:---:|:---:|:---:|
| Promote/demote to any role | ✓ (server-side API) | ✗ | ✗ | ✗ | ✗ |

The role change is done via a server-side API route `POST /api/employees/[id]/change-role` that:
1. Validates the caller is `owner` (JWT check + team membership check)
2. Calls `teams.updateMembershipRoles()` (requires API key — server-side)
3. Calls `users.updateLabels()` to sync the user's labels (requires API key)
4. **Updates the employee's payscale** — if promoted to a higher role, their `pay_grade_id` on `users_sensitive` is updated to match the new role's grade. If demoted, the payscale is adjusted down. A `salary_changes` row is created for audit trail.
5. Writes an audit log entry: `action = 'role_changed'`
6. Sends a notification to the affected employee: "Your role has been changed to <newRole> by <ownerName>"

**HR cannot promote.** HR manages employee data (job_title, department, level, etc.) but NOT team roles. HR CAN invite new employees with a designated role (via `teams.createMembership()`).

**Q27.2 (resolved + MAJOR CHANGE)**: "Terminate" behavior is completely revised per user direction.

**New termination flow**:
1. **Terminate = remove from team** (`teams.deleteMembership()`) — but does NOT:
   - Delete the Appwrite account (account stays)
   - Kill sessions (session stays — user is still logged in)
   - Rewrite per-row RLS (too expensive — can't update millions of rows)
   - Set `employment_status` (that's done by the offboarding flow, not the terminate action itself)

2. **After termination, the user sees a NEW "terminated" screen** (`app/(auth)/terminated.tsx` — to be added):
   - Shows: who terminated them, when, the reason
   - Shows: the contact email of the person who handles termination (HR/admin/owner)
   - Shows: the user's own email (for reference)
   - Shows: "If you think this is a mistake, please contact the company"
   - The user is NOT redirected to `/(tabs)` — they stay on this terminated screen
   - The user can sign out from this screen

3. **The user can't access company data** because:
   - They're no longer in the team → `Role.team(companyId, ...)` RLS fails
   - Their `activeTenantId` becomes null (no team membership)
   - Every query includes `Query.equal('company_id', session.activeTenantId)` → returns nothing when `activeTenantId` is null

4. **If the terminated user joins a new company later** (via invite from a different company):
   - Their `activeTenantId` becomes the new company's teamId
   - Queries filter by `Query.equal('company_id', newTeamId)` → only new company data
   - Old company data is inaccessible because the query filter excludes it

5. **`belongs_to` / `company_id` pattern** (per user direction):
   - The `company_id` column on every table is the primary defense (query-level filter)
   - Per-row RLS is the secondary defense (coarse gate — any company member can attempt to read)
   - We do NOT rewrite per-row RLS on termination — the `company_id` filter handles isolation
   - This is acceptable because Appwrite permissions are OR-claused and we can't efficiently remove a user's permissions from millions of rows

6. **The terminate action on this screen** (Screen 27):
   - Calls `teams.deleteMembership(companyId, membershipId)` (client SDK — only owner can call this, per Appwrite's built-in team owner rule)
   - Does NOT call `account.deleteSessions()` (session stays)
   - Does NOT rewrite per-row RLS
   - Shows confirmation: "Employee terminated. They will see a terminated screen on their next app open."
   - The terminated EMPLOYEE sees the terminated screen on their next app foreground (when `SessionProvider` detects `teams.list().total === 0`)

7. **Offboarding flow (Screen 47)** is now OPTIONAL — it's for the administrative side (returning assets, exit interview, final pay). The actual access revocation (team removal) happens immediately via `teams.deleteMembership()`.

**New screen needed**: `app/(auth)/terminated.tsx` — the terminated user screen. Added to the plan as a new screen entry (will be inserted after the auth group).

**Q27.3 (resolved)**: Yes — "Export" exports the current filtered view (respects active filter + search). Client-side CSV generation.

### 8. Implementation status
- [x] File exists (current — 109 lines, hardcoded)
- [x] Decision: merged from Screen 21 (deleted)
- [x] Decision: only OWNER can change roles — server-side API route (Q27.1, researched)
- [x] Decision: payscale updated on promotion/demotion (Q27.1)
- [x] Decision: terminate = remove from team, session stays, user sees terminated screen (Q27.2)
- [x] Decision: `company_id` filter is primary isolation defense, no RLS rewrite on termination (Q27.2)
- [x] Decision: "Export" exports current filtered view (Q27.3)
- [x] Decision: new `app/(auth)/terminated.tsx` screen needed for terminated users
- [ ] Replace hardcoded `EMPLOYEES` with `useCachedQuery` for `users` table (cursor pagination, includes terminated)
- [ ] Implement filter tabs: All / Active / Probation / On Leave / Terminated / Invitations
- [ ] Implement search with debounce (300ms)
- [ ] "Invite Employee" modal → `teams.createMembership()` + SMTP email
- [ ] "Edit" modal → `tablesDB.updateRow('users', ...)` (work info fields)
- [ ] "Change Role" → `POST /api/employees/[id]/change-role` (owner only, server-side, includes payscale update)
- [ ] "Make Dept Head" → `tablesDB.updateRow('departments', ..., { head_user_id })`
- [ ] "Terminate" → `teams.deleteMembership()` (client SDK, owner only) — does NOT kill sessions, does NOT rewrite RLS
- [ ] "View Profile" → `/(tabs)/profile?userId=<id>`
- [ ] "View Documents" → `/(employee)/documents?userId=<id>`
- [ ] "Bulk Import" → `/(admin)/data-import`
- [ ] "Export" → client-side CSV generation (filtered view)
- [ ] Pending invitations tab (via Teams API `listMemberships`)
- [ ] Expanded card action buttons adapt by role (hr sees edit+view+invite; admin sees edit+head+view+docs+invite; owner sees all+change-role+terminate)
- [ ] New screen: `app/(auth)/terminated.tsx` — terminated user screen
- [ ] Cache invalidation after each write
- [ ] Tested on iOS + Android

---


<a id="screen-28"></a>
## Screen 28 of 65: `app/(admin-tabs)/analytics.tsx` — Payscale config + analytics (merged)

### 1. Identity
- **File**: `app/(admin-tabs)/analytics.tsx` (exists — 80 lines, currently identical to `/(admin)/payscale-config.tsx` Screen 23 — both import the same components and have the same logic)
- **Route**: `/(admin-tabs)/analytics`
- **Group**: `(admin-tabs)`
- **Layout**: `app/(admin-tabs)/_layout.tsx`
- **Purpose**: Per Q25.1, payscale IS analytics. This tab serves dual purpose: payscale configuration (pay grades, salary structures, deductions) AND company financial analytics (payroll summary, salary distribution, cost breakdown by department). Accessed from the admin tab bar as "Payscale" with `dollar-sign` icon.

> **NOTE**: This screen is currently identical to Screen 23 (`/(admin)/payscale-config.tsx`). Per Q25.1, we keep both — payscale config is accessible from multiple places (the `(admin)` route for setup, the `(admin-tabs)` route for daily use). They share the same components.

### 2. Who is this for?
- **Roles that can access**: `administrator` / `owner`
- **Tier gate**: all tiers
- **Feature gate**: none (Payroll is core)
- **Department scope**: company-wide

### 3. What data does it receive?

Same as Screen 23 — `useCachedQuery` for `pay_grades`, `salary_structures`, `deductions`, `departments` tables.

**Additional analytics data** (NEW — not in Screen 23):

```typescript
// Payroll cost summary (current month)
const { data: payrollRuns } = useCachedQuery(
  'payroll_runs',
  [
    Query.equal('company_id', session.activeTenantId),
    Query.orderDesc('pay_date'),
    Query.limit(12),  // last 12 payroll runs
  ],
  { ttlMs: 5 * 60 * 1000, limit: 12 }
);

// Employee count by currency (for multi-currency payroll planning)
// This requires querying all active employees and grouping by pay_currency
// For MVP: just show the total employee count + total monthly payroll cost
```

### 4. Buttons / actions

Same as Screen 23 (pay grades CRUD, salary structures CRUD, deductions toggle). Plus:

| # | Button | Component | Action | Triggers | Navigates to | Role-gated? |
|---|---|---|---|---|---|---|
| (same 1-13 as Screen 23) | | | | | | |
| 14 | "View Payroll History" | analytics card | `onPress` | — | `/(helper)/payroll` (push) — see past payroll runs | admin+ |
| 15 | "Run Payroll" | analytics card | `onPress` | — | `/(helper)/payroll?action=run` (push) | admin+ |

### 5. Routing
- **Where users arrive from**: Admin tab bar "Payscale" tab
- **Where users go next**: Same as Screen 23 + payroll history

### 6. Duplicates / overlaps
- **DUPLICATE with Screen 23** (`/(admin)/payscale-config.tsx`) — both have the same payscale config UI. Per Q25.1, this is intentional — payscale is accessible from multiple places. They share the same components (`@/components/screens/admin/payscale-config`).

### 7. Open questions

**Q28.1**: Should this screen ALSO show analytics charts (salary distribution by department, payroll trend over time, cost breakdown), or just the payscale config?

Per Q25.1, "payscale is kind of analytics as well." So yes — add analytics charts alongside the config tabs.

Options:
- **(a)** Keep the 3 existing tabs (grades/structures/deductions) + add a 4th tab "Analytics" with charts.
- **(b)** Make this screen primarily analytics (charts + summary), and keep Screen 23 as the pure config screen.

My recommendation: **(a)** — add a 4th tab "Analytics" to this screen. The analytics tab shows: monthly payroll cost trend, salary distribution by department, employee count by currency, top earners (HR+ only). Confirm?

**Q28.2**: Should the analytics tab show data in the company's `default_currency` only, or per-employee `pay_currency`?

Per Q23.4 (multi-currency), employees can be on different currencies. Analytics aggregations are tricky with mixed currencies.

Options:
- **(a)** Show in `default_currency` only — convert all amounts using a fixed exchange rate (stored in `payscale_config` or fetched daily — deferred for MVP). For MVP: just show native currency per employee, no conversion.
- **(b)** Show per-currency breakdown — "USD: $50,000/month, EUR: €30,000/month, BDT: ৳500,000/month" as separate sections.

My recommendation: **(b)** for MVP — show per-currency breakdown. No conversion. Simpler, more transparent. Confirm?

### 8. Implementation status
- [x] File exists (current — 80 lines, identical to Screen 23)
- [x] Decision: payscale IS analytics — dual purpose screen (Q25.1)
- [x] Decision: add 4th tab "Analytics" with charts (Q28.1)
- [x] Decision: per-currency breakdown in analytics (Q28.2)
- [ ] Add "Analytics" tab (charts: payroll trend, salary distribution, per-currency breakdown)
- [ ] Wire analytics tab to `useCachedQuery` for `payroll_runs` + aggregated employee data
- [ ] "View Payroll History" → `/(helper)/payroll`
- [ ] "Run Payroll" → `/(helper)/payroll?action=run`
- [ ] Share components with Screen 23 (same `@/components/screens/admin/payscale-config`)
- [ ] Multi-currency: per-currency breakdown sections
- [ ] Tested on iOS + Android

---


<a id="screen-29"></a>
## Screen 29 of 65: `app/(admin-tabs)/settings.tsx` — ⚠️ DUPLICATE with Screen 20 → DELETE

### 1. Identity
- **File**: `app/(admin-tabs)/settings.tsx` (exists — 41 lines)
- **Route**: `/(admin-tabs)/settings`
- **Group**: `(admin-tabs)`
- **Layout**: `app/(admin-tabs)/_layout.tsx`

### Status: DELETE (merged into Screen 20)

**Confirmed duplicate**: `app/(admin-tabs)/settings.tsx` and `app/(admin)/company-settings.tsx` (Screen 20) are **identical files** — both import from `@/components/screens/admin/company-settings` and have the same component logic (GeneralTab / DepartmentsTab / LocationsTab / PoliciesHolidaysTab).

### Resolution (same pattern as Screens 18 and 21)

- **DELETE** `app/(admin-tabs)/settings.tsx`
- **KEEP** `app/(admin)/company-settings.tsx` (Screen 20) as the single company settings screen (with 6 tabs: General / Departments / Locations / Policies / Features / Approval Policy)
- The admin tab bar's "Company" tab should navigate to `/(admin)/company-settings` instead of having a duplicate screen

### BUT — the admin tab bar has 4 tabs

Currently the admin tab bar (Screen 25) has: Overview / People / Company / Payscale. If we delete `(admin-tabs)/settings.tsx`, the "Company" tab needs to point somewhere. Two options:

- **(a)** The "Company" tab pushes to `/(admin)/company-settings` (leaves the tab bar — it's a pushed screen, not a tab).
- **(b)** Keep a lightweight wrapper at `(admin-tabs)/settings.tsx` that just renders `<CompanySettingsScreen />` from the shared component, so it stays inside the tab bar. No duplicate code — just a re-export.

My recommendation: **(b)** — keep a 1-line re-export file so the tab stays functional. The actual logic lives in the shared component `@/components/screens/admin/company-settings`. Both Screen 20 and Screen 29 import the same component — no code duplication.

### Migration steps
1. Replace the contents of `app/(admin-tabs)/settings.tsx` with a 1-line re-export of the shared component.
2. OR: keep it as-is (it already imports the shared component — the only "duplication" is that both files exist as route entries, but they share the same component code).
3. All the actual implementation work is documented in Screen 20 (adding Features tab, Approval Policy tab, etc.).

### 8. Implementation status
- [x] File exists (41 lines — uses shared component, no actual code duplication)
- [x] Decision: keep as a re-export wrapper for the tab bar (Q29.1)
- [ ] All implementation work tracked under Screen 20
- [ ] No additional work needed on this file (it already uses the shared component)

---

<a id="screen-29b"></a>
## Screen 29b of 65: `app/(auth)/terminated.tsx` — Terminated user screen (NEW)

### 1. Identity
- **File**: `app/(auth)/terminated.tsx` (does NOT exist — to be created)
- **Route**: `/(auth)/terminated`
- **Group**: `(auth)`
- **Layout**: `app/(auth)/_layout.tsx`
- **Purpose**: Shown when a user's session is valid but they've been removed from all teams (terminated). Displays who terminated them, when, the reason, and contact information for the person handling the termination. The user can sign out from this screen.

### 2. Who is this for?
- **Roles that can access**: any authenticated user who has `teams.list().total === 0` (removed from all teams)
- **Tier gate**: n/a
- **Feature gate**: n/a
- **Department scope**: n/a (user has no company)

### 3. What data does it receive?

**Trigger**: `SessionProvider` (Screen 2b) detects `teams.list().total === 0` during the 6-step session load → redirects to this screen.

**State** (local):
- None — the screen is static. All info comes from the session context + a lookup.

**Appwrite reads** (client SDK):
```typescript
// The user is still authenticated (session exists) but has no team memberships.
// We can't query the `users` table (company_id filter returns nothing without a team).
// We can't query `notifications` (no company_id to filter by).
// We CAN read the user's account info:
const user = await account.get();  // returns { $id, email, name }

// We try to find the termination notification — but since the user has no team,
// we can't query the notifications table (RLS requires Role.team).
// Instead, we show generic info:
// - "You have been removed from <Company Name>"
// - "If you think this is a mistake, please contact your company's HR or administrator."
// - The user's email (for reference)
// - A sign-out button
```

**Appwrite writes**: none — the user can only sign out.

### 4. Buttons / actions

| # | Button | Component | Action | Triggers | Navigates to | Role-gated? |
|---|---|---|---|---|---|---|
| 1 | "Sign Out" | `Pressable` | `onPress` | `account.deleteSession('current')` | `/(auth)/login` (replace) | n/a |
| 2 | "Check your email" | `Pressable` | `onPress` | opens email app (deep link `mailto:`) | stays on screen | n/a |

### 5. Routing
- **Where users arrive from**: `SessionProvider` auto-redirect when `teams.list().total === 0`
- **Where users go next**: Sign out → `/(auth)/login`
- **Back button behavior**: disabled — the user can't go back to the app (they have no company access).

### 6. Duplicates / overlaps
None — this is a new screen.

### 7. Open questions

**Q-terminated-1 (resolved)**: Show the FULL termination details — who, when, reason, company name, contact emails. This is a real product, not an MVP. We build it properly.

**Implementation**:
- NEW table: `termination_records` — created when the owner terminates an employee (during the `teams.deleteMembership()` call).
- Per-row RLS: `read = Role.user(targetUserId)` — only the terminated user can read their own termination record. No team membership required (the user is already removed from the team).
- Schema:
  | Column | Type | Notes |
  |---|---|---|
  | `$id` | string | |
  | `target_user_id` | varchar(36) | The terminated user's Appwrite account ID |
  | `target_user_email` | varchar(255) | Denormalized (user may not be queryable after termination) |
  | `company_id` | varchar(36) | The company they were terminated from |
  | `company_name` | varchar(100) | Denormalized |
  | `terminated_by_user_id` | varchar(36) | The owner who terminated them |
  | `terminated_by_name` | varchar(100) | Denormalized |
  | `terminated_by_email` | varchar(255) | Denormalized — the contact email for the person who handles termination |
  | `hr_contact_email` | varchar(255) | The HR contact email (if different from terminated_by) |
  | `reason` | varchar(500) | The termination reason |
  | `terminated_at` | datetime | When the termination happened |
  | `created_at` | datetime | |

- The terminated user screen queries `termination_records` filtered by `target_user_id = session.user.$id` — returns the most recent record.
- Displays: company name, who terminated them, their email, the reason, the date, and contact emails (terminated_by_email + hr_contact_email).
- "If you think this is a mistake, please contact <company_name> at <email>" — actionable, not generic.
- This table is also added to `docs/11-schema-migration.md` as a new table to create.

**Updated `docs/11-schema-migration.md`**: add `termination_records` as the 6th new table.

### 8. Implementation status
- [ ] File created
- [ ] Detects `teams.list().total === 0` (via SessionProvider redirect)
- [ ] Shows generic termination message
- [ ] Shows user's email
- [ ] "Sign Out" button → `account.deleteSession('current')` → `/(auth)/login`
- [ ] "Check your email" button → opens email app
- [ ] No back button (user can't go back to the app)
- [ ] Tested with a real terminated user

---


<a id="screen-30"></a>
## Screen 30 of 65: `app/(hr)/_layout.tsx` — HR tools layout

### 1. Identity
- **File**: `app/(hr)/_layout.tsx` (exists — 11 lines, bare `Stack` with `headerShown: false`)
- **Route**: not a route — the layout that wraps all `(hr)` group screens
- **Group**: `(hr)`
- **Layout`: a bare `Stack` with `headerShown: false`
- **Purpose**: Container for the 6 HR tool screens: recruitment, onboarding, training, performance, reports, assets. No tab bar — these are pushed views accessed from the dashboard.

### 2. Who is this for?
- **Roles that can access**: `hr` / `administrator` / `owner` (HR tools are accessible to all HR+ roles)
- **Tier gate**: depends on the screen (some HR features like recruitment/onboarding are tier-gated)
- **Feature gate**: depends on the screen (e.g. recruitment requires `enabled_features.includes('recruitment')`)
- **Department scope**: company-wide (HR sees all employees)

### 3-6. (Same pattern as Screen 17 — `(admin)/_layout.tsx`)

### 7. Open questions

**Q30.1 (resolved)**: The `(tabs)` group is NOT protected — it's shared by ALL roles (employee, manager, HR, admin, owner). Role-based visibility happens at the COMPONENT level inside each screen. For example, managers see "Add to Calendar" buttons, employees only see the view. The route group itself is accessible to everyone.

Protected route groups (with route guards):
- `(admin-tabs)` — owner/admin only
- `(hr)` — HR+ only (hr, administrator, owner)
- `(admin)` — admin+ only (but company-setup is accessible to anyone who just registered)

Unprotected route groups (everyone can access, components adapt by role):
- `(tabs)` — all roles
- `(advanced)` — all roles (individual screens feature-gated)
- `(employee)` — all roles
- `(helper)` — all roles
- `(settings)` — all roles
- `(auth)` — pre-auth + terminated users

### 8. Implementation status
- [x] File exists (basic — 11 lines)
- [ ] Protected route guard added (pending Q30.1)

---

<a id="screen-31"></a>
## Screen 31 of 65: `app/(hr)/recruitment.tsx` — Candidate pipeline

### 1. Identity
- **File**: `app/(hr)/recruitment.tsx` (exists)
- **Route**: `/(hr)/recruitment`
- **Group**: `(hr)`
- **Layout**: `app/(hr)/_layout.tsx`
- **Purpose**: Manage the recruitment pipeline. HR browses candidates, advances them through stages (applied → screening → interviewed → offered → hired/rejected), adds new candidates, views candidate details, converts hired candidates to employees.

### 2. Who is this for?
- **Roles that can access**: `hr` / `administrator` / `owner`
- **Tier gate**: all tiers
- **Feature gate**: `enabled_features.includes('recruitment')` — if Recruitment is disabled, this screen is unreachable
- **Department scope**: company-wide (candidates aren't department-scoped until hired)

### 3. What data does it receive?

**Query params**:
- `?stage=applied` (default) | `?stage=screening` | `?stage=interviewed` | `?stage=offered` | `?stage=hired` | `?stage=rejected` | `?stage=all`
- `?positionId=<id>` — filter by open position

**Reads from `useSession()`**:
- `activeTenantId`, `roles[]`, `enabledFeatures[]`

**Appwrite reads** (via `useCachedQuery`):

```typescript
// Candidate list (paginated, cursor-based) — filtered by current stage
const queries: any[] = [
  Query.equal('company_id', session.activeTenantId),
];
if (activeStage !== 'all') queries.push(Query.equal('current_stage', activeStage));
queries.push(Query.orderDesc('applied_at'));

const { data: candidates, hasMore, loadMore } = useCachedQuery(
  'candidates',
  queries,
  { ttlMs: 30 * 1000, limit: 25, cursor }  // 30 sec TTL, 25 per page
);
// RLS: read = Role.team(companyId, ['hr', 'administrator', 'owner']) — HR+ only.

// Open positions (for the position filter)
const { data: positions } = useCachedQuery(
  'positions',
  [Query.equal('company_id', session.activeTenantId), Query.notEqual('status', 'closed')],
  { ttlMs: 60 * 60 * 1000, limit: 50 }  // 1 hour TTL
);

// Pipeline stats (count per stage — denormalized or client-side count)
// For MVP: just count from the loaded candidates. For large pipelines: a CF aggregates.
```

**Appwrite writes** (client SDK):

```typescript
// Add candidate
await tablesDB.createRow({
  databaseId, tableId: 'candidates',
  rowId: ID.unique(),
  data: {
    company_id: session.activeTenantId,
    full_name: candidateName,
    email: candidateEmail,
    phone: candidatePhone,
    applied_position: positionTitle,
    position_id: positionId,
    source: source,
    resume_file_id: resumeFileId,
    current_stage: 'applied',
    applied_at: new Date().toISOString(),
    notes: '',
    created_at: new Date().toISOString(),
  },
  permissions: [
    Permission.read(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
    Permission.update(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
    Permission.delete(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
  ],
});

// Advance candidate to next stage
await tablesDB.updateRow({
  databaseId, tableId: 'candidates',
  rowId: candidateId,
  data: { current_stage: newStage },
});
// Also create a stage history row
await tablesDB.createRow({
  databaseId, tableId: 'candidate_stage_history',
  rowId: ID.unique(),
  data: {
    candidate_id: candidateId,
    company_id: session.activeTenantId,
    from_stage: oldStage,
    to_stage: newStage,
    changed_by: session.user.$id,
    notes: notes || '',
    created_at: new Date().toISOString(),
  },
  permissions: [
    Permission.read(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
  ],
});
await invalidateCacheForTable('candidates');
await invalidateCacheForTable('candidate_stage_history');

// Hire candidate (convert to employee)
// This creates: Appwrite account + team membership + users table row + label sync
// Per the architecture, this requires an API route (users.updateLabels needs API key)
// OR: invite the candidate via teams.createMembership() and let them accept
// For "hire" flow: HR sets the candidate's stage to 'hired', then navigates to
// the employee-mgmt screen to invite them (or the system auto-invites).
```

**API route calls**:
- `POST /api/sync-labels` — after hiring a candidate (if they already have an Appwrite account and just need team membership + labels)
- OR: `teams.createMembership()` — if the candidate doesn't have an account yet (Appwrite sends invite email)

**Cloud Function calls**: none directly.

### 4. Buttons / actions

| # | Button | Component | Action | Triggers | Navigates to | Role-gated? |
|---|---|---|---|---|---|---|
| 1 | Stage filter tabs (All / Applied / Screening / Interviewed / Offered / Hired / Rejected) | stage tabs | `onPress` | sets `activeStage`, resets cursor, re-fetches | stays on screen | hr+ |
| 2 | Position filter dropdown | position picker | `onPress` | sets `positionId` filter | stays on screen | hr+ |
| 3 | "Add Candidate" FAB | floating button | `onPress` | opens add-candidate modal → `tablesDB.createRow('candidates', ...)` | stays on screen | hr+ |
| 4 | Candidate card (tap) | `CandidateCard` | `onPress` | — | opens candidate detail modal (inline) | hr+ |
| 5 | "Advance" (in candidate detail) | action button | `onPress` | opens advance modal → `tablesDB.updateRow(...)` + creates stage history | stays on screen | hr+ |
| 6 | "Reject" (in candidate detail) | action button | `onPress` | `tablesDB.updateRow(..., { current_stage: 'rejected' })` + stage history | stays on screen | hr+ |
| 7 | "Hire" (in candidate detail, when stage = 'offered') | action button | `onPress` | `tablesDB.updateRow(..., { current_stage: 'hired' })` + creates team membership invite | stays on screen, shows "Invite sent to <email>" | hr+ |
| 8 | "Upload Resume" (in add-candidate modal) | file picker | `onPress` | `storage.createFile('candidate-resumes', ...)` | stays on screen | hr+ |
| 9 | "Load More" (implicit scroll) | `FlatList onEndReached` | n/a | calls `loadMore()` | stays on screen | hr+ |

### 5. Routing
- **Where users arrive from**:
  - Dashboard quick action "Recruitment" (HR role per Q12.4) → `/(hr)/recruitment`
  - Dashboard shortcut (if recruitment feature enabled)
- **Where users go next**:
  - Hire → navigates to employee-mgmt to confirm the invite, or auto-invites
- **Back button behavior**: standard.

### 6. Duplicates / overlaps
None.

### 7. Open questions

**Q31.1**: Should the "Hire" action automatically send an invite email to the candidate?

Options:
- **(a)** Yes — when HR taps "Hire", the system auto-sends a `teams.createMembership()` invite to the candidate's email. The candidate appears as "hired" in the pipeline, and when they accept the invite, they become an active employee.
- **(b)** No — "Hire" just marks the candidate as hired. HR then manually goes to employee-mgmt to invite them.

My recommendation: **(a)** — auto-invite on hire. The hire action should be a one-step process: mark as hired + send invite. The candidate's pipeline status shows "Hired (invite pending)" until the candidate accepts. Confirm?

**Q31.2**: Should the candidate pipeline support multiple positions (e.g. a candidate applies for two different roles)?

Options:
- **(a)** One candidate = one position. If they apply for a different role, create a new candidate row.
- **(b)** One candidate can have multiple position applications, each tracked separately.

My recommendation: **(a)** — one candidate = one position. Simpler. If a candidate applies for a different role, HR creates a new candidate record. Confirm?

### 8. Implementation status
- [x] File exists
- [x] Decision: auto-invite on hire (Q31.1)
- [x] Decision: one candidate = one position (Q31.2)
- [ ] Replace hardcoded data with `useCachedQuery` for `candidates` + `positions` tables
- [ ] Implement stage filter tabs
- [ ] Implement position filter
- [ ] "Add Candidate" modal (name, email, phone, position, source, resume upload)
- [ ] Candidate detail modal (shows profile, resume, stage history, actions)
- [ ] "Advance" action (stage state machine: applied→screening→interviewed→offered→hired/rejected)
- [ ] "Reject" action
- [ ] "Hire" action (auto-invite via `teams.createMembership()`)
- [ ] Resume upload via `storage.createFile('candidate-resumes', ...)`
- [ ] Stage history tracking (`candidate_stage_history` table)
- [ ] Pipeline stats (count per stage — client-side or CF)
- [ ] Feature gate: hide if `!enabledFeatures.includes('recruitment')`
- [ ] Tested on iOS + Android

---


<a id="screen-32"></a>
## Screen 32 of 65: `app/(hr)/onboarding.tsx` — Active onboarding cases (HR execution view)

### 1. Identity
- **File**: `app/(hr)/onboarding.tsx` (exists — 117 lines, currently uses hardcoded `ONBOARDING_TASKS` mock data)
- **Route**: `/(hr)/onboarding`
- **Group**: `(hr)`
- **Layout**: `app/(hr)/_layout.tsx`
- **Purpose**: HR's execution view of onboarding. Shows active onboarding cases (new hires currently going through onboarding), their progress, and lets HR assign templates, track task completion, and view details. This is the "run" side of onboarding — the "design" side is Screen 24 (onboarding-builder).

### 2. Who is this for?
- **Roles that can access**: `hr` / `administrator` / `owner`
- **Tier gate**: all tiers
- **Feature gate**: `enabled_features.includes('onboarding')`
- **Department scope**: company-wide (HR manages all onboarding cases)

### 3. What data does it receive?

**Query params**:
- `?caseId=<id>` — open a specific onboarding case detail

**Reads from `useSession()`**:
- `activeTenantId`, `roles[]`

**Appwrite reads** (via `useCachedQuery`):

```typescript
// Active onboarding cases
const { data: onboardingCases } = useCachedQuery(
  'onboarding_cases',
  [
    Query.equal('company_id', session.activeTenantId),
    Query.equal('status', 'in_progress'),
    Query.orderDesc('created_at'),
  ],
  { ttlMs: 30 * 1000, limit: 50 }  // 30 sec TTL
);
// RLS: read = Role.team(companyId, ['hr', 'administrator', 'owner'])

// For each case: fetch the tasks
// (per-row RLS: read = Role.user(new_hire_userId) + Role.user(manager_userId) + Role.team(companyId, ['hr', 'administrator', 'owner']))
const { data: caseTasks } = useCachedQuery(
  'onboarding_tasks',
  [
    Query.equal('case_id', selectedCaseId),
    Query.orderAsc('sort_order'),
  ],
  { ttlMs: 30 * 1000, limit: 200, enabled: !!selectedCaseId }
);

// Available templates (for assigning to a new hire)
const { data: templates } = useCachedQuery(
  'onboarding_templates',
  [
    Query.equal('company_id', session.activeTenantId),
    Query.equal('is_active', true),
    Query.orderDesc('updated_at'),
  ],
  { ttlMs: 60 * 60 * 1000, limit: 100 }  // 1 hour TTL
);
```

**Appwrite writes** (client SDK):

```typescript
// Assign a template to a new hire (creates an onboarding case + task instances)
async function assignTemplate(userId: string, templateId: string) {
  // 1. Create the onboarding case
  const caseRow = await tablesDB.createRow({
    databaseId, tableId: 'onboarding_cases',
    rowId: ID.unique(),
    data: {
      company_id: session.activeTenantId,
      user_id: userId,
      template_id: templateId,
      start_date: new Date().toISOString(),
      current_day: 0,
      total_days: 30,  // default 30-day onboarding
      completed_tasks_count: 0,
      total_tasks_count: 0,  // will be set after creating tasks
      progress_percent: 0,
      status: 'in_progress',
      created_at: new Date().toISOString(),
    },
    permissions: [
      Permission.read(Role.user(userId)),
      Permission.read(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
      // Also grant read to the user's manager
      ...(managerUserId ? [Permission.read(Role.user(managerUserId))] : []),
      Permission.update(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
    ],
  });

  // 2. Fetch template tasks
  const templateTasks = await tablesDB.listRows({
    databaseId, tableId: 'onboarding_template_tasks',
    queries: [
      Query.equal('template_id', templateId),
      Query.orderAsc('sort_order'),
    ],
  });

  // 3. Create task instances for each template task
  for (const task of templateTasks.rows) {
    await tablesDB.createRow({
      databaseId, tableId: 'onboarding_tasks',
      rowId: ID.unique(),
      data: {
        case_id: caseRow.$id,
        company_id: session.activeTenantId,
        user_id: userId,
        template_task_id: task.$id,
        phase: task.phase,
        title: task.title,
        description: task.description,
        is_required: task.is_required,
        status: 'pending',
        assigned_to: userId,
        assigned_to_role: task.assigned_to_role || 'employee',
        due_date: computeDueDate(task.phase, new Date()),
        sort_order: task.sort_order,
        created_at: new Date().toISOString(),
      },
      permissions: [
        Permission.read(Role.user(userId)),
        Permission.read(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
        ...(managerUserId ? [Permission.read(Role.user(managerUserId))] : []),
        Permission.update(Role.user(userId)),  // self can mark complete
        Permission.update(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
      ],
    });
  }

  // 4. Update the case's total_tasks_count
  await tablesDB.updateRow({
    databaseId, tableId: 'onboarding_cases',
    rowId: caseRow.$id,
    data: { total_tasks_count: templateTasks.rows.length },
  });

  await invalidateCacheForTable('onboarding_cases');
  await invalidateCacheForTable('onboarding_tasks');
}

// Mark a task as complete
async function completeTask(taskId: string, caseId: string) {
  await tablesDB.updateRow({
    databaseId, tableId: 'onboarding_tasks',
    rowId: taskId,
    data: {
      status: 'completed',
      completed_at: new Date().toISOString(),
      completed_by: session.user.$id,
    },
  });

  // Recompute progress_percent on the case
  const tasks = await tablesDB.listRows({
    databaseId, tableId: 'onboarding_tasks',
    queries: [Query.equal('case_id', caseId)],
  });
  const completedCount = tasks.rows.filter(t => t.status === 'completed').length;
  const totalCount = tasks.rows.length;
  const progressPercent = Math.round((completedCount / totalCount) * 100);

  await tablesDB.updateRow({
    databaseId, tableId: 'onboarding_cases',
    rowId: caseId,
    data: {
      completed_tasks_count: completedCount,
      progress_percent: progressPercent,
      status: progressPercent === 100 ? 'completed' : 'in_progress',
      completed_at: progressPercent === 100 ? new Date().toISOString() : null,
    },
  });

  await invalidateCacheForTable('onboarding_tasks');
  await invalidateCacheForTable('onboarding_cases');
}
```

### 4. Buttons / actions

| # | Button | Component | Action | Triggers | Navigates to | Role-gated? |
|---|---|---|---|---|---|---|
| 1 | "Assign Template" (FAB or header) | button | `onPress` | opens assign modal: pick employee + pick template → `assignTemplate(userId, templateId)` | stays on screen | hr+ |
| 2 | Onboarding case card (tap) | `NewHireCard` | `onPress` | expands to show task list for this case | stays on screen | hr+ |
| 3 | Task row: "Complete" checkbox | `TaskRow` | `onPress` | `completeTask(taskId, caseId)` | stays on screen, updates progress bar | hr+ (or the assignee) |
| 4 | Task row: "Skip" | `TaskRow` | `onPress` | `tablesDB.updateRow('onboarding_tasks', ..., { status: 'skipped' })` + recompute progress | stays on screen | hr+ |
| 5 | "View Employee" (in case detail) | button | `onPress` | — | `/(tabs)/profile?userId=<newHireId>` (push) | hr+ |
| 6 | Progress overview (shows all cases at a glance) | `ProgressOverview` | n/a | — | stays on screen | hr+ |
| 7 | Back | `BackButton` | `onPress` | — | exits to previous screen (pop) | hr+ |

### 5. Routing
- **Where users arrive from**:
  - Dashboard (HR role quick actions don't include onboarding directly, but shortcut links do)
  - Employee-mgmt screen (when viewing a new hire, "Start Onboarding" button → `/(hr)/onboarding?userId=<id>`)
- **Where users go next**:
  - "View Employee" → `/(tabs)/profile?userId=<id>`
- **Back button behavior**: standard.

### 6. Duplicates / overlaps
- **Complementary to Screen 24** (onboarding-builder): Screen 24 designs templates, this screen executes them. Not a duplicate.

### 7. Open questions

**Q32.1**: Who can mark tasks as complete — only the assignee, or also HR?

Per Q24.6, "the manager can also mark tasks complete on behalf of the new hire (e.g. 'IT setup was done by me')." HR should also be able to mark tasks complete.

My recommendation: **assignee + manager + HR+ can mark complete**. The `completed_by` field tracks who actually did it. Confirm?

**Q32.2**: Should overdue tasks be auto-flagged?

Per Q24.6, "a task is auto-marked overdue if `due_date < now AND status = 'pending'`." This should be done by a scheduled CF (daily check) OR client-side on screen load.

My recommendation: **client-side on screen load** — when the HR screen loads, it checks each task's `due_date` vs `now` and updates the UI to show overdue tasks in red. The actual `status` field update (to 'overdue') can be done by a scheduled CF (daily at midnight). Confirm?

### 8. Implementation status
- [x] File exists (current — 117 lines, hardcoded)
- [x] Decision: assignee + manager + HR+ can complete tasks (Q32.1)
- [x] Decision: client-side overdue flagging + scheduled CF for status update (Q32.2)
- [ ] Replace hardcoded `ONBOARDING_TASKS` with `useCachedQuery` for `onboarding_cases` + `onboarding_tasks`
- [ ] "Assign Template" modal (pick employee + pick template by role category)
- [ ] Template task instantiation (create onboarding_tasks rows from template tasks)
- [ ] Task complete/skip functionality
- [ ] Progress bar recomputation on task completion
- [ ] Case auto-complete when progress = 100%
- [ ] Overdue task flagging (client-side)
- [ ] Per-row RLS includes manager userId (for manager visibility)
- [ ] Feature gate: hide if `!enabledFeatures.includes('onboarding')`
- [ ] Tested on iOS + Android

---


<a id="screen-33"></a>
## Screen 33 of 65: `app/(hr)/training.tsx` — Course catalog + assignments

### 1. Identity
- **File**: `app/(hr)/training.tsx` (exists)
- **Route**: `/(hr)/training`
- **Group**: `(hr)`
- **Layout**: `app/(hr)/_layout.tsx`
- **Purpose**: HR manages the company's training catalog — create courses, assign to employees, track completion. Employees access their assigned courses from the employee dashboard's `TrainingPreviewCard` and navigate here to see the full list.

### 2. Who is this for?
- **Roles that can access**: `hr` / `administrator` / `owner` (for CRUD on courses); `employee` / `manager` (for viewing + completing assigned courses — but they access via the employee dashboard, not directly via this HR screen)
- **Tier gate**: all tiers
- **Feature gate**: `enabled_features.includes('training')`
- **Department scope**: company-wide (courses are not department-scoped)

### 3. What data does it receive?

**Reads from `useSession()`**: `activeTenantId`, `roles[]`, `user.$id`

**Appwrite reads** (via `useCachedQuery`):

```typescript
// Course catalog
const { data: courses } = useCachedQuery(
  'courses',
  [Query.equal('company_id', session.activeTenantId), Query.orderDesc('created_at')],
  { ttlMs: 60 * 60 * 1000, limit: 100 }  // 1 hour TTL
);

// For HR: all course assignments
const { data: assignments } = useCachedQuery(
  'course_assignments',
  [Query.equal('company_id', session.activeTenantId), Query.orderDesc('created_at')],
  { ttlMs: 30 * 1000, limit: 100 }
);
// RLS: read = Role.team(companyId, ['hr', 'administrator', 'owner'])

// For employees: only their own assignments (accessed from employee dashboard, not here)
// (employee dashboard fetches with Query.equal('user_id', session.user.$id))
```

**Appwrite writes** (client SDK):

```typescript
// Create course
await tablesDB.createRow({
  databaseId, tableId: 'courses',
  rowId: ID.unique(),
  data: {
    company_id: session.activeTenantId,
    title: courseTitle,
    description: courseDescription,
    category: courseCategory,
    duration_hours: durationHours,
    thumbnail_file_id: thumbnailId,
    is_active: true,
    enrolled_count: 0,
    created_at: new Date().toISOString(),
  },
  permissions: [
    Permission.read(Role.team(session.activeTenantId)),  // all company members can see courses
    Permission.update(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
    Permission.delete(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
  ],
});

// Assign course to employee(s)
for (const userId of selectedUserIds) {
  await tablesDB.createRow({
    databaseId, tableId: 'course_assignments',
    rowId: ID.unique(),
    data: {
      company_id: session.activeTenantId,
      course_id: courseId,
      user_id: userId,
      assigned_by: session.user.$id,
      status: 'not_started',  // 'not_started' | 'in_progress' | 'completed'
      progress: 0,
      assigned_at: new Date().toISOString(),
    },
    permissions: [
      Permission.read(Role.user(userId)),  // self can see their assignment
      Permission.read(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
      Permission.update(Role.user(userId)),  // self can update progress
      Permission.update(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
    ],
  });
}
// Increment enrolled_count on the course
await db.incrementDocumentAttribute(DB_ID, 'courses', courseId, 'enrolled_count', selectedUserIds.length);
```

### 4. Buttons / actions

| # | Button | Component | Action | Triggers | Navigates to | Role-gated? |
|---|---|---|---|---|---|---|
| 1 | "Add Course" (FAB) | button | `onPress` | opens create-course modal → `tablesDB.createRow('courses', ...)` | stays on screen | hr+ |
| 2 | Course card (tap) | course card | `onPress` | opens course detail (description, assigned employees, completion stats) | stays on screen | hr+ |
| 3 | "Assign to Employees" (in course detail) | button | `onPress` | opens employee picker → creates `course_assignments` rows | stays on screen | hr+ |
| 4 | "Edit Course" | button | `onPress` | opens edit modal → `tablesDB.updateRow('courses', ...)` | stays on screen | hr+ |
| 5 | "Delete Course" | button | `onPress` | confirmation → `tablesDB.deleteRow('courses', ...)` | stays on screen | admin+ |
| 6 | Category filter | filter pills | `onPress` | sets category filter, re-fetches | stays on screen | hr+ |
| 7 | (Employee view) "Start Course" / "Continue" | button | `onPress` | updates `course_assignments.status = 'in_progress'` → opens course content | stays on screen | all (but accessed from employee dashboard, not here) |
| 8 | (Employee view) "Mark Complete" | button | `onPress` | `tablesDB.updateRow('course_assignments', ..., { status: 'completed', progress: 100 })` | stays on screen | all (self only) |

### 5. Routing
- **Where users arrive from**:
  - HR dashboard quick action "Training" (HR role per Q12.4) → `/(hr)/training`
  - Dashboard "Training" shortcut link
  - Dashboard `TrainingPreviewCard` (for employees — navigates here for the full list)
- **Where users go next**: none (stays on screen)
- **Back button behavior**: standard.

### 6. Duplicates / overlaps
None.

### 7. Open questions

**Q33.1**: How are courses delivered? Is it just a title + description + external link, or do we host course content (videos, PDFs, quizzes) in Appwrite Storage?

Options:
- **(a)** Link-based: each course has a `content_url` (external link to a video, PDF, or LMS). Employee taps "Start Course" → opens the external link in browser. Completion is self-reported.
- **(b)** Content-hosted: course content (videos, PDFs) is uploaded to Appwrite Storage. Employee views content in-app. Completion is tracked automatically.
- **(c)** Both: support both link-based and content-hosted courses.

My recommendation: **(a)** for now — link-based. We don't need to be an LMS (Learning Management System). The course is just metadata (title, description, category, duration, external link). Employees self-report completion. We can add content-hosting later. Confirm?

**Q33.2**: Should course completion be self-reported or verified by HR?

Options:
- **(a)** Self-reported: employee taps "Mark Complete" → status updates to 'completed'. HR sees the completion but doesn't verify.
- **(b)** HR-verified: employee marks complete → status = 'pending_verification' → HR verifies → status = 'completed' or 'rejected'.

My recommendation: **(a)** — self-reported for most courses. HR can spot-check if needed (the audit log captures who marked what). For compliance-critical courses (e.g. safety training), HR can set `requires_verification = true` on the course — those go through (b). Confirm?

### 8. Implementation status
- [x] File exists
- [x] Decision: link-based courses (Q33.1)
- [x] Decision: self-reported completion, optional HR verification for compliance courses (Q33.2)
- [ ] Replace hardcoded data with `useCachedQuery` for `courses` + `course_assignments`
- [ ] "Add Course" modal (title, description, category, duration, external link, thumbnail)
- [ ] "Assign to Employees" (employee multi-picker)
- [ ] Course detail view (assigned employees list, completion stats)
- [ ] Employee self-service: start / mark complete (accessed from dashboard, not this screen)
- [ ] Category filter
- [ ] Feature gate: hide if `!enabledFeatures.includes('training')`
- [ ] Cache invalidation after each write
- [ ] Tested on iOS + Android

---

<a id="screen-34"></a>
## Screen 34 of 65: `app/(hr)/performance.tsx` — Performance reviews

### 1. Identity
- **File**: `app/(hr)/performance.tsx` (exists)
- **Route**: `/(hr)/performance`
- **Group**: `(hr)`
- **Layout**: `app/(hr)/_layout.tsx`
- **Purpose**: HR manages performance review cycles, schedules reviews, assigns reviewers, tracks completion. Managers conduct reviews for their direct reports. Employees view their own reviews (from their dashboard/profile).

### 2. Who is this for?
- **Roles that can access**: `hr` / `administrator` / `owner` (manage cycles + view all); `manager` (conduct reviews for direct reports); `employee` (view own reviews — accessed from profile, not this screen)
- **Tier gate**: all tiers
- **Feature gate**: `enabled_features.includes('performance')`
- **Department scope**: company-wide (HR sees all; managers see direct reports only)

### 3. What data does it receive?

**Appwrite reads** (via `useCachedQuery`):

```typescript
// Performance cycles
const { data: cycles } = useCachedQuery(
  'performance_cycles',
  [Query.equal('company_id', session.activeTenantId), Query.orderDesc('created_at')],
  { ttlMs: 60 * 60 * 1000, limit: 50 }
);

// Reviews for the active cycle (HR+ sees all; managers see direct reports' only)
const queries = [
  Query.equal('company_id', session.activeTenantId),
  Query.equal('cycle_id', activeCycleId),
];
if (!session.isHR && !session.isAdministrator && !session.isOwner) {
  // Manager: only see reviews for their direct reports
  queries.push(Query.equal('reviewer_id', session.user.$id));
}
const { data: reviews } = useCachedQuery('reviews', queries, { ttlMs: 30 * 1000, limit: 100 });

// Goals for the active cycle
const { data: goals } = useCachedQuery(
  'goals',
  [Query.equal('company_id', session.activeTenantId), Query.equal('cycle_id', activeCycleId)],
  { ttlMs: 30 * 1000, limit: 200 }
);
```

**Appwrite writes** (client SDK):

```typescript
// Create review cycle
await tablesDB.createRow({
  databaseId, tableId: 'performance_cycles',
  rowId: ID.unique(),
  data: {
    company_id: session.activeTenantId,
    name: 'Q4 2026 Performance Review',
    start_date: startDate,
    end_date: endDate,
    status: 'active',
    avg_progress: 0,
    created_at: new Date().toISOString(),
  },
  permissions: [
    Permission.read(Role.team(session.activeTenantId)),
    Permission.update(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
    Permission.delete(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
  ],
});

// Assign review (HR assigns a manager to review an employee)
await tablesDB.createRow({
  databaseId, tableId: 'reviews',
  rowId: ID.unique(),
  data: {
    company_id: session.activeTenantId,
    cycle_id: cycleId,
    user_id: revieweeId,  // who is being reviewed
    reviewer_id: reviewerId,  // who is conducting the review (usually the manager)
    type: 'self' | 'peer' | 'manager' | '360',
    rating: null,  // filled in by reviewer
    feedback: '',  // filled in by reviewer
    status: 'pending',  // 'pending' | 'in_progress' | 'completed'
    last_review_date: null,
    next_review_date: null,
    created_at: new Date().toISOString(),
  },
  permissions: [
    Permission.read(Role.user(revieweeId)),
    Permission.read(Role.user(reviewerId)),
    Permission.read(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
    Permission.update(Role.user(reviewerId)),  // reviewer fills in the rating
    Permission.update(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
  ],
});

// Reviewer submits review (rating + feedback)
await tablesDB.updateRow({
  databaseId, tableId: 'reviews',
  rowId: reviewId,
  data: { rating: rating, feedback: feedbackText, status: 'completed', last_review_date: new Date().toISOString() },
});
await invalidateCacheForTable('reviews');
```

### 4. Buttons / actions

| # | Button | Component | Action | Triggers | Navigates to | Role-gated? |
|---|---|---|---|---|---|---|
| 1 | "Create Cycle" | button | `onPress` | opens create-cycle modal | stays on screen | hr+ |
| 2 | Cycle selector | dropdown | `onPress` | sets `activeCycleId` | stays on screen | hr+ |
| 3 | "Assign Review" | button | `onPress` | opens assign modal (pick employee + reviewer + type) → `tablesDB.createRow('reviews', ...)` | stays on screen | hr+ |
| 4 | Review card (tap) | review card | `onPress` | opens review detail (rating, feedback, status) | stays on screen | hr+ (all) / manager (own reports only) |
| 5 | "Submit Review" (in detail, reviewer only) | button | `onPress` | `tablesDB.updateRow('reviews', ..., { rating, feedback, status: 'completed' })` | stays on screen | reviewer only |
| 6 | "View Goals" | button | `onPress` | — | `/(advanced)/goals-okr?cycleId=<id>` (push) | hr+ |
| 7 | Stats (manager toggle) | `ManagerToggle` | `onPress` | toggles between "my reviews as reviewer" vs "all reviews" (HR+ only) | stays on screen | manager (toggle visible) / hr+ (all) |

### 5. Routing
- **Where users arrive from**:
  - Dashboard "My Performance" shortcut → `/(hr)/performance`
  - Profile screen → "View Performance" (if HR+ viewing a colleague)
- **Where users go next**:
  - "View Goals" → `/(advanced)/goals-okr`
- **Back button behavior**: standard.

### 6. Duplicates / overlaps
- **Partial overlap with `/(advanced)/goals-okr.tsx` (Screen 48)**: goals/OKRs are the ongoing tracking; performance reviews are the formal cycle-based assessment. They're complementary, not duplicates.

### 7. Open questions

**Q34.1**: Should 360-degree reviews be supported (peer reviews + upward reviews + self-assessment)?

This adds complexity — each review cycle could have multiple review types for the same employee.

Options:
- **(a)** No — only manager-to-report reviews for now. One reviewer per employee per cycle.
- **(b)** Yes — support multiple review types: self, peer, manager, 360. Each is a separate `reviews` row with a different `type`.

My recommendation: **(b)** — support multiple types. The `reviews` table already has a `type` field. HR assigns multiple reviews per employee per cycle. The UI shows all reviews for an employee in the cycle. This is a real product — 360 reviews are standard in modern HR. Confirm?

**Q34.2**: Should employees be able to see their own review results?

Options:
- **(a)** Yes — employees can see their completed reviews (rating + feedback) via their profile screen.
- **(b)** No — only HR and the reviewer see the results. Employees just see "Review completed" status.

My recommendation: **(a)** — employees should see their own feedback. Transparency builds trust. The per-row RLS grants `Role.user(revieweeId)` read access. Confirm?

### 8. Implementation status
- [x] File exists
- [x] Decision: support 360-degree reviews (Q34.1)
- [x] Decision: employees see their own review results (Q34.2)
- [ ] Replace hardcoded data with `useCachedQuery` for `performance_cycles` + `reviews` + `goals`
- [ ] "Create Cycle" modal
- [ ] "Assign Review" modal (employee + reviewer + type)
- [ ] Review detail view (rating, feedback, status)
- [ ] "Submit Review" (reviewer fills in rating + feedback)
- [ ] Manager toggle (my reviews as reviewer vs all reviews)
- [ ] Cycle stats (completion %, average rating)
- [ ] "View Goals" → `/(advanced)/goals-okr`
- [ ] Feature gate: hide if `!enabledFeatures.includes('performance')`
- [ ] Per-row RLS: reviewee + reviewer + HR+ can read
- [ ] Tested on iOS + Android

---

<a id="screen-35"></a>
## Screen 35 of 65: `app/(hr)/reports.tsx` — HR reports + exports

### 1. Identity
- **File**: `app/(hr)/reports.tsx` (exists)
- **Route**: `/(hr)/reports`
- **Group**: `(hr)`
- **Layout**: `app/(hr)/_layout.tsx`
- **Purpose**: HR generates reports — headcount, attendance trends, leave usage, payroll summaries, turnover. Reports are displayed as charts + tables and can be exported as CSV.

### 2. Who is this for?
- **Roles that can access**: `hr` / `administrator` / `owner`
- **Tier gate**: all tiers
- **Feature gate**: none (Reports is a core HR function)
- **Department scope**: company-wide

### 3. What data does it receive?

**Appwrite reads** (via `useCachedQuery`):

```typescript
// Headcount report — active employees by department
const { data: employees } = useCachedQuery(
  'users',
  [Query.equal('company_id', session.activeTenantId), Query.equal('employment_status', 'active')],
  { ttlMs: 5 * 60 * 1000, limit: 500 }
);
// Client-side: group by department_id, count per dept

// Attendance trend — last 30 days
const { data: attendance } = useCachedQuery(
  'attendance_records',
  [
    Query.equal('company_id', session.activeTenantId),
    Query.greaterThanEqual('date', thirtyDaysAgo),
    Query.orderAsc('date'),
  ],
  { ttlMs: 5 * 60 * 1000, limit: 5000 }
);
// Client-side: compute attendance % per day

// Leave usage — current year
const { data: leaveRequests } = useCachedQuery(
  'leave_requests',
  [
    Query.equal('company_id', session.activeTenantId),
    Query.equal('status', 'approved'),
    Query.greaterThanEqual('start_date', yearStart),
  ],
  { ttlMs: 5 * 60 * 1000, limit: 1000 }
);

// Payroll summary — last 12 runs
const { data: payrollRuns } = useCachedQuery(
  'payroll_runs',
  [Query.equal('company_id', session.activeTenantId), Query.orderDesc('pay_date'), Query.limit(12)],
  { ttlMs: 5 * 60 * 1000, limit: 12 }
);
```

**Appwrite writes**: none — this is a read-only reporting screen.

### 4. Buttons / actions

| # | Button | Component | Action | Triggers | Navigates to | Role-gated? |
|---|---|---|---|---|---|---|
| 1 | Report type selector | tab/list | `onPress` | sets active report type (headcount / attendance / leave / payroll / turnover) | stays on screen | hr+ |
| 2 | Date range picker | date picker | `onPress` | sets date range, re-fetches data | stays on screen | hr+ |
| 3 | Department filter | filter pills | `onPress` | sets department filter | stays on screen | hr+ |
| 4 | "Export CSV" | button | `onPress` | generates CSV from current report data → share sheet | stays on screen | hr+ |
| 5 | "Export PDF" | button | `onPress` | generates PDF client-side → share sheet | stays on screen | hr+ |
| 6 | Chart type toggle (bar / line / pie) | toggle | `onPress` | changes chart visualization | stays on screen | hr+ |

### 5. Routing
- **Where users arrive from**: Dashboard shortcut / admin dashboard quick action
- **Where users go next**: none (stays on screen)
- **Back button behavior**: standard.

### 6. Duplicates / overlaps
- **Partial overlap with `/(admin-tabs)/analytics.tsx` (Screen 28)**: Screen 28 is payscale-specific analytics. This screen is broader HR reporting (headcount, attendance, leave, turnover). Different scope.

### 7. Open questions

**Q35.1**: Should reports support multi-currency aggregation?

Per Q23.4 (multi-currency), employees can be on different currencies. Payroll reports should show per-currency breakdown (like Screen 28 Q28.2).

My recommendation: **yes** — payroll report shows per-currency breakdown. Other reports (headcount, attendance, leave) are currency-agnostic. Confirm?

**Q35.2**: Should we support scheduled reports (e.g. "email me a headcount report every Monday")?

Options:
- **(a)** No — reports are on-demand only. HR generates them when needed.
- **(b)** Yes — scheduled reports via a CF that runs on a cron + sends the report via email (Appwrite Messaging).

My recommendation: **(a)** for now — on-demand only. Scheduled reports add complexity (CF + email template + user preferences). We can add later. Confirm?

### 8. Implementation status
- [x] File exists
- [x] Decision: payroll report shows per-currency breakdown (Q35.1)
- [x] Decision: on-demand reports only, no scheduled reports (Q35.2)
- [ ] Replace hardcoded data with `useCachedQuery` for all report data sources
- [ ] Report types: headcount, attendance trend, leave usage, payroll summary, turnover
- [ ] Date range picker
- [ ] Department filter
- [ ] Charts (bar / line / pie) using the existing `components/common/charts/`
- [ ] "Export CSV" (client-side generation)
- [ ] "Export PDF" (client-side, using `jspdf` or similar)
- [ ] Per-currency breakdown on payroll report
- [ ] Tested on iOS + Android

---

<a id="screen-36"></a>
## Screen 36 of 65: `app/(hr)/assets.tsx` — Company asset register

### 1. Identity
- **File**: `app/(hr)/assets.tsx` (exists)
- **Route**: `/(hr)/assets`
- **Group**: `(hr)`
- **Layout`: `app/(hr)/_layout.tsx`
- **Purpose**: HR manages the company's physical asset register — laptops, monitors, phones, equipment. Track who has what, when it was assigned, when it was returned, purchase value + depreciation.

### 2. Who is this for?
- **Roles that can access**: `hr` / `administrator` / `owner`
- **Tier gate**: all tiers
- **Feature gate**: `enabled_features.includes('assets')`
- **Department scope**: company-wide

### 3. What data does it receive?

**Appwrite reads** (via `useCachedQuery`):

```typescript
// All assets
const { data: assets } = useCachedQuery(
  'assets',
  [Query.equal('company_id', session.activeTenantId), Query.orderDesc('created_at')],
  { ttlMs: 5 * 60 * 1000, limit: 500 }
);
// RLS: read = Role.team(companyId, ['hr', 'administrator', 'owner'])

// Filter by status: available / assigned / returned / damaged / retired
```

**Appwrite writes** (client SDK):

```typescript
// Register new asset
await tablesDB.createRow({
  databaseId, tableId: 'assets',
  rowId: ID.unique(),
  data: {
    company_id: session.activeTenantId,
    name: assetName,
    category: assetCategory,  // 'laptop' | 'monitor' | 'phone' | 'software' | 'furniture' | 'other'
    serial_number: serialNumber,
    purchase_date: purchaseDate,
    purchase_value: purchaseValue,  // in cents
    status: 'available',
    assignee_user_id: null,
    assigned_at: null,
    notes: '',
    created_at: new Date().toISOString(),
  },
  permissions: [
    Permission.read(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
    Permission.update(Role.team(session.activeTenantId, ['hr', 'administrator', 'owner'])),
    Permission.delete(Role.team(session.activeTenantId, ['administrator', 'owner'])),
  ],
});

// Assign asset to employee
await tablesDB.updateRow({
  databaseId, tableId: 'assets',
  rowId: assetId,
  data: {
    status: 'assigned',
    assignee_user_id: userId,
    assigned_at: new Date().toISOString(),
  },
});

// Return asset
await tablesDB.updateRow({
  databaseId, tableId: 'assets',
  rowId: assetId,
  data: {
    status: 'available',
    assignee_user_id: null,
    assigned_at: null,
  },
});
```

### 4. Buttons / actions

| # | Button | Component | Action | Triggers | Navigates to | Role-gated? |
|---|---|---|---|---|---|---|
| 1 | "Add Asset" (FAB) | button | `onPress` | opens add-asset modal → `tablesDB.createRow('assets', ...)` | stays on screen | hr+ |
| 2 | Asset card (tap) | `AssetCard` | `onPress` | opens asset detail (serial, purchase info, assignment history) | stays on screen | hr+ |
| 3 | "Assign" (in detail) | button | `onPress` | opens employee picker → `tablesDB.updateRow('assets', ..., { status: 'assigned', assignee_user_id })` | stays on screen | hr+ |
| 4 | "Return" (in detail) | button | `onPress` | `tablesDB.updateRow('assets', ..., { status: 'available', assignee_user_id: null })` | stays on screen | hr+ |
| 5 | "Mark Damaged" / "Retire" | button | `onPress` | `tablesDB.updateRow('assets', ..., { status: 'damaged' | 'retired' })` | stays on screen | admin+ |
| 6 | Category filter | filter pills | `onPress` | sets category filter | stays on screen | hr+ |
| 7 | Status filter | filter pills | `onPress` | sets status filter (available / assigned / damaged / retired) | stays on screen | hr+ |
| 8 | Stats (total assets, assigned, available) | `AssetStats` | n/a | — | stays on screen | hr+ |

### 5. Routing
- **Where users arrive from**: Dashboard "Request Asset" quick action (employees) → `/(hr)/assets`
- **Where users go next**: none
- **Back button behavior**: standard.

### 6. Duplicates / overlaps
- **Partial overlap with offboarding (Screen 47)**: when an employee is offboarded, their assigned assets need to be returned. The offboarding flow checks `assets` table for the offboarded employee's assignments and marks them as "pending return."

### 7. Open questions

**Q36.1**: Should employees be able to see their own assigned assets (via their profile screen)?

Options:
- **(a)** Yes — employees see a "My Assets" card on their profile showing what's assigned to them.
- **(b)** No — only HR sees assets. Employees don't need to see this.

My recommendation: **(a)** — employees should know what company assets they hold. Add a "My Assets" section to the profile screen (Screen 16). RLS on `assets` grants read to `Role.user(assignee_user_id)`. Confirm?

### 8. Implementation status
- [x] File exists
- [x] Decision: employees see their assigned assets on profile (Q36.1)
- [ ] Replace hardcoded data with `useCachedQuery` for `assets` table
- [ ] "Add Asset" modal (name, category, serial, purchase date, purchase value)
- [ ] Asset detail (serial, purchase info, assignment history)
- [ ] "Assign" / "Return" / "Mark Damaged" / "Retire" actions
- [ ] Category + status filters
- [ ] Asset stats (total, assigned, available, damaged)
- [ ] Per-row RLS: assignee can read their own assigned asset
- [ ] Feature gate: hide if `!enabledFeatures.includes('assets')`
- [ ] Profile screen: "My Assets" section (per Q36.1)
- [ ] Tested on iOS + Android

---


<a id="screen-37"></a>
## Screen 37 of 65: `app/(advanced)/_layout.tsx` — Advanced features layout

### 1. Identity
- **File**: `app/(advanced)/_layout.tsx` (exists — 11 lines, bare `Stack` with `headerShown: false`)
- **Route**: not a route — layout wrapping all `(advanced)` group screens
- **Purpose**: Container for the 11 advanced feature screens. No tab bar — pushed views accessed from the dashboard's shortcut links. Each screen is independently feature-gated.

### 2. Who is this for?
- **Roles that can access**: all (the group is NOT protected — individual screens adapt by role at the component level)
- **Tier gate**: none at group level; individual screens may check tier (e.g. advanced-analytics might be Pro+)
- **Feature gate**: each screen checks `enabledFeatures.includes('<feature_key>')` and shows an empty state if the feature is disabled
- **Department scope**: varies per screen

### 7. Open questions (RESOLVED)

**Q37.1 (resolved)**: The `(advanced)` group is NOT protected. All roles can navigate here. Individual screens check role + feature flags at the component level. If a feature is disabled, the screen shows a "This feature is not enabled. Contact your company owner." empty state (not a redirect — the user can still see the screen exists, just can't use it).

### 8. Implementation status
- [x] File exists (basic — 11 lines)
- [x] Decision: not protected — component-level gating per screen (Q37.1)

---

<a id="screen-38"></a>
## Screen 38 of 65: `app/(advanced)/org-chart.tsx` — Company org chart

### 1. Identity
- **File**: `app/(advanced)/org-chart.tsx` (exists)
- **Route**: `/(advanced)/org-chart`
- **Group**: `(advanced)`
- **Layout**: `app/(advanced)/_layout.tsx`
- **Purpose**: Visual org chart showing the company hierarchy — who reports to whom. Two views: tree view (visual hierarchy) and department list view (grouped by department).

### 2. Who is this for?
- **Roles**: all (employees see the org chart; HR+ can edit reporting lines)
- **Feature gate**: `enabled_features.includes('org_chart')`
- **Department scope**: company-wide (all company members visible)

### 3. Data
**Reads**: `useCachedQuery` on `users` table (all active employees) + `departments` table. Client-side builds the tree from `reports_to` field.
**Writes**: HR+ can drag-and-drop to change `reports_to` → `tablesDB.updateRow('users', ..., { reports_to: newManagerId })`.

### 4. Buttons
| # | Button | Action | Role-gated? |
|---|---|---|---|
| 1 | View toggle: Tree / Department list | switches view mode | all |
| 2 | Tap a node/card | opens employee profile modal | all |
| 3 | "Edit reporting line" (HR+ only) | drag node to new parent → updates `reports_to` | hr+ |
| 4 | Department filter | filter chart by department | all |
| 5 | Search | filter by name | all |
| 6 | Zoom in/out | adjusts chart scale | all |

### 7. Open questions

**Q38.1**: Should employees be able to see the FULL org chart (including other departments' management), or only their own reporting chain + department?

Options:
- **(a)** Full org chart — everyone sees the entire company structure. Transparency.
- **(b)** Limited — employees see their own reporting chain (up to CEO) + their department. They can't see other departments' internal structure.

My recommendation: **(a)** — full org chart. Most companies share their org chart with all employees. It helps people know who to contact. Confirm?

### 8. Implementation status
- [x] File exists
- [x] Decision: full org chart visible to all (Q38.1)
- [ ] Replace hardcoded data with `useCachedQuery` for `users` + `departments`
- [ ] Tree view (recursive rendering from `reports_to` field)
- [ ] Department list view
- [ ] Drag-and-drop reporting line edit (HR+ only)
- [ ] Search + department filter
- [ ] Zoom controls
- [ ] Feature gate
- [ ] Tested

---

<a id="screen-39"></a>
## Screen 39 of 65: `app/(advanced)/skills-marketplace.tsx` — Skills / mentors / gigs / learning

### 1. Identity
- **File**: `app/(advanced)/skills-marketplace.tsx` (exists)
- **Route**: `/(advanced)/skills-marketplace`
- **Group**: `(advanced)`
- **Purpose**: A marketplace for employee skills — browse colleagues' skills, find mentors, apply for internal gigs (short-term cross-team projects), and access learning resources.

### 2. Who is this for?
- **Roles**: all
- **Feature gate**: `enabled_features.includes('skills_marketplace')`

### 3. Data
**Reads**: `useCachedQuery` on `users` table (for skills data — currently stored as a JSON field or in a separate `user_skills` table). Need to decide: are skills a column on `users` (JSON array) or a separate table?

### 4. Buttons
| # | Button | Action | Role-gated? |
|---|---|---|---|
| 1 | Tab: Skills / Mentors / Gigs / Learning | switches tab | all |
| 2 | Skills tab: skill filter chips | filters by skill category | all |
| 3 | Skills tab: tap a colleague's skill card | opens their profile | all |
| 4 | Mentors tab: "Request Mentorship" | creates a notification to the mentor | all |
| 5 | Gigs tab: "Apply" | creates a gig application (notification to gig owner) | all |
| 6 | Learning tab: "Start Course" | navigates to training screen | all |

### 7. Open questions

**Q39.1**: Where are skills stored? A JSON array column on `users` (e.g. `skills: '[{"name":"React","level":85,"endorsedBy":12}]'`) or a separate `user_skills` table?

Options:
- **(a)** JSON on `users` — simple, but hard to query/filter/sort by skill.
- **(b)** Separate `user_skills` table — each row = one user + one skill + level + endorsements. Queryable, filterable.

My recommendation: **(b)** — separate table. We need to query "who has React skill > 70%?" which requires indexed columns, not JSON parsing. Confirm?

**Q39.2**: Should the skills marketplace support "endorsements" (colleagues endorsing each other's skills)?

My recommendation: **yes** — endorsements are a core feature of skills marketplaces (LinkedIn-style). Each endorsement is a row in `skill_endorsements` table (endorser_user_id + endorsed_user_id + skill_name). The skill card shows endorsement count. Confirm?

### 8. Implementation status
- [x] File exists
- [x] Decision: separate `user_skills` table (Q39.1)
- [x] Decision: support endorsements via `skill_endorsements` table (Q39.2)
- [ ] Schema: create `user_skills` + `skill_endorsements` tables (add to migration doc)
- [ ] Replace hardcoded data with `useCachedQuery`
- [ ] 4 tabs: Skills / Mentors / Gigs / Learning
- [ ] Mentorship request flow
- [ ] Gig application flow
- [ ] Learning tab links to training courses
- [ ] Feature gate
- [ ] Tested

---

<a id="screen-40"></a>
## Screen 40 of 65: `app/(advanced)/benefits.tsx` — Benefits enrollment

### 1. Identity
- **File**: `app/(advanced)/benefits.tsx` (exists)
- **Route**: `/(advanced)/benefits`
- **Group**: `(advanced)`
- **Purpose**: Employees view and enroll in company benefits (health insurance, retirement plans, wellness stipends, etc.). HR manages the benefit plans.

### 2. Who is this for?
- **Roles**: all (employees enroll; HR manages plans)
- **Feature gate**: `enabled_features.includes('benefits')`

### 3. Data
**Reads**: `useCachedQuery` on `benefit_enrollments` table (own enrollments) + a `benefit_plans` table (catalog of available plans — may need creation).
**Writes**: employee enrolls → `tablesDB.createRow('benefit_enrollments', ...)`. HR creates plans → `tablesDB.createRow('benefit_plans', ...)`.

### 4. Buttons
| # | Button | Action | Role-gated? |
|---|---|---|---|
| 1 | "Enroll" (on a benefit plan) | creates enrollment row | all (self) |
| 2 | "Cancel Enrollment" | updates enrollment status to 'cancelled' | all (self) |
| 3 | "Add Beneficiary" | opens modal → creates `beneficiaries` row | all (self) |
| 4 | "Add Plan" (HR+ only) | opens modal → creates `benefit_plans` row | hr+ |
| 5 | "Edit Plan" / "Delete Plan" | CRUD on `benefit_plans` | hr+ / admin+ for delete |
| 6 | Tab: My Benefits / Available Plans / Dependents | switches view | all |

### 7. Open questions

**Q40.1**: Do we need a `benefit_plans` table (catalog of available plans), or are benefits just free-text on the enrollment?

Options:
- **(a)** Separate `benefit_plans` table — HR creates structured plans (name, provider, type, monthly_cost, description). Employees browse + enroll. This is the proper way.
- **(b)** No plans table — benefits are just free-text. Employees self-report what they're enrolled in. Too unstructured.

My recommendation: **(a)** — separate `benefit_plans` table. This is a real product. Confirm?

### 8. Implementation status
- [x] File exists
- [x] Decision: separate `benefit_plans` table (Q40.1)
- [ ] Schema: create `benefit_plans` table (add to migration doc)
- [ ] Replace hardcoded data with `useCachedQuery`
- [ ] 3 tabs: My Benefits / Available Plans / Dependents
- [ ] Enrollment flow
- [ ] Beneficiary management
- [ ] HR plan CRUD
- [ ] Feature gate
- [ ] Tested

---

<a id="screen-41"></a>
## Screen 41 of 65: `app/(advanced)/shifts.tsx` — Shift scheduling

### 1. Identity
- **File**: `app/(advanced)/shifts.tsx` (exists)
- **Route**: `/(advanced)/shifts`
- **Group**: `(advanced)`
- **Purpose**: Shift scheduling for companies with shift-based work (retail, manufacturing, healthcare). HR creates shift templates + assigns employees to shifts. Employees view their upcoming shifts.

### 2. Who is this for?
- **Roles**: all (employees view their shifts; HR+ creates + assigns)
- **Feature gate**: `enabled_features.includes('shifts')`

### 3. Data
**Reads**: `useCachedQuery` on `shifts` table.
**Writes**: HR creates shifts → `tablesDB.createRow('shifts', ...)`. Employee views their own shifts (filtered by `user_id = self`).

### 4. Buttons
| # | Button | Action | Role-gated? |
|---|---|---|---|
| 1 | Week navigator (< / >) | changes week view | all |
| 2 | "Add Shift" (HR+ FAB) | opens modal → creates shift row | hr+ |
| 3 | Shift card (tap) | opens shift detail | all |
| 4 | "Assign Employee" (HR+) | opens employee picker | hr+ |
| 5 | "Swap Shift" (employee) | creates swap request (notification to manager) | all (self) |
| 6 | Shift filter: My shifts / All shifts / Department | filter pills | all (my) / hr+ (all) |
| 7 | Shift type legend | shows color legend (morning/afternoon/night/off) | all |

### 7. Open questions

**Q41.1**: Should shift swaps require manager approval?

Options:
- **(a)** Yes — employee requests swap → manager approves → shift `user_id` updated. Audit trail.
- **(b)** No — employees swap directly. Trust-based.

My recommendation: **(a)** — manager approval for swaps. This is a real product — shift coverage is critical for operations. Confirm?

### 8. Implementation status
- [x] File exists
- [x] Decision: shift swaps require manager approval (Q41.1)
- [ ] Replace hardcoded data with `useCachedQuery` for `shifts` table
- [ ] Week view calendar with shift cards
- [ ] "Add Shift" modal (date, start/end time, type, department, location)
- [ ] "Assign Employee" picker
- [ ] "Swap Shift" flow (request → manager approval → update)
- [ ] Filter pills (my / all / department)
- [ ] Shift type legend
- [ ] Feature gate
- [ ] Tested

---

<a id="screen-42"></a>
## Screen 42 of 65: `app/(advanced)/expenses.tsx` — Expense claims + approvals

### 1. Identity
- **File**: `app/(advanced)/expenses.tsx` (exists)
- **Route**: `/(advanced)/expenses`
- **Group`: `(advanced)`
- **Purpose**: Employees submit expense claims (with receipt uploads). Managers/HR approve or reject. Tracks claim status, amount, category.

### 2. Who is this for?
- **Roles**: all (employees submit own; managers approve direct reports'; HR+ approve all)
- **Feature gate**: `enabled_features.includes('expenses')`

### 3. Data
**Reads**: `useCachedQuery` on `expense_claims` table (own for employees; direct reports' for managers; all for HR+).
**Writes**: employee creates claim → `tablesDB.createRow('expense_claims', ...)`. Manager/HR approves → `tablesDB.updateRow(..., { status: 'approved' })`. Receipt upload → `storage.createFile('expense-receipts', ...)`.

### 4. Buttons
| # | Button | Action | Role-gated? |
|---|---|---|---|
| 1 | "New Expense" (FAB) | opens claim modal (amount, category, date, merchant, description, receipt upload) | all |
| 2 | Tab: My Claims / Pending Approval / All | switches view | all (my) / manager+ (pending) / hr+ (all) |
| 3 | Expense card (tap) | opens detail (receipt image, status timeline) | all |
| 4 | "Approve" (in detail) | `tablesDB.updateRow(..., { status: 'approved' })` + notification to claimant | manager (direct reports) / hr+ (all) |
| 5 | "Reject" (in detail) | opens rejection reason modal → `tablesDB.updateRow(..., { status: 'rejected' })` + notification | manager / hr+ |
| 6 | "Upload Receipt" | `storage.createFile('expense-receipts', ...)` | all (self) |
| 7 | Amount threshold indicator | shows if claim exceeds `company_approval_policies.expense_auto_approve_threshold_cents` | manager (warning) |

### 7. Open questions

**Q42.1**: Should the expense approval flow respect the `expense_auto_approve_threshold_cents` from the approval policy?

Per the approval policy (Screen 20), managers can auto-approve expenses up to a threshold. Above the threshold, it must escalate to HR.

Options:
- **(a)** Yes — if amount > threshold, the "Approve" button is disabled for managers and shows "Requires HR approval (amount exceeds $X threshold)". HR sees it in their pending queue.
- **(b)** No — managers can approve any amount. The threshold is just a UX hint.

My recommendation: **(a)** — enforce the threshold. Managers can't approve above it; must escalate. This is a real product — financial controls matter. Confirm?

### 8. Implementation status
- [x] File exists
- [x] Decision: enforce expense threshold — managers can't approve above it (Q42.1)
- [ ] Replace hardcoded data with `useCachedQuery` for `expense_claims` table
- [ ] "New Expense" modal (amount in cents, currency, category, date, merchant, description, receipt upload)
- [ ] Multi-currency support (claim currency may differ from company default)
- [ ] Tab: My Claims / Pending Approval / All
- [ ] "Approve" / "Reject" with threshold enforcement
- [ ] Receipt upload via `storage.createFile('expense-receipts', ...)`
- [ ] Per-row RLS: self + manager (direct reports) + HR+
- [ ] Notification on approve/reject
- [ ] Feature gate
- [ ] Tested

---

<a id="screen-43"></a>
## Screen 43 of 65: `app/(advanced)/helpdesk.tsx` — Support tickets

### 1. Identity
- **File**: `app/(advanced)/helpdesk.tsx` (exists)
- **Route**: `/(advanced)/helpdesk`
- **Group`: `(advanced)`
- **Purpose**: Internal IT/HR support ticket system. Employees raise tickets (IT issues, HR questions, facility requests). HR/IT assigns and resolves them.

### 2. Who is this for?
- **Roles**: all (employees create own tickets; HR/IT/admin resolve)
- **Feature gate**: `enabled_features.includes('helpdesk')`

### 3. Data
**Reads**: `useCachedQuery` on `tickets` table (own for employees; all assigned to them for HR/IT; all for admin+).
**Writes**: employee creates ticket → `tablesDB.createRow('tickets', ...)`. HR/IT resolves → `tablesDB.updateRow(..., { status: 'resolved', resolution_notes })`.

### 4. Buttons
| # | Button | Action | Role-gated? |
|---|---|---|---|
| 1 | "New Ticket" (FAB) | opens modal (subject, description, category, priority) | all |
| 2 | Tab: My Tickets / Assigned / All | switches view | all (my) / hr+ (assigned) / admin+ (all) |
| 3 | Ticket card (tap) | opens detail (description, status timeline, resolution) | all |
| 4 | "Assign" (HR+) | opens user picker → `tablesDB.updateRow(..., { assigned_to: userId })` | hr+ |
| 5 | "Resolve" (assignee) | `tablesDB.updateRow(..., { status: 'resolved', resolution_notes, resolved_at })` + notification to creator | assignee / hr+ |
| 6 | "Reopen" (creator) | `tablesDB.updateRow(..., { status: 'open' })` | all (self, if ticket was resolved) |
| 7 | Priority + category filter | filter pills | all |
| 8 | Search | filter by subject | all |

### 7. Open questions

**Q43.1**: Should tickets support file attachments (e.g. screenshots of the issue)?

Options:
- **(a)** Yes — employee can attach screenshots/files to the ticket. Uploaded to a `ticket-attachments` Storage bucket.
- **(b)** No — text-only tickets. Employees describe the issue in words.

My recommendation: **(a)** — screenshots are essential for IT support. Upload to `ticket-attachments` bucket. Confirm?

### 8. Implementation status
- [x] File exists
- [x] Decision: support file attachments (Q43.1)
- [ ] Replace hardcoded data with `useCachedQuery` for `tickets` table
- [ ] "New Ticket" modal (subject, description, category, priority, file attachment)
- [ ] Tab: My Tickets / Assigned / All
- [ ] "Assign" / "Resolve" / "Reopen" actions
- [ ] Attachment upload via `storage.createFile('ticket-attachments', ...)`
- [ ] Per-row RLS: self + assignee + HR+
- [ ] Notification on resolve/reopen
- [ ] Feature gate
- [ ] Tested

---

<a id="screen-44"></a>
## Screen 44 of 65: `app/(advanced)/advanced-analytics.tsx` — Engagement / diversity / heatmaps

### 1. Identity
- **File**: `app/(advanced)/advanced-analytics.tsx` (exists)
- **Route**: `/(advanced)/advanced-analytics`
- **Group`: `(advanced)`
- **Purpose**: Company-wide analytics dashboard — employee engagement scores, diversity metrics, attendance heatmaps, turnover trends, at-risk employees.

### 2. Who is this for?
- **Roles**: `hr` / `administrator` / `owner` (employees and managers do NOT have access — this is sensitive company data)
- **Feature gate**: `enabled_features.includes('advanced_analytics')`
- **Tier gate**: `pro` or higher (this is a premium feature)

### 3. Data
**Reads**: `useCachedQuery` on multiple tables: `users`, `attendance_records`, `mood_checkins`, `leave_requests`, `employment_history`, `reviews`, `recognitions`. Client-side aggregation.

### 4. Buttons
| # | Button | Action | Role-gated? |
|---|---|---|---|
| 1 | Time period selector (30d / 90d / 1y) | sets date range | hr+ |
| 2 | Section: Key Metrics | shows KPIs (engagement score, turnover rate, avg attendance) | hr+ |
| 3 | Section: At-Risk Employees | lists employees with declining mood/attendance/engagement | hr+ |
| 4 | Section: Trend Charts | attendance trend, mood trend, recognition trend over time | hr+ |
| 5 | Section: Diversity | gender/age/tenure breakdown by department | hr+ |
| 6 | Section: Heatmap | attendance heatmap (day of week × hour) | hr+ |
| 7 | "Export" | generates CSV/PDF | hr+ |

### 7. Open questions

**Q44.1**: Should the "At-Risk Employees" section use an algorithm to flag at-risk employees, or just show raw declining metrics?

Options:
- **(a)** Algorithm — compute a risk score from mood check-ins, attendance trends, leave usage, recognition received. Flag employees with score > threshold.
- **(b)** Raw metrics — show employees whose mood score dropped > 20% in the last 30 days, or whose attendance dropped below 80%. No composite score.

My recommendation: **(b)** — raw metrics for now. We can add a composite risk score later once we have enough data to calibrate. Showing raw declining metrics is transparent and actionable. Confirm?

### 8. Implementation status
- [x] File exists
- [x] Decision: raw declining metrics, no composite risk score (Q44.1)
- [ ] Replace hardcoded data with `useCachedQuery` for all data sources
- [ ] 6 sections: Key Metrics, At-Risk Employees, Trend Charts, Diversity, Heatmap, Engagement
- [ ] Time period selector
- [ ] Charts (line, bar, heatmap, donut) using `components/common/charts/`
- [ ] "Export" CSV/PDF
- [ ] Tier gate: Pro+ only
- [ ] Feature gate
- [ ] Role gate: HR+ only (add to layout or screen-level check)
- [ ] Tested

---

<a id="screen-45"></a>
## Screen 45 of 65: `app/(advanced)/surveys.tsx` — Pulse surveys + quick polls

### 1. Identity
- **File**: `app/(advanced)/surveys.tsx` (exists)
- **Route**: `/(advanced)/surveys`
- **Group`: `(advanced)`
- **Purpose**: HR creates pulse surveys and quick polls. Employees respond. Results are aggregated and shown to HR.

### 2. Who is this for?
- **Roles**: all (employees respond; HR creates + views results)
- **Feature gate**: `enabled_features.includes('surveys')`

### 3. Data
**Reads**: `useCachedQuery` on `surveys` table (all active surveys) + `survey_responses` table (own responses for employees; all for HR).
**Writes**: HR creates survey → `tablesDB.createRow('surveys', ...)`. Employee responds → `tablesDB.createRow('survey_responses', ...)`.

### 4. Buttons
| # | Button | Action | Role-gated? |
|---|---|---|---|
| 1 | Tab: Active Surveys / My Responses / Results (HR) | switches view | all (active+responses) / hr+ (results) |
| 2 | "Create Survey" (HR FAB) | opens modal (title, description, category, questions as JSON, start/end date) | hr+ |
| 3 | "Respond" (employee) | opens survey form → `tablesDB.createRow('survey_responses', ...)` | all (self, once per survey) |
| 4 | "View Results" (HR) | shows aggregated results (bar charts per question) | hr+ |
| 5 | "Quick Poll" (HR) | creates a simple 1-question poll (faster than full survey) | hr+ |
| 6 | "Close Survey" (HR) | `tablesDB.updateRow(..., { status: 'closed' })` | hr+ |

### 7. Open questions

**Q45.1**: Should survey responses be anonymous?

Options:
- **(a)** Yes — HR sees aggregated results only. Individual responses are not linked to user IDs. The `survey_responses` table has `user_id` but HR can't see it (RLS restricts).
- **(b)** No — HR can see who said what. Transparency both ways.
- **(c)** Configurable — HR chooses per survey: "anonymous" or "identified".

My recommendation: **(c)** — configurable per survey. HR sets `is_anonymous` flag when creating the survey. If anonymous, the `survey_responses` table doesn't store `user_id` (or stores it but RLS hides it from HR). Confirm?

### 8. Implementation status
- [x] File exists
- [x] Decision: anonymous/identified is configurable per survey (Q45.1)
- [ ] Schema: add `is_anonymous` column to `surveys` table (add to migration doc)
- [ ] Replace hardcoded data with `useCachedQuery` for `surveys` + `survey_responses`
- [ ] 3 tabs: Active / My Responses / Results (HR)
- [ ] "Create Survey" modal (questions as JSON — multiple choice, text, rating)
- [ ] "Quick Poll" (single question)
- [ ] Survey response form
- [ ] Results aggregation (bar charts per question)
- [ ] Anonymous mode (if `is_anonymous = true`, don't store user_id)
- [ ] Feature gate
- [ ] Tested

---

<a id="screen-46"></a>
## Screen 46 of 65: `app/(advanced)/travel.tsx` — Travel requests + booking

### 1. Identity
- **File**: `app/(advanced)/travel.tsx` (exists)
- **Route**: `/(advanced)/travel`
- **Group`: `(advanced)`
- **Purpose**: Employees submit travel requests (destination, purpose, dates, estimated cost). Managers/HR approve. Tracks bookings and actual costs.

### 2. Who is this for?
- **Roles`: all (employees submit own; managers approve direct reports'; HR+ approve all)
- **Feature gate**: `enabled_features.includes('travel')`

### 3. Data
**Reads**: `useCachedQuery` on `travel_trips` table.
**Writes**: employee creates trip → `tablesDB.createRow('travel_trips', ...)`. Manager approves → `tablesDB.updateRow(..., { status: 'approved' })`.

### 4. Buttons
| # | Button | Action | Role-gated? |
|---|---|---|---|
| 1 | "New Trip" (FAB) | opens modal (title, destination, purpose, dates, estimated cost, currency) | all |
| 2 | Tab: My Trips / Pending / All | switches view | all (my) / manager+ (pending) / hr+ (all) |
| 3 | Trip card (tap) | opens detail (itinerary, bookings, actual cost vs estimated) | all |
| 4 | "Approve" (manager/HR) | `tablesDB.updateRow(..., { status: 'approved' })` + notification | manager (direct reports) / hr+ |
| 5 | "Reject" | opens rejection reason → `tablesDB.updateRow(..., { status: 'rejected' })` | manager / hr+ |
| 6 | "Add Booking" (after approval) | opens modal (flight/hotel/car, cost, booking reference) → updates `bookings` JSON field | all (self) |
| 7 | "Submit Actual Cost" (after trip) | updates `actual_cost` → `tablesDB.updateRow(...)` | all (self) |

### 7. Open questions

**Q46.1**: Should travel requests support multi-currency (estimated cost in one currency, actual cost in another)?

Per Q23.4 (multi-currency), yes — the `travel_trips` table already has a `currency` field. The estimated cost and actual cost are in the trip's currency.

My recommendation: **yes** — travel trips have their own currency field. If an employee travels internationally, the trip currency is the destination's currency. Confirm?

### 8. Implementation status
- [x] File exists
- [x] Decision: multi-currency support on travel trips (Q46.1)
- [ ] Replace hardcoded data with `useCachedQuery` for `travel_trips` table
- [ ] "New Trip" modal (destination, purpose, dates, estimated cost, currency picker)
- [ ] Tab: My Trips / Pending / All
- [ ] "Approve" / "Reject" with threshold (same pattern as expenses)
- [ ] "Add Booking" (flight/hotel/car with cost)
- [ ] "Submit Actual Cost" (compare vs estimated)
- [ ] Multi-currency: trip currency picker
- [ ] Per-row RLS: self + manager + HR+
- [ ] Feature gate
- [ ] Tested

---

<a id="screen-47"></a>
## Screen 47 of 65: `app/(advanced)/offboarding.tsx` — Offboarding pipeline + finalize

### 1. Identity
- **File**: `app/(advanced)/offboarding.tsx` (exists)
- **Route**: `/(advanced)/offboarding`
- **Group`: `(advanced)`
- **Purpose**: Administrative offboarding pipeline — track asset returns, exit interviews, final pay, knowledge transfer. NOTE: per Q27.2, the actual access revocation (team removal) happens immediately via `teams.deleteMembership()` on Screen 27. This screen handles the ADMINISTRATIVE side only.

### 2. Who is this for?
- **Roles**: `hr` / `administrator` / `owner`
- **Feature gate**: `enabled_features.includes('offboarding')`

### 3. Data
**Reads**: `useCachedQuery` on `offboarding_cases` + `offboarding_assets` tables.
**Writes**: HR initiates offboarding case → `tablesDB.createRow('offboarding_cases', ...)`. Asset return tracking → `tablesDB.updateRow('offboarding_assets', ..., { is_returned: true })`.

### 4. Buttons
| # | Button | Action | Role-gated? |
|---|---|---|---|
| 1 | "Initiate Offboarding" | creates offboarding case for an employee (after termination on Screen 27) | hr+ |
| 2 | Pipeline steps: Assets / Exit Interview / Final Pay / Knowledge Transfer / Complete | tracks each step's status | hr+ |
| 3 | "Mark Asset Returned" | `tablesDB.updateRow('offboarding_assets', ..., { is_returned: true, returned_at })` | hr+ |
| 4 | "Schedule Exit Interview" | sets `exit_interview_at` + `exit_interview_with` | hr+ |
| 5 | "Generate Final Payslip" | navigates to payroll screen for final pay calculation | hr+ |
| 6 | "Complete Offboarding" | `tablesDB.updateRow('offboarding_cases', ..., { status: 'completed', completed_at })` | admin+ |
| 7 | Offboarding case card (tap) | opens detail (all steps, timeline) | hr+ |

### 7. Open questions

**Q47.1**: Is the offboarding flow MANDATORY after termination, or OPTIONAL?

Per Q27.2, termination (team removal) happens immediately. The offboarding case is for administrative tracking (assets, exit interview, final pay).

Options:
- **(a)** Mandatory — after termination, the system auto-creates an offboarding case. HR must complete it.
- **(b)** Optional — HR can optionally create an offboarding case. Termination is complete without it.

My recommendation: **(b)** — optional. Termination is complete when the employee is removed from the team. The offboarding case is an administrative convenience — HR can track assets + exit interview if needed, but it's not required for the termination to be "done". Confirm?

### 8. Implementation status
- [x] File exists
- [x] Decision: offboarding is optional administrative tracking (Q47.1)
- [ ] Replace hardcoded data with `useCachedQuery` for `offboarding_cases` + `offboarding_assets`
- [ ] "Initiate Offboarding" (creates case + links to terminated employee)
- [ ] Pipeline steps (assets / exit interview / final pay / knowledge transfer / complete)
- [ ] Asset return tracking
- [ ] Exit interview scheduling
- [ ] "Complete Offboarding" (admin+ only)
- [ ] Feature gate
- [ ] Tested

---

<a id="screen-48"></a>
## Screen 48 of 65: `app/(advanced)/goals-okr.tsx` — Goals / OKRs / key results

### 1. Identity
- **File**: `app/(advanced)/goals-okr.tsx` (exists)
- **Route**: `/(advanced)/goals-okr`
- **Group`: `(advanced)`
- **Purpose**: Employees set personal goals. Managers set team goals. Owners set company OKRs. Each goal has key results (measurable outcomes). Managers rate key results during performance reviews.

### 2. Who is this for?
- **Roles**: all (employees set personal goals; managers set team goals + rate reports' KRs; owners set company OKRs)
- **Feature gate**: `enabled_features.includes('goals_okr')`

### 3. Data
**Reads**: `useCachedQuery` on `goals` + `key_results` tables.
**Writes**: employee creates goal → `tablesDB.createRow('goals', ...)`. Manager rates KR → `tablesDB.updateRow('key_results', ..., { rating, rated_by, rated_at })`.

### 4. Buttons
| # | Button | Action | Role-gated? |
|---|---|---|---|
| 1 | Tab: Personal / Team / Company | switches goal category view | all (personal) / manager+ (team) / owner (company) |
| 2 | "New Goal" (FAB) | opens modal (title, description, category, due date) | all (personal) / manager+ (team) / owner (company) |
| 3 | Goal card (tap) | opens detail (key results, progress, rating) | all |
| 4 | "Add Key Result" | opens modal (title, weight, target value) | goal creator |
| 5 | "Update Progress" (on KR) | `tablesDB.updateRow('key_results', ..., { progress: newValue })` | all (self) |
| 6 | "Rate KR" (manager) | `tablesDB.updateRow('key_results', ..., { rating, rated_by, rated_at })` | manager (direct reports) / hr+ |
| 7 | "View Reports' Goals" (manager) | shows direct reports' goals | manager |
| 8 | Progress overview card | shows aggregate progress across all goals | all |

### 7. Open questions

**Q48.1**: Should goals be linked to performance review cycles?

Per Screen 34, performance reviews use `performance_cycles`. Should goals also be tied to a cycle (e.g. "Q4 2026 goals")?

Options:
- **(a)** Yes — each goal has a `cycle_id` (nullable). If set, the goal belongs to that review cycle. HR can see "all Q4 goals" in the performance screen.
- **(b)** No — goals are standalone. They have a `due_date` but aren't tied to review cycles.

My recommendation: **(a)** — link goals to cycles. The `goals` table already has a `cycle_id` column. This integrates goals with the performance review flow — the manager reviews the employee's goals during the cycle. Confirm?

### 8. Implementation status
- [x] File exists
- [x] Decision: goals linked to performance cycles via `cycle_id` (Q48.1)
- [ ] Replace hardcoded data with `useCachedQuery` for `goals` + `key_results`
- [ ] 3 tabs: Personal / Team / Company
- [ ] "New Goal" modal (with category + cycle_id + due_date)
- [ ] Key result CRUD (title, weight, target, progress)
- [ ] "Update Progress" on KRs
- [ ] "Rate KR" (manager only)
- [ ] "View Reports' Goals" (manager mode toggle)
- [ ] Progress overview (weighted average of KR progress)
- [ ] Per-row RLS: self + manager + HR+
- [ ] Feature gate
- [ ] Tested

---


<a id="screen-49"></a>
## Screen 49 of 65: `app/(employee)/_layout.tsx` — Employee self-service layout

### 1. Identity
- **File**: `app/(employee)/_layout.tsx` (exists — 11 lines, bare `Stack`)
- **Group**: `(employee)` — NOT protected (all roles access; components adapt by role)
- **Purpose**: Container for employee self-service screens: time-off, wellness, documents, self-service, recognition.

### 8. Implementation status
- [x] File exists (basic)
- [x] Not protected — component-level role adaptation

---

<a id="screen-50"></a>
## Screen 50 of 65: `app/(employee)/time-off.tsx` — Own leave balances + history

### 1. Identity
- **File**: `app/(employee)/time-off.tsx` (exists)
- **Route**: `/(employee)/time-off`
- **Group**: `(employee)`
- **Purpose**: Focused self-service view of own leave balances (annual, sick, casual, etc.) + leave request history. This is the simplified companion to `/(tabs)/calendar.tsx` (Screen 13) which has the full calendar + team view.

### 2. Who is this for?
- **Roles**: all
- **Feature gate**: none (Time Off is core)

### 3. Data
**Reads**: `useCachedQuery` on `leave_balances` (own, current year) + `leave_requests` (own, all statuses).
**Writes**: none directly — "Apply Leave" navigates to `/(tabs)/calendar?tab=myleave` where the QuickApplyForm lives.

### 4. Buttons
| # | Button | Action | Navigates to | Role-gated? |
|---|---|---|---|---|
| 1 | "Apply Leave" | — | `/(tabs)/calendar?tab=myleave` | all |
| 2 | Leave balance card (tap) | shows breakdown (allocated, used, remaining, carry-forward) | stays (expands) | all |
| 3 | Leave request history item (tap) | shows detail (dates, type, status, approver, reason) | stays (modal) | all |
| 4 | "Cancel Pending Request" | `POST /api/leave/[id]/cancel` (per Q13.2) | stays, removes from list | self only |
| 5 | Filter: All / Pending / Approved / Rejected / Cancelled | filter pills | stays | all |

### 5. Routing
- Arrived from: dashboard "See your leave balance" (welcome aboard banner) + dashboard shortcuts
- Goes to: `/(tabs)/calendar?tab=myleave` for applying

### 7. Open questions
None — this is a focused read-only view of Screen 13's "My Leave" tab.

### 8. Implementation status
- [x] File exists
- [ ] Replace hardcoded data with `useCachedQuery` for `leave_balances` + `leave_requests`
- [ ] Leave balance cards (per leave type)
- [ ] Leave history list (cursor pagination)
- [ ] "Apply Leave" → `/(tabs)/calendar?tab=myleave`
- [ ] "Cancel Pending" → `POST /api/leave/[id]/cancel`
- [ ] Filter pills
- [ ] Tested

---

<a id="screen-51"></a>
## Screen 51 of 65: `app/(employee)/wellness.tsx` — Mood check-ins + challenges + resources

### 1. Identity
- **File**: `app/(employee)/wellness.tsx` (exists)
- **Route**: `/(employee)/wellness`
- **Group**: `(employee)`
- **Purpose**: Employee wellness hub — daily mood check-ins, active challenges (streaks, steps, hydration), wellness score, resources (articles, helplines).

### 2. Who is this for?
- **Roles**: all
- **Feature gate**: `enabled_features.includes('wellness')`

### 3. Data
**Reads**: `useCachedQuery` on `mood_checkins` (own, last 30 days) + `wellness_challenges` (own, active).
**Writes**: mood check-in → `tablesDB.createRow('mood_checkins', ...)`. Challenge progress → `tablesDB.updateRow('wellness_challenges', ..., { current_value })`.

### 4. Buttons
| # | Button | Action | Role-gated? |
|---|---|---|---|
| 1 | Mood check-in selector (5 faces: 😢😕😐🙂😄) | `tablesDB.createRow('mood_checkins', { mood_score: 1-5, mood_label, note })` | all (self) |
| 2 | "Start Challenge" | `tablesDB.createRow('wellness_challenges', ...)` | all (self) |
| 3 | "Update Progress" (on active challenge) | `tablesDB.updateRow('wellness_challenges', ..., { current_value })` | all (self) |
| 4 | Wellness score card | shows aggregate score (computed from mood_checkins) | all |
| 5 | Streak card | shows consecutive days of mood check-ins | all |
| 6 | Resource card (tap) | opens article/helpline link | all |
| 7 | Achievements section | shows badges earned | all |
| 8 | Mood trend chart | 7-day mood trend (line chart) | all |

### 7. Open questions

**Q51.1**: Should HR be able to see aggregated wellness scores (company-wide mood trends) without seeing individual employees' moods?

Options:
- **(a)** Yes — HR sees aggregated mood trends (company average per day) on the advanced-analytics screen (Screen 44). Individual moods are private (RLS: `Role.user(self)` only).
- **(b)** No — wellness data is completely private. Even aggregated trends are not shown to HR.

My recommendation: **(a)** — HR sees aggregated trends only. This is valuable for spotting company-wide morale dips. Individual moods are private. The aggregation happens via a CF that computes the daily average without exposing individual responses. Confirm?

### 8. Implementation status
- [x] File exists
- [x] Decision: HR sees aggregated mood trends only, individual moods are private (Q51.1)
- [ ] Replace hardcoded data with `useCachedQuery` for `mood_checkins` + `wellness_challenges`
- [ ] Mood check-in flow (5-face selector + optional note)
- [ ] Wellness score + streak cards
- [ ] Challenges (start + update progress)
- [ ] Mood trend chart (7-day line chart)
- [ ] Resources section
- [ ] Achievements/badges
- [ ] Feature gate
- [ ] Per-row RLS: `Role.user(self)` only for mood_checkins
- [ ] CF for daily mood aggregation (for HR analytics on Screen 44)
- [ ] Tested

---

<a id="screen-52"></a>
## Screen 52 of 65: `app/(employee)/documents.tsx` — Own documents + storage card

### 1. Identity
- **File**: `app/(employee)/documents.tsx` (exists)
- **Route**: `/(employee)/documents`
- **Group**: `(employee)`
- **Purpose**: Employee's personal document vault — uploaded documents (ID verification, contracts, payslips, certificates), storage usage card, document activity log. Dual-mode: own documents (default) + colleague documents (HR+ viewing, via `?userId=<colleagueId>`).

### 2. Who is this for?
- **Roles**: all (own documents); `hr` / `administrator` / `owner` (colleague documents via `?userId`)
- **Feature gate**: none (Documents is core)

### 3. Data
**Reads**: `useCachedQuery` on `documents` table (own, or colleague's if `userId` param) + `document_activity` table.
**Writes**: upload → `storage.createFile('employee-documents', ...)` + `tablesDB.createRow('documents', ...)`. Delete → `storage.deleteFile(...)` + `tablesDB.deleteRow(...)`.

### 4. Buttons
| # | Button | Action | Role-gated? |
|---|---|---|---|
| 1 | "Upload Document" (FAB) | opens file picker → `storage.createFile('employee-documents', ...)` + `tablesDB.createRow('documents', ...)` | all (self) |
| 2 | Document card (tap) | opens detail (preview, status, activity log) | all |
| 3 | "Download" | `storage.getFileDownload('employee-documents', fileId)` | all (self) / hr+ (colleague) |
| 4 | "Delete" (own only) | confirmation → `storage.deleteFile(...)` + `tablesDB.deleteRow(...)` | all (self) |
| 5 | "Verify" (HR+ only, on colleague's doc) | `tablesDB.updateRow('documents', ..., { status: 'verified', verified_by, verified_at })` | hr+ |
| 6 | Filter: All / Pending / Verified / Expired | filter pills | all |
| 7 | Storage usage card | shows `company.storage_used_bytes` vs `company.storage_cap_bytes` | all (own usage) / owner (company-wide) |
| 8 | Document type filter | filter by document_type (id_verification, contract, certificate, etc.) | all |
| 9 | Search | filter by name | all |

### 7. Open questions

**Q52.1**: Should the storage usage card be shown to all employees, or only to the owner?

Per Q12.5, storage usage lives in the billing screen (owner only). But employees should know how much storage they're using personally.

Options:
- **(a)** Show personal storage usage (sum of own document file sizes) to all employees. Show company-wide storage usage to owner only (on billing screen).
- **(b)** Don't show storage usage to employees at all. Only owner sees it on billing screen.

My recommendation: **(a)** — show personal storage usage to all employees (it's their data). Company-wide usage is owner-only on billing. Confirm?

### 8. Implementation status
- [x] File exists
- [x] Decision: personal storage usage shown to all; company-wide on billing (Q52.1)
- [ ] Replace hardcoded data with `useCachedQuery` for `documents` + `document_activity`
- [ ] Dual mode: own (default) + colleague (HR+ via `?userId`)
- [ ] Upload flow (file picker → storage.createFile → createRow)
- [ ] Download flow (storage.getFileDownload)
- [ ] Delete flow (own only)
- [ ] "Verify" (HR+ on colleague's doc)
- [ ] Document activity log
- [ ] Filter + search
- [ ] Personal storage usage card
- [ ] Storage quota enforcement (pre-upload check via API route per Screen 2c §5)
- [ ] Tested

---

<a id="screen-53"></a>
## Screen 53 of 65: `app/(employee)/self-service.tsx` — Payslips + attendance summary + quick actions

### 1. Identity
- **File**: `app/(employee)/self-service.tsx` (exists)
- **Route**: `/(employee)/self-service`
- **Group`: `(employee)`
- **Purpose`: Employee self-service hub — view payslips, attendance summary, leave balances, quick actions (check in/out, apply leave, view profile).

### 2. Who is this for?
- **Roles**: all
- **Feature gate**: none (Self-Service is core)

### 3. Data
**Reads**: `useCachedQuery` on `payslips` (own) + `attendance_records` (own, current month) + `leave_balances` (own).

### 4. Buttons
| # | Button | Action | Navigates to | Role-gated? |
|---|---|---|---|---|
| 1 | Payslip card (tap) | opens payslip detail | `/(helper)/payroll?payslipId=<id>` | all |
| 2 | Attendance summary card | shows this month's stats | `/(helper)/attendance` | all |
| 3 | Leave balance card | shows remaining days | `/(employee)/time-off` | all |
| 4 | "Check In" / "Check Out" | `tablesDB.createRow/updateRow('attendance_records', ...)` | stays | all (self) |
| 5 | "Apply Leave" | — | `/(tabs)/calendar?tab=myleave` | all |
| 6 | "View Profile" | — | `/(tabs)/profile` | all |
| 7 | Quick actions grid | shortcuts to common tasks | various | all |

### 8. Implementation status
- [x] File exists
- [ ] Replace hardcoded data with `useCachedQuery` for `payslips` + `attendance_records` + `leave_balances`
- [ ] Payslip card (latest payslip summary + "View All" → `/(helper)/payroll`)
- [ ] Attendance summary (this month's stats + "View Details" → `/(helper)/attendance`)
- [ ] Leave balance summary
- [ ] Check in/out (same as dashboard CheckInCard)
- [ ] Quick actions grid
- [ ] Tested

---

<a id="screen-54"></a>
## Screen 54 of 65: `app/(employee)/recognition.tsx` — Peer recognition + leaderboard + rewards

### 1. Identity
- **File**: `app/(employee)/recognition.tsx` (exists)
- **Route**: `/(employee)/recognition`
- **Group`: `(employee)`
- **Purpose**: Peer-to-peer recognition — give kudos/badges to colleagues, view recognition feed, leaderboard, rewards catalog.

### 2. Who is this for?
- **Roles**: all
- **Feature gate**: `enabled_features.includes('recognition')`

### 3. Data
**Reads**: `useCachedQuery` on `recognitions` table (company-wide feed, own received, leaderboard).
**Writes**: give recognition → `tablesDB.createRow('recognitions', { from_user_id: self, to_user_id: colleague, type, message, points })`.

### 4. Buttons
| # | Button | Action | Role-gated? |
|---|---|---|---|
| 1 | Tab: Feed / Received / Given / Leaderboard / Rewards | switches view | all |
| 2 | "Give Recognition" (FAB) | opens modal (select colleague, type: kudos/badge/thank_you, message, points) → `tablesDB.createRow('recognitions', ...)` | all |
| 3 | Recognition card (tap) | shows detail (from, to, message, likes) | all |
| 4 | "Like" recognition | toggle like (local state or separate `recognition_likes` table) | all |
| 5 | Leaderboard tab | shows top recognized employees (by points received) | all |
| 6 | Rewards tab | shows redeemable rewards (points → gift cards, etc.) | all |
| 7 | "Redeem" (rewards) | creates redemption request (notification to HR) | all |

### 7. Open questions

**Q54.1**: Should recognition "likes" be a separate `recognition_likes` table, or just a counter on the `recognitions` row?

Options:
- **(a)** Separate table — each like is a row (user_id + recognition_id). Allows "unlike" + shows who liked.
- **(b)** Counter on the row — just increment/decrement `like_count`. Simpler but can't show who liked.

My recommendation: **(a)** — separate `recognition_likes` table. We want to show "Liked by Alice, Bob, and 3 others." This is a real product — social features matter. Confirm?

### 8. Implementation status
- [x] File exists
- [x] Decision: separate `recognition_likes` table (Q54.1)
- [ ] Schema: create `recognition_likes` table (add to migration doc)
- [ ] Replace hardcoded data with `useCachedQuery` for `recognitions`
- [ ] 5 tabs: Feed / Received / Given / Leaderboard / Rewards
- [ ] "Give Recognition" modal (colleague picker + type + message + points)
- [ ] Like/unlike flow
- [ ] Leaderboard (top by points received)
- [ ] Rewards catalog + redemption
- [ ] Per-row RLS: `Role.team(companyId)` for feed; `Role.user(to_user_id)` for received
- [ ] Feature gate
- [ ] Tested

---

<a id="screen-55"></a>
## Screen 55 of 65: `app/(helper)/_layout.tsx` — Helper layout

### 1. Identity
- **File**: `app/(helper)/_layout.tsx` (exists — 11 lines, bare `Stack`)
- **Group**: `(helper)` — NOT protected (all roles; component-level adaptation)
- **Purpose**: Container for helper screens: attendance detail, payroll detail, team detail.

### 8. Implementation status
- [x] File exists (basic)
- [x] Not protected — component-level role adaptation

---

<a id="screen-56"></a>
## Screen 56 of 65: `app/(helper)/attendance.tsx` — Attendance details (deep view)

### 1. Identity
- **File**: `app/(helper)/attendance.tsx` (exists)
- **Route**: `/(helper)/attendance`
- **Group**: `(helper)`
- **Purpose**: Detailed attendance view — monthly calendar of check-in/out times, work hours, late arrivals, overtime. Accessed from the dashboard's `CheckInCard` or the self-service screen's attendance summary.

### 2. Who is this for?
- **Roles**: all (own attendance; managers see direct reports'; HR+ see all)
- **Feature gate**: none (Attendance is core)

### 3. Data
**Reads**: `useCachedQuery` on `attendance_records` (own, or filtered by user_id for HR+ viewing a colleague).
**Writes**: none (check in/out happens on dashboard).

### 4. Buttons
| # | Button | Action | Role-gated? |
|---|---|---|---|
| 1 | Month navigator (< / >) | changes month, re-fetches | all |
| 2 | Stats cards (present days, late arrivals, overtime, avg work hours) | read-only display | all |
| 3 | Day detail (tap a day in calendar) | shows check-in/out times, work hours, status | all |
| 4 | "Export" (CSV) | generates monthly attendance CSV | all (self) / hr+ (any employee) |
| 5 | Employee filter (HR+ only) | pick whose attendance to view | hr+ |
| 6 | "Correct Entry" (HR+ only) | opens modal → `tablesDB.updateRow('attendance_records', ..., { check_in_time, check_out_time, exception_notes })` | hr+ |

### 8. Implementation status
- [x] File exists
- [ ] Replace hardcoded data with `useCachedQuery` for `attendance_records`
- [ ] Monthly calendar view
- [ ] Stats cards (present, late, overtime, avg hours)
- [ ] Day detail modal
- [ ] "Export CSV"
- [ ] Employee filter (HR+)
- [ ] "Correct Entry" (HR+)
- [ ] Dual mode: own (default) + colleague (HR+ via `?userId`)
- [ ] Tested

---

<a id="screen-57"></a>
## Screen 57 of 65: `app/(helper)/payroll.tsx` — Payslip detail + breakdown

### 1. Identity
- **File**: `app/(helper)/payroll.tsx` (exists)
- **Route**: `/(helper)/payroll`
- **Group`: `(helper)`
- **Purpose**: Payslip detail — shows the breakdown (earnings + deductions + net pay) for a specific payslip. Also lists past payslips. HR+ can see any employee's payslips. PDF is generated client-side on-demand (per `07-api-endpoints.md` §3.6.3).

### 2. Who is this for?
- **Roles**: all (own payslips); `hr` / `administrator` / `owner` (any employee's payslips)
- **Feature gate**: none (Payroll is core)

### 3. Data
**Reads**: `useCachedQuery` on `payslips` table (own, or colleague's via `?userId`).
**Writes**: none (payslips are created by the `runPayroll` CF).

### 4. Buttons
| # | Button | Action | Role-gated? |
|---|---|---|---|
| 1 | Payslip list (cursor pagination) | lists past payslips (pay period, net pay, status) | all |
| 2 | Payslip card (tap) | opens detail (breakdown_json rendered as table) | all |
| 3 | "Download PDF" | generates PDF client-side using `jspdf` from `breakdown_json` data | all |
| 4 | "Share" | shares PDF via OS share sheet | all |
| 5 | Employee filter (HR+ only) | pick whose payslips to view | hr+ |
| 6 | "Run Payroll" (HR+ only, from header) | — | `/(helper)/payroll?action=run` → triggers `runPayroll` CF | hr+ |
| 7 | Payroll history (HR+ only) | lists `payroll_runs` | hr+ |

### 7. Open questions

**Q57.1**: Should the "Run Payroll" flow be on this screen or on the admin dashboard?

Per Q12.4, HR's quick action "Run Payroll" navigates to `/(helper)/payroll?action=run`. But running payroll is a multi-step process (select period, confirm, execute CF).

Options:
- **(a)** Run Payroll modal on this screen — opens a modal with period picker + employee count + estimated cost → "Confirm" → calls `runPayroll` CF (async).
- **(b)** Separate screen for Run Payroll — `/(admin)/run-payroll` with a full wizard.

My recommendation: **(a)** — modal on this screen. Keep it simple: pick period → confirm → CF runs async → notification on completion. The full payroll history is already on this screen. Confirm?

### 8. Implementation status
- [x] File exists
- [x] Decision: "Run Payroll" as modal on this screen (Q57.1)
- [ ] Replace hardcoded data with `useCachedQuery` for `payslips` + `payroll_runs`
- [ ] Payslip list (cursor pagination)
- [ ] Payslip detail (breakdown table from `breakdown_json`)
- [ ] "Download PDF" (client-side `jspdf`)
- [ ] "Share" (OS share sheet)
- [ ] Employee filter (HR+)
- [ ] "Run Payroll" modal (period picker → confirm → CF async)
- [ ] Payroll history (HR+)
- [ ] Dual mode: own (default) + colleague (HR+ via `?userId`)
- [ ] Multi-currency: payslip shows in employee's `pay_currency`
- [ ] Tested

---

<a id="screen-58"></a>
## Screen 58 of 65: `app/(helper)/team-detail.tsx` — Team detail

### 1. Identity
- **File**: `app/(helper)/team-detail.tsx` (exists)
- **Route**: `/(helper)/team-detail`
- **Group`: `(helper)`
- **Purpose**: Shows a team's (department's) detail — team lead, members list, upcoming events, active projects. Accessed from the org chart or employee directory when tapping a department.

### 2. Who is this for?
- **Roles**: all
- **Feature gate**: `enabled_features.includes('org_chart')`

### 3. Data
**Reads**: `useCachedQuery` on `departments` (the team) + `users` (members, filtered by `department_id`) + `department_memberships` (for roles within the dept).

### 4. Buttons
| # | Button | Action | Role-gated? |
|---|---|---|---|
| 1 | Team header (lead name, member count) | read-only display | all |
| 2 | Member card (tap) | opens colleague profile | `/(tabs)/profile?userId=<id>` | all |
| 3 | "Upcoming Events" section | shows team members' upcoming leaves + birthdays + anniversaries | all |
| 4 | "Active Projects" section | shows projects/goals assigned to this department | all |
| 5 | Back | exits to previous screen | all |

### 8. Implementation status
- [x] File exists
- [ ] Replace hardcoded data with `useCachedQuery` for `departments` + `users` + `department_memberships`
- [ ] Team header (lead + member count)
- [ ] Member list
- [ ] Upcoming events (leaves + birthdays + anniversaries)
- [ ] Active projects section
- [ ] Feature gate
- [ ] Tested

---

<a id="screen-59"></a>
## Screen 59 of 65: `app/(settings)/_layout.tsx` — Settings layout

### 1. Identity
- **File**: `app/(settings)/_layout.tsx` (exists — 11 lines, bare `Stack`)
- **Group**: `(settings)` — NOT protected (all roles)
- **Purpose**: Container for personal settings: settings, notifications, billing (owner only).

### 8. Implementation status
- [x] File exists (basic)
- [x] Not protected — component-level role adaptation

---

<a id="screen-60"></a>
## Screen 60 of 65: `app/(settings)/settings.tsx` — Personal settings + sign out

### 1. Identity
- **File**: `app/(settings)/settings.tsx` (exists)
- **Route**: `/(settings)/settings`
- **Group`: `(settings)`
- **Purpose**: User's personal settings — theme (dark/light), notification preferences, language, about, sign out. NOT company settings (that's Screen 20/29).

### 2. Who is this for?
- **Roles**: all
- **Feature gate**: none

### 3. Data
**Reads**: `useSession()` (user profile, company name, plan tier).
**Writes**: theme preference → local storage (AsyncStorage). Sign out → `account.deleteSession('current')` + clear local cache DB.

### 4. Buttons
| # | Button | Action | Role-gated? |
|---|---|---|---|
| 1 | Profile card (avatar + name + email) | — | `/(tabs)/profile` | all |
| 2 | Theme toggle (dark/light) | toggles theme in `ThemeProvider` | all |
| 3 | "Notifications" | — | `/(settings)/notifications` | all |
| 4 | "Billing & Plan" (owner only) | — | `/(settings)/billing` | owner only |
| 5 | "Company Settings" (admin+ only) | — | `/(admin)/company-settings` | admin+ |
| 6 | "About" | shows app version, privacy policy, terms | stays (modal) | all |
| 7 | "Sign Out" | `account.deleteSession('current')` + `db.deleteAsync()` (clear local cache) + `router.replace('/(auth)/login')` | all |
| 8 | "Sign Out of All Devices" | `account.deleteSessions()` (kills all sessions) + clear cache | all |

### 8. Implementation status
- [x] File exists
- [ ] Replace hardcoded data with `useSession()`
- [ ] Theme toggle (dark/light)
- [ ] "Billing & Plan" (owner only)
- [ ] "Company Settings" (admin+ only)
- [ ] "About" modal (version, privacy, terms)
- [ ] "Sign Out" (clears local cache DB on sign out)
- [ ] "Sign Out of All Devices"
- [ ] Tested

---

<a id="screen-61"></a>
## Screen 61 of 65: `app/(settings)/notifications.tsx` — In-app notifications list

### 1. Identity
- **File**: `app/(settings)/notifications.tsx` (exists)
- **Route**: `/(settings)/notifications`
- **Group`: `(settings)`
- **Purpose`: User's in-app notification feed — leave approvals, expense approvals, announcements, task assignments, etc. Paginated list with mark-as-read + filter by type.

### 2. Who is this for?
- **Roles**: all
- **Feature gate**: none

### 3. Data
**Reads**: `useCachedQuery` on `notifications` table (own, ordered by `created_at` desc).
**Writes**: mark as read → `tablesDB.updateRow('notifications', ..., { is_read: true })`. Mark all as read → batch update.

### 4. Buttons
| # | Button | Action | Role-gated? |
|---|---|---|---|
| 1 | Notification card (tap) | marks as read + navigates to relevant screen (based on `type` + `payload`) | all |
| 2 | "Mark All as Read" | batch update all unread → `{ is_read: true }` | all |
| 3 | Filter: All / Unread / Leave / Expenses / Announcements / Tasks | filter pills | all |
| 4 | Swipe to delete (own only) | `tablesDB.deleteRow('notifications', ...)` | all (self) |
| 5 | "Load More" (implicit scroll) | `loadMore()` cursor pagination | all |

### 8. Implementation status
- [x] File exists
- [ ] Replace hardcoded data with `useCachedQuery` for `notifications` table
- [ ] Notification card (icon by type, title, body, time, read/unread state)
- [ ] Tap to mark read + deep-link navigation
- [ ] "Mark All as Read"
- [ ] Filter pills (all / unread / by type)
- [ ] Swipe to delete
- [ ] Cursor pagination
- [ ] Per-row RLS: `Role.user(self)` only
- [ ] Tested

---

<a id="screen-62"></a>
## Screen 62 of 65: `app/(settings)/billing.tsx` — Plan & billing + usage + promo redemption (NEW)

### 1. Identity
- **File**: `app/(settings)/billing.tsx` (does NOT exist — to be created)
- **Route**: `/(settings)/billing`
- **Group`: `(settings)`
- **Purpose**: Owner's billing screen — shows current plan tier, employee count vs cap, storage usage vs cap, upgrade/downgrade, promo code redemption, billing history.

### 2. Who is this for?
- **Roles**: `owner` only (protected route — redirect non-owners to `/(settings)/settings`)
- **Tier gate**: n/a (this is where the tier is managed)
- **Feature gate**: none

### 3. Data
**Reads**: `useCachedQuery` on `subscriptions` table (own company) + `companies` table (for `storage_used_bytes`, `employee_count`).
**Writes**: redeem promo → `POST /api/billing/redeem-promo` (server-side, validates promo code + applies discount). Upgrade plan → `POST /api/billing/upgrade` (server-side, updates `subscriptions` + `companies.plan_tier`).

### 4. Buttons
| # | Button | Action | Role-gated? |
|---|---|---|---|
| 1 | Current plan card (tier name, price, status) | read-only | owner |
| 2 | Usage card (employees: X / cap, storage: X GB / cap) | read-only | owner |
| 3 | "Upgrade to Pro" / "Upgrade to Enterprise" | `POST /api/billing/upgrade` → updates plan tier | owner |
| 4 | "Downgrade to Free" | confirmation dialog → `POST /api/billing/upgrade` (downgrade) | owner |
| 5 | "Redeem Promo Code" | opens modal → enter code → `POST /api/billing/redeem-promo` | owner |
| 6 | Billing history | lists past subscription changes + promo redemptions | owner |
| 7 | "Contact Sales" (Enterprise only) | opens email app with pre-filled subject | owner |

### 7. Open questions

**Q62.1 (resolved)**: Integrate **Stripe + bKash** for payment processing. Stripe for international cards (USD/EUR/etc.), bKash for Bangladesh (BDT). The `POST /api/billing/upgrade` API route determines which payment gateway to use based on the selected plan's currency:
- If plan currency is `BDT` → bKash payment flow
- If plan currency is `USD`/`EUR`/etc. → Stripe Checkout session

Both gateways are integrated server-side in the API route. The client receives a redirect URL (Stripe Checkout page or bKash payment page) and opens it in the browser. After payment, a webhook updates the `subscriptions` table.

**Q57.1 (resolved)**: Yes — "Run Payroll" as a modal on this screen. Period picker → confirm → CF async.

### 8. Implementation status
- [ ] File created
- [x] Decision: Stripe + bKash for payment processing (Q62.1)
- [ ] Protected route: owner only
- [ ] Current plan card
- [ ] Usage card (employees + storage vs caps)
- [ ] "Upgrade" / "Downgrade" buttons → `POST /api/billing/upgrade`
- [ ] "Redeem Promo Code" → `POST /api/billing/redeem-promo`
- [ ] Billing history
- [ ] "Contact Sales" (Enterprise)
- [ ] API routes: `/api/billing/upgrade` + `/api/billing/redeem-promo` (add to Screen 63)
- [ ] Tested

---

<a id="screen-63"></a>
## Screen 63 of 65: API routes — `app/api/**/*+api.ts`

### 1. Identity
- **Files**: Expo Router API route files (`+api.ts` convention)
- **Purpose**: Server-side endpoints that require the Appwrite API key (for operations the client SDK can't do).

### 2. Complete API route list

| Route | Method | Auth | Purpose |
|---|---|---|---|
| `/api/auth/register-company` | POST | Public (JWT from new account) | Creates team + company row + sets tier + designates owner + syncs labels |
| `/api/sync-labels` | POST | JWT (any authenticated user) | Calls `users.updateLabels()` after role/membership changes |
| `/api/employees/[id]/change-role` | POST | JWT (owner only) | Calls `teams.updateMembershipRoles()` + syncs labels + updates payscale on promotion/demotion |
| `/api/leave/[id]/cancel` | POST | JWT (self only) | Validates `user_id === callerUserId && status === 'pending'` → updates row to 'cancelled' |
| `/api/billing/upgrade` | POST | JWT (owner only) | Updates `subscriptions` + `companies.plan_tier` (trust-based, no Stripe yet) |
| `/api/billing/redeem-promo` | POST | JWT (owner only) | Validates promo code → applies discount to subscription |
| `/api/storage/pre-upload-check` | POST | JWT (any authenticated user) | Checks `storage_used_bytes + file_size <= storage_cap_bytes` before upload |
| `/api/ownership/transfer` | POST | JWT (owner only) | GitHub-style confirmation (type company name) → sends invite to new owner via `teams.createMembership()` |

### 3. Middleware
All routes except `/api/auth/register-company` go through `app/+middleware.ts` (Screen 3) which verifies the JWT and injects `x-user-id` + `x-user-email` headers.

### 8. Implementation status
- [ ] `app/api/auth/register-company+api.ts`
- [ ] `app/api/sync-labels+api.ts`
- [ ] `app/api/employees/[id]/change-role+api.ts`
- [ ] `app/api/leave/[id]/cancel+api.ts`
- [ ] `app/api/billing/upgrade+api.ts`
- [ ] `app/api/billing/redeem-promo+api.ts`
- [ ] `app/api/storage/pre-upload-check+api.ts`
- [ ] `app/api/ownership/transfer+api.ts`
- [ ] `app/+middleware.ts` (Screen 3)
- [ ] All routes tested with real Appwrite session

---

<a id="screen-64"></a>
## Screen 64 of 65: Cloud Functions

### 1. Identity
- **Purpose**: Appwrite Cloud Functions for heavy/async/event-triggered operations.

### 2. Complete CF list

| CF name | Trigger | Purpose |
|---|---|---|
| `bulkImportEmployees` | SDK call (async) | Parses CSV, creates Appwrite accounts + team memberships + users rows + label syncs. Max 500 rows. |
| `runPayroll` | SDK call (async) | Fetches all employees (per currency), computes pay, creates payslips rows, updates payroll_runs. Small companies (<50) sync; large companies async. |
| `sendPushNotification` | Event: `databases.*.tables.notifications.rows.*.create` | When a notification row is created, sends a push via Appwrite Messaging (`messaging.createPush()`). |
| `sendAnnouncementPush` | Event: `databases.*.tables.announcements.rows.*.create` | When an announcement is created, sends a push to ALL company members. |
| `autoAccrueLeave` | Cron: `0 0 1 * *` (1st of month) | Adds monthly leave accrual to all active employees' leave_balances. |
| `sendPendingReminderEmails` | Cron: `0 9 * * 1-5` (9am weekdays) | Reminds approvers of pending requests >3 days old. |
| `revokeAccessForTerminatedSafetyNet` | Cron: `0 0 * * *` (midnight daily) | Safety-net: catches any terminated user whose team membership wasn't removed. |
| `markOverdueTasks` | Cron: `0 0 * * *` (midnight daily) | Marks onboarding tasks as 'overdue' if `due_date < now AND status = 'pending'`. |
| `reconcileStorageUsage` | Cron: `0 3 * * *` (3am daily) | Recomputes `companies.storage_used_bytes` from actual bucket sizes. |

### 8. Implementation status
- [ ] `bulkImportEmployees` CF created
- [ ] `runPayroll` CF created
- [ ] `sendPushNotification` event-triggered CF created
- [ ] `sendAnnouncementPush` event-triggered CF created
- [ ] `autoAccrueLeave` cron CF created
- [ ] `sendPendingReminderEmails` cron CF created
- [ ] `revokeAccessForTerminatedSafetyNet` cron CF created
- [ ] `markOverdueTasks` cron CF created
- [ ] `reconcileStorageUsage` cron CF created
- [ ] Appwrite Console: configure APNs + FCM providers (for push)
- [ ] Appwrite Console: configure SMTP (Gmail) for auth emails
- [ ] All CFs tested

---

<a id="screen-65"></a>
## Screen 65 of 65: Appwrite Console configuration

### 1. Identity
- **Purpose**: One-time setup in the Appwrite Console (web UI) to configure providers, buckets, tables, and labels.

### 2. Configuration checklist

#### Auth
- [ ] Enable JWT (Settings → OAuth2 and JWT → Enable JWT)
- [ ] Copy `APPWRITE_JWT_SECRET` (for middleware JWT verification)
- [ ] Configure auth providers: email/password, Google, Microsoft
- [ ] Set platform: Web (hostname `keystone.amplytic.dev`)
- [ ] Set platform: Expo (bundle ID `com.amplytic.keystone`)
- [ ] Set password reset redirect URL: `https://keystone.amplytic.dev/(auth)/reset-password`
- [ ] Set invite accept URL: `https://keystone.amplytic.dev/(auth)/accept-invite`

#### SMTP (Email)
- [ ] Messaging → Providers → Add → Email → SMTP
- [ ] Host: `smtp.gmail.com`, Port: 587, TLS
- [ ] Username: Gmail address, Password: Gmail App Password
- [ ] Sender email: `noreply@keystone.amplytic.dev` (or your domain)
- [ ] Sender name: `Keystone`
- [ ] Test: send a test email

#### Messaging (Push)
- [ ] Messaging → Providers → Add → Push → APNs
- [ ] Upload `.p8` auth key from Apple Developer
- [ ] Messaging → Providers → Add → Push → FCM
- [ ] Upload Firebase service account JSON

#### Storage Buckets
- [ ] `employee-documents` — for employee document uploads (per-file RLS)
- [ ] `candidate-resumes` — for recruitment resume uploads (HR+ read)
- [ ] `expense-receipts` — for expense claim receipts (self + manager + HR+ read)
- [ ] `ticket-attachments` — for helpdesk ticket screenshots (self + assignee + HR+ read)
- [ ] `employee-imports` — for CSV bulk import files (HR+ read, temporary)

#### User Labels
- [ ] `keystoneEmployee` — granted to all company members
- [ ] `keystoneManager` — granted to users with `manager` role
- [ ] `keystoneHr` — granted to users with `hr` role
- [ ] `keystoneAdministrator` — granted to users with `administrator` role
- [ ] `keystoneOwner` — granted to users with `owner` role
- [ ] `keystonePlatformAdmin` — granted to Keystone platform staff (for promo code management)

#### Tables (schema migration per `docs/11-schema-migration.md`)
- [ ] Create 6 new tables: `company_approval_policies`, `calendar_events`, `department_memberships`, `promo_codes`, `subscriptions`, `termination_records`
- [ ] Add ~25 columns to existing tables
- [ ] Remove ~15 columns from existing tables
- [ ] Delete 4 tables: `company_roles`, `leave_request_reasons`, `employee_emergency_contacts`, `approved_leaves/rejected_leaves`
- [ ] Create new tables for advanced features: `user_skills`, `skill_endorsements`, `benefit_plans`, `recognition_likes`, `course_assignments`
- [ ] Update RLS on all tables (per-row permissions with `company_id` as primary filter)

#### Cloud Functions
- [ ] Deploy all 9 CFs (per Screen 64)
- [ ] Configure event triggers (for `sendPushNotification` + `sendAnnouncementPush`)
- [ ] Configure cron schedules (for `autoAccrueLeave`, `sendPendingReminderEmails`, `revokeAccessForTerminatedSafetyNet`, `markOverdueTasks`, `reconcileStorageUsage`)
- [ ] Set environment variables on each CF (APPWRITE_API_KEY, APPWRITE_ENDPOINT, APPWRITE_PROJECT_ID, etc.)

#### Environment Variables (secrets)
- [ ] `APPWRITE_JWT_SECRET` — for middleware JWT verification
- [ ] `APPWRITE_API_KEY` — server-side API key with full scopes
- [ ] `APPWRITE_ENDPOINT` — `https://cloud.appwrite.io/v1`
- [ ] `APPWRITE_PROJECT_ID` — `698a0975000d2b5a47df`
- [ ] `APPWRITE_DATABASE_ID` — `69930d6100289effdb90`

### 8. Implementation status
- [ ] All checklist items completed
- [ ] Tested end-to-end: register company → invite employee → accept invite → first login → check-in → apply leave → approve leave → run payroll → terminate → terminated screen

---

