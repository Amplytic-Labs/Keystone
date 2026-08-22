# Phase 3 — Appwrite Multi-Tenant Architecture

> **Status**: Foundation complete. This file is the architecture overview + table inventory + Storage + Cloud Functions catalog. Detailed per-table schemas with columns, types (latest Appwrite types), table-level + row-level permissions are in [`05-tables-schema.md`](./05-tables-schema.md).
> **Sources**: Latest Appwrite docs (cached in `/home/z/my-project/research/extracted.txt`).
> **Prerequisite**: Read [`02a-role-architecture.md`](./02a-role-architecture.md) + [`02-flows.md`](./02-flows.md) first.

## Architecture at a glance

```
┌─────────────────────────────────────────────────────────────────────┐
│                        Appwrite Project (Keystone)                   │
│                                                                     │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────┐  ┌──────────────┐  │
│  │   Auth      │  │   TablesDB   │  │ Storage  │  │   Functions  │  │
│  │ (accounts)  │  │  (1 DB, 1    │  │ (5       │  │  (35 CFs)    │  │
│  │             │  │   table per  │  │ buckets) │  │              │  │
│  │             │  │   entity)    │  │          │  │              │  │
│  └─────────────┘  └──────────────┘  └──────────┘  └──────────────┘  │
│         ▲                ▲                ▲                ▲         │
│         │                │                │                │         │
│  ┌──────┴────────────────┴────────────────┴────────────────┴──────┐  │
│  │                        Teams (1 per company)                   │  │
│  │  Team ID = Company ID. Each team declares roles:               │  │
│  │  ['owner','administrator','hr','manager','employee',          │  │
│  │   ...custom roles invented by owner...]                       │  │
│  │                                                                │  │
│  │  Memberships carry roles[] — drives ALL RLS evaluations       │  │
│  └────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
```

## Multi-tenancy strategy

**One Appwrite Team per Company.** The team ID IS the company ID. This is the pattern explicitly recommended by Appwrite's own blog post on multi-tenancy:

> "The cleanest way to model multi-tenancy with Appwrite Teams is one team per tenant. All data belonging to that tenant gets team-based permissions. This eliminates the need for tenant ID columns in every table or row-level security policies."

### What this means in practice

- When `createCompany` runs, it creates a Team with `teamId = companyId` (a slug like "keystone-technologies" or an Appwrite-generated ID).
- Every TablesDB row in every company-scoped table has at least `Permission.read(Role.team(companyId))` to enforce tenant isolation.
- Sensitive rows further restrict to specific roles: `Permission.read(Role.team(companyId, 'hr'))`, etc.
- A user in Company A literally cannot query Company B's data — Appwrite returns an empty result set (not even an error, just no rows) because none of the rows match their team membership.

### Why we don't use "single DB + companyId column + RLS filter"

Two reasons:

1. Appwrite's RLS doesn't support "WHERE column = X" filters — it only supports permission roles (`Role.user`, `Role.team`, etc.). You'd need a separate Cloud Function to filter by companyId on every query, defeating the purpose of RLS.
2. Team-based RLS is automatic — every SDK call is filtered by Appwrite before results return. No way to leak data even on a developer mistake.

### Why we don't use "one database per tenant"

Appwrite Cloud limits the number of databases per project. Even if it didn't, managing 1000 databases per 1000 companies is operationally infeasible (migrations, schema changes, cross-tenant analytics). One database, one table per entity, team-based RLS is the cleanest pattern.

---

## Databases & Tables inventory

**One database**: `keystone_hrms` (the only database in the project).

**Tables** (35 total, grouped by module):

### Auth & tenant management (3 tables)

| Table | Purpose | Rows are company-scoped? |
|-------|---------|--------------------------|
| `companies` | Company master record (one row per company). | Yes (the row IS the company). |
| `users` | Employee profile data (one row per user, links to Appwrite Auth account + Team membership). | Yes (filtered by companyId). |
| `company_roles` | Custom roles invented by the owner (name, description, permission keys). | Yes. |

### Organization structure (3 tables)

| Table | Purpose |
|-------|---------|
| `departments` | Departments within a company. |
| `locations` | Office locations. |
| `holidays` | Company holidays (per year). |

### Employee management (6 tables)

| Table | Purpose |
|-------|---------|
| `employee_emergency_contacts` | Emergency contact info (separate from `users` for privacy). |
| `employment_history` | Job title / level / department changes over time (audit trail). |
| `onboarding_cases` | Active onboarding cases (one per new hire). |
| `onboarding_tasks` | Per-case task list (driven by onboarding template). |
| `offboarding_cases` | Active offboarding cases. |
| `offboarding_assets` | Per-case asset return checklist. |

