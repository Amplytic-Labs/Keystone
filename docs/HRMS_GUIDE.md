# Keystone HRMS — Complete Build Guide

> **Status**: All 5 phases complete. This is the master index linking to all phase files.
> **Repo**: `/home/z/my-project/keystone` · branch `feature/ui-screens`
> **Stack**: React Native (Expo Router) + heroui-native + Tailwind/uniwind + Feather icons
> **Backend target**: Appwrite Cloud (multi-tenant) — using Teams, TablesDB, Cloud Functions, RLS, Storage (latest docs as of 2026-08, verified via web research).

## Document Structure

This guide is split into multiple files in `/docs/` so each phase can be reviewed and updated independently.

| File | Phase | Purpose | Status |
|------|-------|---------|--------|
| [`01-screens.md`](./01-screens.md) | Phase 1 | Feature documentation for every screen in the app (47 screens + 9 layouts) | ✅ Complete |
| [`02a-role-architecture.md`](./02a-role-architecture.md) | Phase 2a | Role architecture: 2 prefixed special roles (`owner`, `administrator`) + 3 default roles (`hr`, `manager`, `employee`) + custom roles + level hierarchy (L0-L11) + Cloud Function execution matrix | ✅ Complete |
| [`02-flows.md`](./02-flows.md) | Phase 2 | 47 user flows across 9 categories, each with role annotations, data read/written, backend path, Mermaid sequence diagrams | ✅ Complete |
| [`03-appwrite-architecture.md`](./03-appwrite-architecture.md) | Phase 3 | Multi-tenant architecture overview: Teams → Database → Tables → RLS strategy + Storage buckets + Cloud Functions catalog | ✅ Complete |
| [`05-tables-schema.md`](./05-tables-schema.md) | Phase 3 sub | 59 TablesDB tables with columns, types (latest Appwrite types), table-level + row-level permissions | ✅ Complete |
| [`04-owner-feature-selection.md`](./04-owner-feature-selection.md) | Phase 4 | Team-size-driven feature recommendation screen + persistence in `company_preferences` table + UI/backend gating implementation checklist | ✅ Complete |
| [`06-plans-quotas-migration.md`](./06-plans-quotas-migration.md) | Phase 5 | 4-tier freemium plans (Free/Starter/Pro/Enterprise) + storage quota tracking + easy migration wizard using Appwrite Bulk API + 4 new tables (plans, company_plans, storage_usage_log, migration_jobs) | ✅ Complete |

## Phase Overview

### Phase 1 — Screen-by-screen feature documentation ✅

Read every `.tsx` in `app/` and every subcomponent in `components/screens/`. Documented per screen: module, purpose, role access, UI elements, data shown, actions, input fields, modals, empty/error states, navigation entry/exit points, notable code patterns. **47 screens + 9 layouts** in [`01-screens.md`](./01-screens.md).

### Phase 2a — Role architecture ✅

Designed the flexible role model you asked for:
- **Level hierarchy** (L0 Intern → L11 CEO) — stored on `users.level` integer column, NOT as Appwrite Team Roles. Levels are for org chart + approval routing + UI hints, not permission gating.
- **2 prefixed special roles**: `owner` (built-in Appwrite Team Role) + `administrator` (prefixed custom role). Both always present, cannot be deleted or renamed.
- **3 default functional roles**: `hr`, `manager`, `employee` — always available, can be enabled/disabled per company.
- **Custom roles**: owner-invented, stored in `company_roles` table, granted via `updateUserRoles` Cloud Function. Each custom role declares permission keys from a **fixed enum** (15 keys like `manage_payroll`, `view_all_salaries`, `approve_leave_anyone`).
- **Small-team flexibility**: 5-person teams use only 4 levels (Intern, Senior, Manager, CEO) + maybe 1 HR person. 500-person teams use all 12 levels + multiple custom roles.
- **Cloud Function execution matrix**: `promoteToHR()` has execute access `Role.team(companyId, ['owner', 'administrator'])` — an employee literally cannot call it; Appwrite rejects the call before the function runs.
- **Defense in depth**: 4 permission layers (tenant isolation → functional role → user-specific → custom permission overrides) enforced at the data layer (Appwrite RLS), not just the UI layer.

