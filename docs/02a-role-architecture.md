# Phase 2a — Role Architecture & Permission Model

> **Status**: Foundation for Phase 2 (user flows). All flows in `02-flows.md` reference roles defined here.
> **Goal**: Design a flexible role model that scales from a 5-person startup to a 500+ enterprise, supports custom owner-invented roles, enforces Cloud Function execution isolation, and uses Appwrite Teams + Roles + TablesDB RLS + Storage permissions correctly.
> **Sources**: Latest Appwrite docs (cached in `/home/z/my-project/research/extracted.txt`).

## Design principles (from your requirements)

1. **Level-hierarchy based, not title-based.** Roles are Intern → Junior → Mid → Senior → Lead → Manager → Director → VP → C-Level → CEO. NOT Developer/Engineer/QA. The level is the rank/seniority.
2. **Small teams can't have 12 roles.** A 5-person team might only use 2-3 levels. The owner picks which levels to enable for their company — this is part of Phase 4 (feature selection).
3. **Owner can invent custom roles** (e.g. "Treasurer", "Compliance Officer", "Culture Champion") and grant them special permissions. These custom roles are stored in a `company_roles` table and become valid team roles in Appwrite.
4. **Two prefixed special roles** are reserved and cannot be deleted or renamed: `owner` and `administrator`. These are the only roles with company-level admin powers.
5. **Cloud Function execution is role-gated** at the Appwrite level — an employee literally cannot call `promoteToHR()` because the function's execute access doesn't include their role. No additional auth check needed inside the function.
6. **Permissions are layered**: tenant isolation (team-level) → functional role (team-role-level) → user-specific (user-ID-level) → custom permission overrides (column-level on user record).

---

## The four permission layers