### Leave management (4 tables)

| Table | Purpose |
|-------|---------|
| `leave_balances` | Per-user per-leave-type balance. |
| `leave_requests` | Leave requests (with reason split out for privacy — see `leave_request_reasons`). |
| `leave_request_reasons` | Sensitive reason text (separate table with stricter RLS). |
| `leave_types` | Leave type catalog (configurable per company). |

### Attendance & payroll (5 tables)

| Table | Purpose |
|-------|---------|
| `attendance_records` | Daily check-in/check-out records. |
| `payscale_config` | Company-level payroll settings (frequency, currency). |
| `pay_grades` | Pay grade definitions (G1-G8). |
| `salary_structures` | Per-department per-role salary ranges. |
| `payslips` | Generated payslip metadata (the PDF itself is in Storage). |
| `payroll_runs` | Payroll batch records. |
| `pay_components` | Earnings/deductions/benefits configuration. |
| `salary_changes` | Salary change requests (with approval workflow). |

### Recruitment (3 tables)

| Table | Purpose |
|-------|---------|
| `candidates` | Job candidates (not yet employees). |
| `candidate_stage_history` | Audit log of stage transitions. |
| `positions` | Open job positions. |

### Performance (4 tables)

| Table | Purpose |
|-------|---------|
| `performance_cycles` | Quarterly/annual review cycles. |
| `goals` | Goals/OKRs. |
| `key_results` | Key results under each goal. |
| `reviews` | Performance reviews. |

### Asset management (1 table)

| Table | Purpose |
|-------|---------|
| `assets` | IT equipment inventory. |

### Training (2 tables)

| Table | Purpose |
|-------|---------|
| `courses` | Training course catalog. |
| `training_sessions` | Scheduled live training sessions. |

### Employee self-service modules (7 tables)

| Table | Purpose |
|-------|---------|
| `announcements` | Company announcements. |
| `notifications` | Per-user in-app notifications. |
| `documents` | Document metadata (files in Storage). |
| `document_activity` | Document activity log (upload/sign/verify events). |
| `mood_checkins` | Wellness mood check-ins. |
| `wellness_challenges` | Wellness challenge progress per user. |
| `recognitions` | Peer-to-peer recognition feed. |

### Expenses / Travel / Helpdesk (3 tables)

| Table | Purpose |
|-------|---------|
| `expense_claims` | Expense reimbursement claims. |
| `travel_trips` | Business travel requests. |
| `tickets` | Helpdesk tickets. |

### Surveys & engagement (2 tables)

| Table | Purpose |
|-------|---------|
| `surveys` | Survey definitions. |
| `survey_responses` | Individual survey responses. |

### Benefits (2 tables)

| Table | Purpose |
|-------|---------|
| `benefit_enrollments` | Employee benefit enrollments. |
| `beneficiaries` | Dependents/beneficiaries per employee. |

### Skills marketplace (3 tables)

| Table | Purpose |
|-------|---------|
| `skills` | Skills per user (with endorsement counts). |
| `gigs` | Internal gig opportunities. |
| `mentors` | Mentor profiles. |

### Shifts (1 table)

| Table | Purpose |
|-------|---------|
| `shifts` | Shift schedule per employee per day. |

### System tables (3 tables)

| Table | Purpose |
|-------|---------|
| `audit_logs` | Audit trail of every sensitive action. |
| `company_preferences` | Feature flags + per-company config (Phase 4). |
| `feature_flags` | Catalog of all toggleable features (Phase 4). |

### Tables: **43 total**

(Initial estimate was 35; added 8 more while writing this for completeness: `employee_emergency_contacts`, `employment_history`, `leave_request_reasons`, `payroll_runs`, `pay_components`, `salary_changes`, `candidate_stage_history`, `performance_cycles`.)

---

## Storage buckets (5 buckets)

| Bucket ID | Purpose | `fileSecurity` | Default file permissions |
|-----------|---------|----------------|--------------------------|
| `company-logos` | Company logo uploads. | `false` (bucket-level) | `Permission.read(Role.any())` (publicly readable — logos are shown on payslips, public-facing pages). |
| `employee-documents` | NID, contracts, certifications, etc. | `true` (per-file) | Each upload sets: `read=[user(self), team(companyId, ['hr','administrator','owner'])]`, `update=[team(companyId, 'hr')]`, `delete=[team(companyId, 'owner')]`. |
| `candidate-resumes` | PDF resumes from `/(hr)/recruitment` AddCandidateDialog. | `true` | `read=[team(companyId, ['hr','administrator','owner'])]`, `update=[team(companyId, ['hr','administrator','owner'])]`, `delete=[team(companyId, ['hr','administrator','owner'])]`. |
| `expense-receipts` | Expense claim receipt photos. | `true` | `read=[user(self), team(companyId, ['manager','hr','administrator','owner'])]` (manager only if direct report), `update=[team(companyId, 'hr')]`, `delete=[team(companyId, 'owner')]`. |
| `payslips` | Generated payslip PDFs. | `true` | `read=[user(self), team(companyId, ['hr','administrator','owner'])]`, `update=[]` (immutable once generated), `delete=[team(companyId, 'owner')]`. |