Full architecture in [`02a-role-architecture.md`](./02a-role-architecture.md).

### Phase 2 — User flows ✅

Mapped every meaningful end-to-end journey across screens. **47 flows across 9 categories**:

| Category | # Flows |
|----------|---------|
| A. Auth & Company Onboarding | 6 |
| B. Leave Management | 5 |
| C. Employee Profile & Self-Service | 5 |
| D. Employee Self-Service Modules | 8 |
| E. HR / Manager Functions | 10 |
| F. Admin / Owner Functions | 5 |
| G. Owner-Only Functions | 3 |
| H. Announcements & Notifications | 2 |
| I. Analytics & Reports | 2 |

Each flow annotated with: trigger, actor (role required per the matrix), goal, screens touched, backend path (direct TablesDB write OR Cloud Function), permission enforcement at each step, Mermaid sequence diagram, data written, audit log entry.

**35 Cloud Functions** identified, with execute-access permissions specified per function.

Full document in [`02-flows.md`](./02-flows.md).

### Phase 3 — Appwrite multi-tenant architecture ✅

Researched the latest Appwrite docs (cached in `/home/z/my-project/research/extracted.txt`) to verify the architecture against current capabilities, not memory:

- **Teams**: 1 per company. Team ID = Company ID. Creator auto-granted `owner` role.
- **Team Roles**: declared at Team creation time as `roles: ['owner','administrator','hr','manager','employee', ...custom]`. `Role.team(companyId, 'hr')` is the permission string for "any company member with the HR role".
- **TablesDB**: 1 database, 59 tables. Each table has Table Security enabled (forces per-row RLS).
- **Row-Level Security**: every company-scoped row sets permissions on creation:
  ```js
  [
    Permission.read(Role.user(ownerUserId)),      // Layer 3: self
    Permission.read(Role.team(companyId, 'hr')),   // Layer 2: HR
    Permission.read(Role.team(companyId, ['administrator', 'owner'])),
    Permission.update(Role.team(companyId, ['hr', 'administrator', 'owner'])),
    Permission.delete(Role.team(companyId, 'owner')),
  ]
  ```
- **Cloud Functions**: 35 functions. Each declares execute access at the platform layer (Appwrite rejects unauthorized calls before the function runs). Sensitive functions also have inside-function checks (e.g. "manager can approve leave only for direct reports").
- **Storage**: 6 buckets. `fileSecurity: true` on sensitive buckets (employee-documents, candidate-resumes, expense-receipts, payslips, avatars). `fileSecurity: false` on company-logos (publicly readable).

### Phase 3 sub — Detailed table schemas ✅

**59 tables** documented in [`05-tables-schema.md`](./05-tables-schema.md). Each table spec includes:

- **Columns**: name, Appwrite type (string, integer, bigint, float, boolean, datetime, email, ip, url, enum, relationship, json), required flag, notes.
- **Indexes**: which columns are indexed for query performance.
- **Table-level permissions**: the `[read, create, update, delete]` array set on the table itself. Most tables enable Table Security (forcing per-row RLS).
- **Row-level permissions**: the per-row permissions set on creation. Sensitive rows use `Role.user(userId)` + `Role.team(companyId, ['hr', 'administrator', 'owner'])` to enforce user-specific isolation + functional role.
- **Critical security notes**: per table, what guarantees are enforced and what attack vectors are mitigated.