| Layer | Purpose | Enforced by | Example |
|-------|---------|--------------|---------|
| 1. **Tenant isolation** | Company A users cannot see Company B's data, ever. | Appwrite Team membership + `Permission.read(Role.team(companyId))` on every row. | Employee in Company A cannot query Company B's employees table. |
| 2. **Functional role** | Who inside the company can do what (HR can manage employees, employees can't). | Appwrite Team Roles + `Permission.read(Role.team(companyId, 'hr'))` on sensitive rows. | An employee cannot read another employee's salary row. |
| 3. **User-specific** | The owner of a record (and only them) can read/edit it. | `Permission.read(Role.user(userId))` on individual rows. | An employee reads their own payslip; cannot see colleague's payslip. |
| 4. **Custom permission overrides** | Owner grants a specific user a special power (e.g. "view all salaries") without changing their role. | `custom_permissions` array column on user record + checked by Cloud Functions / UI gates. | Owner grants Sarah the `view_all_salaries` permission; the `listSalaries` Cloud Function checks the array before returning data. |

**All four layers must be enforced.** Skipping any layer creates a backdoor. The data layer (Appwrite RLS) enforces layers 1-3. Cloud Functions enforce layer 4 inside their business logic.

---

## Prefixed special roles (always present, cannot be deleted)

These two roles are reserved by the platform and cannot be renamed, deleted, or duplicated:

### 1. `owner`

- **Auto-assigned** to the company founder when the company Team is created.
- **Powers**:
  - Invite / remove any member from the company Team.
  - Create / rename / delete custom roles.
  - Grant any custom permission to any user.
  - Configure the feature set (Phase 4).
  - Configure payscale, company settings, policies, holidays.
  - Execute every Cloud Function (including `deleteCompany`, `transferOwnership`).
  - Read every row in the company (full visibility).
- **Appwrite mechanic**: Built-in Team Role. Only `owner` can invite/remove members per Appwrite's hard rule.
- **Can there be multiple owners?** Yes — the original owner can promote other members to `owner` role (e.g. co-founders). All owners have identical powers.

### 2. `administrator`

- **Owner-delegated elevated role** for trusted people who manage IT / company-level admin without owning the company (e.g. an IT lead, a company secretary).
- **Powers** (slightly less than `owner`):
  - Invite / remove any member (same as owner).
  - Configure company settings, locations, holidays, departments.
  - Configure payscale, deductions, benefits.
  - Run payroll, generate reports.
  - **Cannot**: create / delete custom roles, transfer company ownership, delete the company, change the feature set (Phase 4 — that's owner-only).
- **Use case**: A 200-person company where the CEO (owner) doesn't want to personally configure payscale. They make the Head of Operations an `administrator`. The Head of Ops can do everything except dissolve the company.

---

## Default functional roles (always available, can be enabled/disabled per company)

These 3 roles exist in every company by default. Whether they're actively used depends on the company's team size (Phase 4):

| Role | Powers | Typical headcount to enable |
|------|--------|------------------------------|
| `hr` | Manage employees (CRUD), approve leave, run payroll, manage recruitment / onboarding / training / performance reviews / assets / reports. **Cannot** configure payscale or company settings (admin/owner only). | ≥ 11 people (small teams share HR duties with the owner/administrator). |
| `manager` | See direct reports' data (their leave, performance, attendance, documents), approve their leave, rate their KRs in performance reviews, give recognition. **Cannot** see peers' or manager's data. | ≥ 11 people (a 5-person team has only 1 manager — the owner). |
| `employee` | Self-service only: see own profile, own leave balance, own payslips, own documents, own wellness / recognition / time-off. Cannot see anyone else's data. | Always enabled (default for every member). |

A user can hold multiple roles simultaneously. For example, the Head of Engineering might be `manager` (for their team) + `hr` (if they also handle HR duties in a small company). They get the union of permissions.

---

## Level hierarchy (NOT Appwrite Team Roles)

Levels are a **soft hierarchy** stored on the user record, used for UI logic and approval routing. They are NOT used for Appwrite permission strings (that's what team roles are for).

### Why separate levels from roles?

- Appwrite Team Roles are limited and meant for permission grouping.
- Levels are about the org chart and approval routing — they're data, not permissions.
- A Level 7 Director in Engineering and a Level 7 Director in HR have the same level but different functional roles.
- Levels let us compute "who reports to whom", "who can approve whose leave" (manager must be ≥ 1 level above employee), "who appears above whom in the org chart", etc.

### Standard level ladder (12 rungs)

| Level | Title | Typical scope | Example |
|-------|-------|---------------|---------|
| L0 | Intern | Temporary, learning role | Summer intern |
| L1 | Junior | Entry-level individual contributor | Junior developer, junior analyst |
| L2 | Mid-Level | Experienced IC | Mid developer, mid designer |
| L3 | Senior | Senior IC, owns complex work | Senior developer, senior designer |
| L4 | Lead | Tech lead / team lead, mentors juniors | Engineering lead, design lead |
| L5 | Manager | People-manager, leads a small team | Engineering manager, product manager |
| L6 | Senior Manager | Manages managers or a larger team | Senior engineering manager |
| L7 | Director | Leads a department | Director of engineering, director of product |
| L8 | Senior Director | Leads multiple departments or a large function | Senior director of engineering |
| L9 | VP | Executive leader of a function | VP of engineering, VP of sales |
| L10 | C-Level | C-suite, reports to CEO | CFO, CTO, COO, CMO |
| L11 | CEO | Top of the company | CEO |

### Small-team flexibility (the "5-person team" case)

For a 5-person team, the owner picks a **reduced level ladder** during company setup (Phase 4 feature-selection). Suggested defaults by team size:

| Company size | Suggested enabled levels | Why |
|--------------|---------------------------|-----|
| 1-10 people | L0 Intern · L3 Senior · L5 Manager · L11 CEO | 4 levels is enough; owner usually acts as CEO + Manager + HR. |
| 11-50 people | L0 · L2 · L3 · L4 · L5 · L7 · L11 | 7 levels — adds Mid, Lead, Director. |
| 51-200 people | L0 · L1 · L2 · L3 · L4 · L5 · L6 · L7 · L9 · L11 | 10 levels — adds Junior and Senior Manager, VP. |
| 200+ people | All 12 levels | Full hierarchy. |

**The owner can override these defaults** — they can enable or disable any level via the Phase 4 feature-selection screen. A 30-person startup might decide they want the full 12-level ladder because they're growing fast.

### How levels interact with permissions

Levels **do NOT directly grant any permission**. They're used for:

- **Approval routing**: Leave requests route to the user's manager (the lowest-level `manager`-role user above them in the org chart). Salary changes route to HR + a user with level ≥ L5.
- **Org chart rendering**: The org chart screen groups users by their `reports_to` field (which is a user ID), not by level. But the level determines vertical position.
- **UI hints**: The profile screen shows "Senior Engineer · Engineering Team" — "Senior" comes from the level label, "Engineer" is the job title (free-text on user record).
- **Feature gating**: Some advanced screens (advanced-analytics, offboarding) might require level ≥ L5 to even see the menu item — this is a UI hint, not a hard gate. The hard gate is still the Appwrite RLS rule.

---

## Custom roles (owner-invented)

The owner can create custom roles at any time (via `/(admin)/company-settings` → Roles tab, which we'll add as a Phase 4 enhancement).

### What is a custom role?

- A named permission group the owner defines (e.g. `"treasurer"`, `"compliance_officer"`, `"culture_champion"`, `"travel_approver"`).
- Stored as a row in the `company_roles` table: `{ companyId, roleId, name, description, permissions: string[] }`.
- The role string becomes a valid team role for that company's Team — Appwrite allows any string.
- The owner assigns the role to one or more users via `updateMembership({ teamId: companyId, membershipId, roles: [...existing, customRole] })`.

### How custom roles get their powers

Each custom role declares a list of **permission keys** (strings). These keys are checked in two places:

1. **UI gates**: When rendering a button / menu item, the frontend checks `user.customRolePermissions.includes('approve_travel_unlimited')` to decide whether to show it.
2. **Cloud Functions**: Before performing a sensitive action, the function reads the calling user's `permissions` array (joined from all their roles) and rejects if the required permission is missing.

The list of valid permission keys is a **fixed enum** defined by the platform. The owner can only pick from this enum when configuring a custom role — they can't invent arbitrary permission strings (which would be a security hole).

### Example: a custom "Treasurer" role

The owner of a 50-person company creates a custom role called "Treasurer" with permissions:
- `approve_expense_unlimited`
- `view_company_financials`
- `manage_payroll`

Then assigns it to the company's accountant (who already has the `employee` role). The accountant can now:
- Approve any expense claim (UI gate on the Approve button in `/(advanced)/expenses`).
- See the financial dashboard (Cloud Function `getCompanyFinancials` checks `view_company_financials` permission).
- Run payroll (Cloud Function `runPayroll` execute access requires `hr` OR `administrator` OR `owner` OR a custom role with `manage_payroll` permission — this is checked by including the custom role in the function's execute access).

### The full permission key enum (initial set, extensible)

| Permission key | What it grants |
|----------------|----------------|
| `manage_employees` | CRUD on employees in the company (overlaps with `hr` role; used for non-HR people who help with onboarding). |
| `manage_payroll` | Run payroll, generate payslips, edit pay components. |
| `view_all_salaries` | See every employee's salary row (overlaps with `hr` + `administrator` + `owner`). |
| `approve_leave_subordinates` | Approve/reject leave for direct reports (overlaps with `manager`). |
| `approve_leave_anyone` | Approve/reject leave for anyone in the company. |
| `approve_expense_unlimited` | Approve expense claims of any amount. |
| `approve_expense_up_to_N` | Approve expense claims up to N dollars (with N configurable on the role). |
| `approve_travel_unlimited` | Approve travel requests of any amount. |
| `view_company_financials` | See the advanced analytics dashboard + financial reports. |
| `manage_offboarding` | Initiate and process offboarding cases. |
| `manage_recruitment` | Add candidates, advance them through pipeline, make offers. |
| `view_audit_logs` | Read the audit_logs table. |
| `manage_custom_roles` | Create / edit / delete custom roles (usually `owner` only, but can be delegated). |
| `manage_company_settings` | Edit the company-settings tabs (locations, holidays, policies, departments). |

These are the **only** valid permission keys. Adding a new one requires a platform update (a new screen / Cloud Function that uses it).

---

## User record schema (the join of all layers)

The `users` table in TablesDB will have these columns (full schema in Phase 3, abbreviated here for context):

| Column | Type | Purpose |
|--------|------|---------|
| `$id` | string (Appwrite row ID) | User's unique ID — also their Appwrite account ID. |
| `email` | email | Login email. |
| `full_name` | string | Display name. |
| `avatar_url` | url | Profile picture (Storage bucket). |
| `company_id` | string (relation to `companies` table) | The company Team ID. Used for tenant filtering. (Redundant with team membership, but speeds up queries.) |
| `job_title` | string | Free-text job title (e.g. "Senior React Engineer"). NOT used for permissions. |
| `level` | integer (0-11) | Level hierarchy (Intern → CEO). See above. |
| `reports_to` | string (user ID, nullable) | The user's direct manager. Drives approval routing + org chart. |
| `department_id` | string (relation to `departments`) | The department this user belongs to. |
| `employment_type` | enum (full_time, part_time, contract, intern) | Employment type. |
| `employment_status` | enum (active, probation, notice_period, inactive, terminated) | Status. Drives which screens are visible. |
| `join_date` | datetime | When the user joined. |
| `custom_permissions` | string[] (array of permission keys) | Direct grants that bypass role (e.g. owner grants Sarah `view_all_salaries` without making her HR). Empty by default. |
| `phone`, `location`, `emergency_contact_name`, `emergency_contact_phone` | string | Personal info fields. |

The user's **functional roles** (`hr`, `manager`, `employee`, plus any custom roles) are stored on their **Appwrite Team Membership** record, NOT on the `users` table. This is because Appwrite's permission system reads roles from the membership, not from a custom column. The frontend loads the user's membership via `teams.listMemberships({ teamId: companyId, userId })` and reads the `roles[]` array.

---

## Cloud Function execution matrix

Each Cloud Function declares its **execute access** as a list of `(teamId, roles[])` pairs. The matrix below shows which roles can execute which functions.

| Cloud Function | Execute access (roles) | Why |
|----------------|------------------------|-----|
| `createCompany` | `Role.users()` (any authenticated user, since no team exists yet) | Pre-tenant — anyone can register a new company. |
| `inviteEmployee` | `Role.team(companyId, ['owner', 'administrator', 'hr'])` | Only owner/admin/HR can invite new members. |
| `removeEmployee` | `Role.team(companyId, ['owner', 'administrator'])` | Removal is sensitive — HR cannot remove employees. |
| `promoteToHR` | `Role.team(companyId, ['owner', 'administrator'])` | **The exact case you mentioned** — an employee cannot execute the function that promotes someone to HR. Enforced by Appwrite before the function runs. |
| `changeSalary` | `Role.team(companyId, ['owner', 'administrator', 'hr'])` + inside-function check that caller has `manage_payroll` OR `view_all_salaries` if they're a custom role | Salary changes are sensitive. |
| `runPayroll` | `Role.team(companyId, ['owner', 'administrator', 'hr'])` + inside-function check for `manage_payroll` permission on custom roles | Payroll computation is server-side only. |
| `generatePayslip` | `Role.team(companyId, ['owner', 'administrator', 'hr'])` OR `Role.user(targetUserId)` for self-download | An employee can download their OWN payslip (server checks `targetUserId === callingUserId`), but HR can download anyone's. |
| `approveLeave` | `Role.team(companyId, ['owner', 'administrator', 'hr', 'manager'])` + inside-function check that the calling manager is in the approval chain of the requesting employee | Manager can only approve their own reports' leave. |
| `initiateOffboarding` | `Role.team(companyId, ['owner', 'administrator', 'hr'])` + custom role with `manage_offboarding` permission | Offboarding is sensitive (revokes access, computes final pay). |
| `processOffboarding` (finalize) | `Role.team(companyId, ['owner', 'administrator'])` | The actual irreversible step — owner/admin only. |
| `uploadDocument` | `Role.team(companyId)` (any company member) | Anyone in the company can upload a doc — but the file gets per-file RLS, so only HR + owner + the employee themselves can read it. |
| `verifyDocument` | `Role.team(companyId, ['owner', 'administrator', 'hr'])` | Verification is HR-only. |
| `createCustomRole` | `Role.team(companyId, ['owner'])` + custom role with `manage_custom_roles` permission | Owner-only by default; can be delegated via the permission. |
| `deleteCompany` | `Role.team(companyId, ['owner'])` | Owner-only, irreversible. |
| `transferOwnership` | `Role.team(companyId, ['owner'])` | Owner-only. Promotes another member to owner. |
| `getCompanyFinancials` | `Role.team(companyId, ['owner', 'administrator'])` + custom role with `view_company_financials` permission | Financial dashboards are restricted. |
| `applyLeave` | `Role.team(companyId, 'employee')` (default role — every member has it) | Any employee can apply for their own leave. |
| `submitExpense` | `Role.team(companyId)` | Any employee can submit their own expense. |
| `approveExpense` | `Role.team(companyId, ['owner', 'administrator', 'hr', 'manager'])` + inside-function check for `approve_expense_unlimited` OR `approve_expense_up_to_N` custom permission | Approval chain. |
| `submitMoodCheckIn` | `Role.team(companyId, 'employee')` | Self-service. |
| `giveRecognition` | `Role.team(companyId, 'employee')` | Self-service. |
| `createAnnouncement` | `Role.team(companyId, ['owner', 'administrator', 'hr'])` | Announcements are company-wide → restricted. |
| `bulkImportEmployees` | `Role.team(companyId, ['owner', 'administrator'])` | Bulk import can create many accounts at once. |

### Critical pattern: "employee cannot execute promoteToHR"

```js
// Appwrite Console: function settings → Execute access
Permission.execute(Role.team(companyId, ['owner', 'administrator']))
```

When an employee (with only the `employee` role) calls:

```js
functions.createExecution('promoteToHR', { targetUserId, newRoles: ['hr'] });
```

Appwrite **rejects the request with 401 before the function even runs**. No additional auth code needed inside the function. This is the strongest possible enforcement — it's at the platform layer.

If the function does need additional inside checks (e.g. "an `administrator` can promote to `hr` but only `owner` can promote to `administrator`), the function reads the calling user's roles from the request context and enforces the additional rule. But the basic "employee can't call this" is handled by execute access.

---

## How the frontend resolves a user's effective permissions

When the app boots (after login), the frontend loads:

1. The user's `account.get()` — gets `userId`, `email`, etc.
2. The user's `teams.list()` — gets all teams they're a member of (in our case, exactly one: their company).
3. For the company team, the user's `roles[]` array — `[employee, manager]` for example.
4. The user's `users` table row — gets `level`, `reports_to`, `custom_permissions[]`, `employment_status`, etc.
5. The company's `company_roles` table (filtered by `companyId`) — gets the definitions of any custom roles the user has, including their `permissions[]` arrays.

The frontend then computes the **effective permission set** as:

```
effective_permissions =
    base_permissions_for_role('employee')        // always present
  ∪ base_permissions_for_role('manager')        // if user has 'manager' role
  ∪ base_permissions_for_role('hr')              // if user has 'hr' role
  ∪ base_permissions_for_role('administrator')   // if user has 'administrator' role
  ∪ base_permissions_for_role('owner')          // if user has 'owner' role
  ∪ permissions_from_custom_roles                // for each custom role the user has
  ∪ user.custom_permissions                      // direct grants
```

This effective permission set is cached in React context (`RoleContext` enhanced) and used by every screen to:
- Hide/show menu items, buttons, FABs.
- Disable "Submit"/"Approve" buttons when the user lacks the permission.
- Route to a 404 page if the user navigates to a screen they can't access.

**But the frontend check is only UX.** The real enforcement is at:
- **Appwrite TablesDB RLS** — for direct SDK reads/writes.
- **Cloud Function execute access** — for sensitive operations.
- **Cloud Function internal logic** — for fine-grained checks (e.g. "manager can approve leave only for their direct reports").

This is the **defense-in-depth** model: even if someone bypasses the UI and calls the SDK directly, the data layer rejects them.

---

## Permission matrix by role × action (summary)

This is the **operational** view — what each role can do. Each "✓" maps to either an Appwrite RLS rule, a Cloud Function execute access grant, or an inside-function check.

| Action | owner | administrator | hr | manager | employee | custom role with `manage_payroll` |
|--------|:-----:|:--------------:|:--:|:-------:|:--------:|:--------------------------------:|
| Read own profile | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Read colleague's profile (basic info) | ✓ | ✓ | ✓ | ✓ (direct reports only) | ✗ | ✗ |
| Read colleague's salary | ✓ | ✓ | ✓ | ✗ | ✗ | ✓ (if has `view_all_salaries`) |
| Apply for own leave | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Approve own reports' leave | ✓ | ✓ | ✓ | ✓ | ✗ | ✗ |
| Approve anyone's leave | ✓ | ✓ | ✓ | ✗ | ✗ | ✓ (if has `approve_leave_anyone`) |
| Submit expense claim | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Approve expense (any amount) | ✓ | ✓ | ✓ | ✗ | ✗ | ✓ (if has `approve_expense_unlimited`) |
| Run payroll | ✓ | ✓ | ✓ | ✗ | ✗ | ✓ (if has `manage_payroll`) |
| Generate payslip (self) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Generate payslip (anyone) | ✓ | ✓ | ✓ | ✗ | ✗ | ✗ |
| Add employee | ✓ | ✓ | ✓ | ✗ | ✗ | ✗ |
| Remove employee | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ |
| Promote to HR | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ |
| Promote to administrator | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ |
| Create custom role | ✓ | ✗ | ✗ | ✗ | ✗ | ✓ (if has `manage_custom_roles`) |
| Configure company settings | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ |
| Configure payscale | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ |
| Configure feature set (Phase 4) | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ |
| View advanced analytics | ✓ | ✓ | ✓ | ✗ | ✗ | ✓ (if has `view_company_financials`) |
| Initiate offboarding | ✓ | ✓ | ✓ | ✗ | ✗ | ✓ (if has `manage_offboarding`) |
| Finalize offboarding | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ |
| Upload document (own) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Verify document | ✓ | ✓ | ✓ | ✗ | ✗ | ✗ |
| Create announcement | ✓ | ✓ | ✓ | ✗ | ✗ | ✗ |
| Delete company | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ |

This matrix is the source-of-truth that Phase 2 (flows) and Phase 3 (RLS rules + Cloud Functions) will reference.

---

## What this means for Phase 2 (user flows)

For each user flow documented in `02-flows.md`, I'll annotate:

1. **Who can perform it** — the minimum role(s) required, citing this matrix.
2. **What data is read/written at each step** — so Phase 3 can map it to a table.
3. **Backend path** — direct TablesDB write (client-side OK with RLS) OR Cloud Function (sensitive).
4. **Permission enforcement points** — where each layer (1-4) kicks in.

This makes Phase 2 directly feed Phase 3 — every flow becomes either a Cloud Function spec or a TablesDB CRUD pattern with documented RLS rules.