### File upload strategy (client-side SDK)

The user said: "operations which are not much strict like upload a document like NID from client side using react native appwrite sdk".

→ Direct SDK uploads to the appropriate bucket, with per-file RLS set at upload time. The SDK call:

```js
import { Client, ID, Storage, Permission, Role } from 'react-native-appwrite';

const storage = new Storage(client);

await storage.createFile(
  'employee-documents',
  ID.unique(),
  fileObject,  // { name, type, size, data }
  [
    Permission.read(Role.user(currentUserId)),
    Permission.read(Role.team(companyId, ['hr', 'administrator', 'owner'])),
    Permission.update(Role.team(companyId, 'hr')),
    Permission.delete(Role.team(companyId, 'owner')),
  ]
);
```

After upload, a row is inserted into the `documents` table (TablesDB) recording the metadata. This split is because TablesDB queries can't return Storage file metadata — we need a separate row to search/filter/list documents.

### Sensitive operations (Cloud Function)

The user said: "for sensitive parts we will use cloud functions".

→ Operations like:
- `verifyDocument` — calls external KYC service, updates `documents.verification_status`.
- `generatePayslip` — renders PDF server-side so employees can't forge it.
- `runPayroll` — computes net pay for everyone.
- `changeSalary` / `promoteEmployee` / `changeEmploymentStatus` — sensitive employee changes with audit log.

These are Cloud Functions with restricted execute access (see Phase 2 Cloud Function matrix).

---

## Cloud Functions (35 total)

Already documented in [`02-flows.md`](./02-flows.md) Cloud Function inventory table. Summary by sensitivity:

- **Irreversible (owner/admin only)**: 4 — `processOffboarding`, `transferOwnership`, `deleteCompany`, `changeEmploymentStatus` (terminate variant).
- **Sensitive (HR/admin/owner)**: 11 — `createCompany`, `confirmEmployeeRegistration`, `approveEmployeeRegistration`, `approveLeave`, `addEmployee`, `changeSalary`, `promoteEmployee`, `transferOrDemote`, `runPayroll`, `initiateOffboarding`, `bulkImportEmployees`.
- **Approval workflows**: 3 — `approveExpense`, `approveTravel`, `advanceCandidate`.
- **Owner-only**: 3 — `createCustomRole`, `updateUserRoles`, `transferOwnership`, `deleteCompany`.
- **Self-service (employee)**: 10 — `notifyManager`, `recordAttendance`, `updateOwnProfile`, `giveRecognition`, `submitExpense`, `submitTravelRequest`, `createTicket`, `generatePayslip` (own), `applyLeave` (via direct write), `getEmployeePublicProfile`.
- **Read aggregations**: 4 — `getTeamAway`, `getHRReport`, `getAdvancedAnalytics`, `getCompanyFinancials`.

### Cloud Function runtime & deployment

- **Runtime**: Node.js 20 (latest LTS supported by Appwrite Cloud).
- **Entry point**: `src/main.js` exporting an async function `(req, res) => { ... }`.
- **Scopes** (per function, configured in Settings → Scopes): only the scopes needed for that function's work. e.g. `runPayroll` needs `payslips.write`, `payroll_runs.write`, `users.read`, `attendance_records.read`, `pay_components.read`, `notifications.write`. NOT `teams.write` or `company_roles.write` — least privilege.
- **Events** (triggers):
  - `databases.*.collections.users.documents.*.update` → triggers `recomputeLeaveBalances` when employment_status changes.
  - `databases.*.collections.leave_requests.documents.*.create` → triggers `notifyManager`.
  - `databases.*.collections.offboarding_cases.documents.*.update` → triggers `processOffboarding` when status flips to "ready_to_finalize".
- **Schedules**:
  - `0 0 1 * *` (1st of every month at midnight) → `autoAccrueLeave` (adds monthly leave accrual to all active employees).
  - `0 9 * * 1-5` (9 AM weekdays) → `sendPendingReminderEmails` (reminds approvers of pending requests > 3 days old).
  - `0 0 * * *` (midnight daily) → `revokeAccessForTerminated` (removes Team membership for users past their `last_working_date`).