**Sensitive tables** (with strictest RLS — `Role.user(userId)` for self + HR+ for elevated):
- `users_sensitive` (salary, phone, address, emergency contact, custom_permissions).
- `leave_request_reasons` (managers can't see reasons — only HR/admin/owner).
- `payslips` (each employee sees only their own payslip rows).
- `attendance_records` (each employee sees only their own).
- `mood_checkins` (each employee sees only their own).
- `documents` (each employee sees only their own + HR/admin/owner).
- `audit_logs` (only administrators + owners can read — HR cannot).

### Phase 4 — Owner feature-selection screen ✅

New screen at `/(admin)/feature-selection` (Phase 3 implementation addition). Placed as Step 5.5 of the company-setup wizard (between current Step 5 and Step 6) + standalone reconfigure screen reachable from company settings.

- **Recommends features based on team size** picked in Step 1:
  - 1-10 people → 12 features (core only).
  - 11-50 people → 19 features (adds HR tools + wellness + recognition).
  - 51-200 people → 29 features (adds advanced HR + most advanced features).
  - 200+ people → all 32 features (full platform).
- **Owner can override** — toggle any feature on/off. Core features can't be disabled.
- **Level ladder picker** — owner picks which of the 12 levels to enable (small teams use 4 levels, large teams use 12).
- **Persisted in `company_preferences` table** (Appwrite TablesDB) — NOT local storage. Same config applies to every user in the company on every device.
- **Gates screen visibility** via `<FeatureGate>` route guard component + `useFeatureFlags()` hook + Cloud Function inside-function checks.
- **Reversible** — disabling preserves data; re-enabling restores everything.
- **Defense in depth** — even if a user bypasses the UI gate, the Cloud Function backing the feature checks `company_preferences.enabled_features` and rejects.

Full implementation checklist (backend + frontend) in [`04-owner-feature-selection.md`](./04-owner-feature-selection.md).

---

## Critical design decisions made (and why)

These are the decisions you should review before implementation. Each was made to satisfy a requirement you raised or to close a security gap.

### 1. One Appwrite Team per Company (not per user)

**Decision**: Each company gets exactly one Appwrite Team. The team ID = the company ID. Every company-scoped TablesDB row uses `Permission.read(Role.team(companyId, ...))` to enforce tenant isolation.

**Why**: This is the pattern explicitly recommended by Appwrite's own blog post on multi-tenancy ("The cleanest way to model multi-tenancy with Appwrite Teams is one team per tenant... This eliminates the need for tenant ID columns in every table or row-level security policies."). It's automatic — no way to leak data even on a developer mistake.

**Alternative considered**: Single database + `companyId` column + Cloud Function filter. Rejected because Appwrite's RLS doesn't support "WHERE column = X" filters — you'd need a Cloud Function on every query, defeating the purpose.

### 2. Levels are data, not Appwrite Team Roles

**Decision**: The 12-level hierarchy (L0 Intern → L11 CEO) is stored on `users.level` (integer column), NOT as Appwrite Team Roles. Levels are for org chart + approval routing + UI hints.

**Why you asked for this**: "roles will be level hierarchy based, not like developer, engineer type." We use levels for the rank/seniority axis, and team roles for the permission axis. A user has BOTH a level (data) and one or more team roles (permissions).

**Why not levels as Team Roles**: Appwrite Team Roles are limited and meant for permission grouping. If we made "L7 Director" a Team Role, then every director in the company would have the same permissions — but a Director of Engineering and a Director of HR have different powers. Better to use Team Roles for permission groups (`hr`, `manager`, `employee`, custom) and store level as data.

### 3. Two prefixed special roles: `owner` + `administrator`

**Decision**: Two roles are reserved by the platform and cannot be renamed, deleted, or duplicated.

**Why you asked for this**: "I think keeping a 2 special prefixed roles will be better. so that we can just set it to this special person."

**`owner`**: Built-in Appwrite Team Role. Auto-granted to the company founder when the team is created. Only owners can invite/remove members, create custom roles, transfer ownership, delete the company, configure the feature set (Phase 4).

**`administrator`**: Prefixed custom role (always present, always declared in the Team's `roles[]` array). Owner-delegated elevated role — can do everything except: create/delete custom roles, transfer ownership, delete company, change feature set. Use case: a 200-person company where the CEO doesn't want to personally configure payscale.

### 4. Custom roles use a fixed permission-key enum

**Decision**: Owners can invent custom roles (e.g. "Treasurer", "Compliance Officer"). Each custom role declares a list of permission keys from a **fixed enum** (15 keys: `manage_payroll`, `view_all_salaries`, `approve_leave_anyone`, etc.). Owners cannot invent arbitrary permission strings.

**Why**: Allowing arbitrary permission strings would be a security hole — an owner could grant `read_all_companies_data` (which doesn't exist) and the system would silently accept it but it would mean nothing. With a fixed enum, the platform knows exactly what each permission key unlocks.

**The enum is extensible** by platform updates (a new screen / Cloud Function that uses a new permission key requires updating the enum), but not by individual owners.

### 5. Cloud Function execute access is the hard gate for sensitive operations

**Decision**: Each Cloud Function declares its execute access as a list of `(teamId, roles[])` pairs. An employee calling `runPayroll()` is rejected by Appwrite before the function even runs.

**Why you asked for this**: "employee cannot execute a function that decides who is going to be next hr can they?" → No, they can't. `promoteToHR()` has execute access `Role.team(companyId, ['owner', 'administrator'])`. An employee's call returns 401 before the function runs.

**Defense in depth**: Even if someone bypasses the UI gate (e.g. types a route directly or scripts an API call), the execute access is enforced by Appwrite at the platform layer. The function's internal logic does additional checks (e.g. "manager can approve leave only for direct reports") for fine-grained authorization.

### 6. Split `users` table into `users` + `users_sensitive`

**Decision**: The `users` table contains only public-profile fields (name, email, avatar, job_title, level, department, employment_status, join_date). Sensitive fields (salary, phone, address, emergency contact, custom_permissions, recognition_points, wellness_score) live in a separate `users_sensitive` table with stricter RLS.

**Why**: Appwrite TablesDB doesn't support field-level RLS. If `salary` is a column on `users`, and `users` has `Permission.read(Role.team(companyId))` (so colleagues can see each other's basic profile), then any company member can read any other member's salary. The split enforces "public profile = visible to all company members, sensitive data = visible only to self + HR + admin + owner" without per-row overrides on every user row.

### 7. Split `leave_requests` into `leave_requests` + `leave_request_reasons`

**Decision**: Same pattern as #6. The `leave_requests` table has dates + status + leave_type — visible to manager (for approval) + HR + admin + owner. The `leave_request_reasons` table has the actual reason text — visible only to self + HR + admin + owner.

**Why**: Managers need to see THAT their report is on leave (to plan work) but don't need to see the reason (which might be "medical appointment" or "family emergency"). The split enforces this without per-field filtering.

### 8. Audit logs readable only by administrators + owners (NOT HR)

**Decision**: The `audit_logs` table has row-level RLS `Permission.read(Role.team(companyId, ['administrator', 'owner']))`. HR cannot read audit logs.

**Why**: Audit logs may contain references to HR's own actions (e.g. "HR Sarah approved leave for employee X"). If HR could read these, they could potentially tamper with the audit trail. Administrators and owners are the only ones who can review HR's actions.

### 9. Feature flags persisted in Appwrite, not localStorage

**Decision**: The owner's feature selection is persisted in the `company_preferences` table (Appwrite TablesDB). Every user in the company reads the same `enabled_features` array on app boot.

**Why you asked for this**: "we will save it in that company preference no in local storage." Local storage is per-device — if an owner reconfigures features on their laptop, employees on their phones wouldn't see the change. Backend persistence ensures consistency.

**Bonus**: Backend persistence lets Cloud Functions enforce the feature flag too (defense in depth — even if a user bypasses the UI gate, the function checks the flag and rejects).

### 10. Levels scale with team size by default, but owner can override

**Decision**: Default level ladders by team size:
- 1-10 people: 4 levels (Intern, Senior, Manager, CEO).
- 11-50 people: 7 levels (add Mid, Lead, Director).
- 51-200 people: 10 levels (add Junior, Senior Manager, VP).
- 200+ people: all 12 levels.

Owner can override — enable more or fewer levels as needed. Level L11 (CEO) is always required.

**Why you asked for this**: "you wont think that a 5 persons team will have 12 roles do you. so we need to be flexible about that as well to be able to select and unselect roles."

---

### Phase 5 — Plans, Quotas & Easy Migration ✅

Two related capabilities the platform needs (since "we are not giving unlimited resources to these companies"):

1. **Plan tiers & quotas** — 4-tier freemium model:
   - **Free** ($0/mo, 5 employees, 1GB storage, 12 core features).
   - **Starter** ($29/mo, 50 employees, 10GB storage, 19 features — adds HR tools + wellness + recognition).
   - **Pro** ($99/mo, 200 employees, 50GB storage, 29 features — adds advanced HR + most advanced features).
   - **Enterprise** (custom, 500+ employees, custom storage, all 32 features + SSO + dedicated support).
2. **Storage quota tracking** — denormalized `storage_used_bytes` counter on `company_plans` (O(1) read) + `storage_usage_log` audit table (per-bucket breakdown) + nightly reconciliation CF to correct drift.
3. **Hard block on over-quota** — uploads and employee adds are rejected with HTTP 402 + friendly error + upgrade URL when quota is exceeded.
4. **Owner+admin only see plan info** — enforced at the data layer (RLS on `company_plans` table). Employees never see pricing/billing/quota.
5. **Easy migration** ("ditch your old HRMS" pitch) — 4-step wizard: pick source (Generic CSV / BambooHR / Gusto / Rippling / Workday / Spreadsheet) → upload CSV → review auto-mapping → import. Uses Appwrite Bulk API (`createRows`) for fast batched inserts. 50 employees in 30 seconds, 500 in 5 minutes.
6. **Pre-built competitor templates** — known CSV column → Keystone column mappings for BambooHR/Gusto/Rippling/Workday. Auto-fills Step 3 mapping.
7. **4 new tables**: `plans`, `company_plans`, `storage_usage_log`, `migration_jobs`. **1 modified table**: `feature_flags` (add `min_plan_tier` column for plan-gating features). Total: 63 tables.
8. **14 new Cloud Functions** bringing total to 49: `getCompanyPlan`, `getCompanyStorageBreakdown`, `checkStorageQuota`, `uploadFileWithQuotaCheck`, `deleteFileWithQuotaUpdate`, `reconcileStorageUsage`, `checkEmployeeQuota`, `upgradePlan`, `cancelPlan`, `parseMigrationCsv`, `runMigration`, `cancelMigrationJob`, `downloadMigrationReport`, `handleStripeWebhook`.

Full document in [`06-plans-quotas-migration.md`](./06-plans-quotas-migration.md).

---

## What to do next (implementation order)

This documentation phase is complete. Implementation should proceed in this order:

### Step 1: Backend setup (Appwrite Console)

1. Create the Appwrite project (`keystone-hrms`).
2. Create the `keystone_hrms` database.
3. Create the 6 Storage buckets with the specified `fileSecurity` settings.
4. Create the 59 TablesDB tables (Phase 3 + Phase 4 schemas).
5. Enable Table Security on every table except `feature_flags` and `company-logos` bucket.
6. Set table-level permissions on each table per the schemas.
7. Seed the `feature_flags` table with the 32 feature rows (Table 56).

### Step 2: Cloud Functions (deploy in this order)

1. `createCompany` (foundation — needed before any other function can be tested).
2. `requestEmployeeRegistration` + `confirmEmployeeRegistration` + `approveEmployeeRegistration` (auth flows).
3. Self-service functions: `recordAttendance`, `updateOwnProfile`, `submitExpense`, `submitTravelRequest`, `createTicket`, `applyLeave`, `giveRecognition`, `submitMoodCheckIn`.
4. Manager functions: `approveLeave`, `getTeamAway`, `approveExpense`, `approveTravel`, `rateKeyResults`.
5. HR functions: `addEmployee`, `changeSalary`, `promoteEmployee`, `transferOrDemote`, `changeEmploymentStatus`, `runPayroll`, `generatePayslip`, `advanceCandidate`, `initiateOffboarding`, `createAnnouncement`, `verifyDocument`.
6. Admin functions: `bulkImportEmployees`.
7. Owner-only functions: `createCustomRole`, `updateUserRoles`, `saveCompanyPreferences`, `transferOwnership`, `deleteCompany`.
8. Read aggregations: `getEmployeePublicProfile`, `getHRReport`, `getAdvancedAnalytics`, `getCompanyFinancials`, `getSurveyAggregates`.
9. Scheduled functions: `autoAccrueLeave` (monthly), `sendPendingReminderEmails` (daily), `revokeAccessForTerminated` (daily).
10. Event-triggered functions: `notifyManager` (on leave_requests create), `recomputeLeaveBalances` (on users update), `processOffboarding` (on offboarding_cases update).

### Step 3: Frontend refactor

1. Add Appwrite SDK to the project (`react-native-appwrite` package).
2. Create `lib/appwrite-client.ts` with the Appwrite Client initialized.
3. Replace mock `data.ts` files with real TablesDB queries (one screen at a time, starting with auth → dashboard → profile → calendar).
4. Implement the `RoleContext` enhancement: load user's Team membership + `users` row + `users_sensitive` row + `company_roles` rows on login; compute effective permission set.
5. Implement the `useFeatureFlags()` hook + `<FeatureGate>` component.
6. Wrap all protected routes with `<FeatureGate>`.
7. Build the new `/(admin)/feature-selection` screen (Phase 4).
8. Add it as Step 5.5 of the company-setup wizard.
9. Add it as a "Features" tab in `/(admin)/company-settings`.
10. Wire all action buttons (Submit, Approve, Reject, Run Payroll, etc.) to their respective Cloud Functions.

### Step 4: Migration & testing

1. Run through the company-setup wizard for a 5-person test company — verify only 12 features are enabled and only 4 levels are visible.
2. Run through for a 50-person test company — verify 19 features + 7 levels.
3. Run through for a 500-person test company — verify all 32 features + 12 levels.
4. Test role gating: log in as `employee`, attempt to navigate to `/(admin)/dashboard` — should be redirected.
5. Test Cloud Function execute access: as an `employee`, attempt to call `runPayroll` via SDK — should get 401.
6. Test cross-tenant isolation: log in as Company A employee, attempt to query Company B's `users` table — should get 0 rows.
7. Test user-specific isolation: log in as Employee X, attempt to read Employee Y's `payslips` row by ID — should get 401 (the row's RLS doesn't include X's user ID).
8. Test custom role: owner creates a "Treasurer" role with `manage_payroll` permission, assigns to an employee, employee attempts to call `runPayroll` — should succeed (function's execute access includes custom role via the team's roles[] array).

---

## Open questions for you (the user)

These are decisions I made that you may want to revisit:

1. **`/(admin-tabs)` vs `/(admin)` duplication**: The 4 admin-tabs screens are near-identical duplicates of 4 standalone admin screens. I recommended keeping `/(admin-tabs)` (with the bottom tab bar) and dropping the duplicates from `/(admin)`. Confirm?

2. **`manager` role in calendar.tsx**: The demo's `/(tabs)/calendar.tsx` hardcodes `USER_ROLE: UserRole = "manager" as UserRole`. The global `RoleContext` only declares `admin | hr | employee`. Should we add `manager` to the global context, OR keep the local hardcoded approach for now (with Phase 3 enforcing the manager role via Appwrite Team Role)?

3. **Demo data persistence**: The demo screens all use hardcoded mock data. Should the demo mode (accessible via `/demo`) keep using mock data (so it works without a backend), OR should it be removed entirely in Phase 3?

4. **Premium features gating**: I marked `skills_marketplace` and `advanced_analytics` as "premium" (default disabled even for 200+ teams). Should premium features require a paid plan (with Stripe integration), or should they just be opt-in for any company?

5. **Custom role permission enum additions**: I started with 15 permission keys. As we add more Cloud Functions or screens, we'll need more keys. Should this enum be configurable per company (owner can define new permission keys), or always platform-controlled (each new key requires a platform update)?

6. **Multi-language support**: The current demo is English-only. Do we need i18n (e.g. for HR teams in non-English-speaking companies)?

7. **Mobile-only or web too?**: The current build is React Native (Expo). Is there a planned web app, or is this mobile-only?

Let me know which of these to address before implementation starts.