---

## Permission model — recap

(See [`02a-role-architecture.md`](./02a-role-architecture.md) for the full role architecture. This is just a recap so this file is self-contained.)

| Role | Source | Powers |
|------|--------|--------|
| `owner` | Built-in Appwrite Team Role (prefixed) | Full control of company. |
| `administrator` | Prefixed custom role (always present) | Everything except custom role mgmt + company delete + transfer ownership + Phase 4 feature selection. |
| `hr` | Default role | Employee CRUD, payroll, recruitment, onboarding, performance, assets, reports. |
| `manager` | Default role | See direct reports' data, approve their leave, rate their KRs. |
| `employee` | Default role | Self-service only. |
| `<custom>` | Owner-invented | Permissions from the fixed permission key enum. |

Levels (L0 Intern → L11 CEO) are stored on `users.level` (integer), NOT as Appwrite Team Roles. They're for org chart + approval routing + UI hints, not for permission gating.

---

## Detailed table schemas — where to find them

Each table's full schema (columns, types, table-level + row-level permissions) is documented in [`05-tables-schema.md`](./05-tables-schema.md). That file is the authoritative reference for:

- Every column with its Appwrite type (using the latest type names from Appwrite Cloud 2026).
- Table-level permissions (set on the table itself — usually `create` only, with RLS enabled).
- Row-level permissions (the `[read, update, delete]` array applied to each row on creation).
- Indexes (Appwrite supports indexes on TablesDB tables for query performance).
- Relationships (how tables reference each other — Appwrite TablesDB doesn't enforce FKs, so relationships are by convention via `$id` columns).

### Appwrite column types (latest, as of 2026)

From the latest docs, TablesDB supports these column types:

| Appwrite type | Notes |
|---------------|-------|
| `string` | Up to 1,073,741,824 bytes (1 MB default, but you can configure size). |
| `integer` | 64-bit signed integer. |
| `bigint` | 128-bit integer (for very large numbers). |
| `float` | 64-bit IEEE 754 floating point. |
| `boolean` | true / false. |
| `datetime` | ISO 8601 timestamp. |
| `email` | String with email validation. |
| `ip` | String with IPv4/IPv6 validation. |
| `url` | String with URL validation. |
| `enum` | One of a fixed set of string values. |
| `relationship` | One-to-many or many-to-one relationship to another table's rows. Can be `belongsTo`, `hasMany`, or `manyToMany`. |
| `json` | JSON object/array. |

All `05-tables-schema.md` schemas use these exact type names.

---

## Critical security properties of this architecture

1. **Tenant isolation is automatic** — every company-scoped row has `Permission.read(Role.team(companyId))`. A user in Company A cannot query Company B's data — Appwrite returns no rows.

2. **Role-based access is enforced at the data layer** — sensitive rows have `Permission.read(Role.team(companyId, 'hr'))`. Even if a frontend bug shows the data to an employee, the SDK call returns no rows.

3. **User-specific data is enforced via `Role.user(userId)`** — payslips, leave requests, attendance records, mood checkins, etc. Each row's RLS includes the owning user's ID, so colleagues can't see each other's data.

4. **Cloud Function execute access is the hard gate for sensitive operations** — even if someone reverse-engineers the API and calls `runPayroll()` from a script, Appwrite checks the caller's team roles before the function runs. An employee's call is rejected with 401.

5. **Audit trail is complete** — every sensitive operation writes to `audit_logs` table (which itself has RLS = `read=[team(companyId, ['administrator', 'owner'])]` so only admins can read the audit log; HR cannot).

6. **No backdoors**:
   - No "super-admin" role that can read all companies — Appwrite Teams are isolated by design.
   - No Cloud Function has `Role.any()` execute access.
   - No table has `Permission.read(Role.any())` (except `feature_flags` catalog and `company-logos` bucket).
   - Custom permission keys are a fixed enum — owners can't invent arbitrary permission strings.

7. **Defense in depth**:
   - UI gates hide buttons based on `RoleContext`.
   - SDK RLS rejects unauthorized reads/writes.
   - Cloud Function execute access rejects unauthorized calls.
   - Cloud Function internal logic does additional checks (e.g. "manager can approve leave only for direct reports").
   - Audit log captures every sensitive action.

---

## What's next

The detailed table schemas live in [`05-tables-schema.md`](./05-tables-schema.md). After that:

- [`04-owner-feature-selection.md`](./04-owner-feature-selection.md) — Phase 4: the new owner feature-selection screen + how it gates which screens are visible.
