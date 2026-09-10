# Schema Migration — Changes Required

> **Status**: Living document. Generated after auditing the existing Appwrite tables (from `scripts/schema.json`) against all architectural decisions made in `10-implementation-plan.md` (Screens 1–27).
> **Date**: 2026-09-05
> **Database ID**: `69930d6100289effdb90`
> **Project ID**: `698a0975000d2b5a47df`

---

## Summary

| Action | Count | Status |
|---|---|---|
| Tables to MODIFY (add/remove columns) | 12 | ✅ Done |
| Tables to DELETE entirely | 4 | ✅ Done (company_roles, employee_emergency_contacts, approved_leaves deleted; leave_request_reasons never existed) |
| Tables to CREATE (new) | 6 | ✅ Done (all 6 created with all attributes) |
| Columns to ADD | ~25 | ✅ Done |
| Columns to REMOVE | ~19 | ✅ Done |

**Final table count**: 60 tables (was 57, added 6 new, deleted 3 obsolete: company_roles, employee_emergency_contacts, approved_leaves).

---

## A. Tables to MODIFY (add columns)

### 1. `companies` — ADD 7 columns

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `plan_tier` | enum | yes | `free` | Values: `free`, `starter`, `pro`, `enterprise` |
| `plan_status` | enum | yes | `active` | Values: `trial`, `active`, `past_due`, `cancelled`, `trial_pending_sales` |
| `employee_cap` | integer | yes | `5` | Denormalized from plan_tier (5/50/200/500) |
| `storage_cap_bytes` | integer | yes | `104857600` | 100MB for Free. Denormalized from plan_tier |
| `storage_used_bytes` | integer | yes | `0` | Updated on each file upload + nightly reconciliation |
| `owner_pending_email` | varchar(255) | no | null | If owner was designated but hasn't accepted yet |
| `setup_status` | enum | yes | `pending` | Values: `pending`, `complete` |
| `setup_completed_at` | datetime | no | null | When the setup wizard was completed |

**Already has**: `owner_user_id`, `name`, `industry`, `size`, `country`, `created_at`, `updated_at`, etc.

---

### 2. `users` — REMOVE 10 columns, ADD 0

**REMOVE these columns** (sensitive data belongs in `users_sensitive` only):

| Column to remove | Reason |
|---|---|
| `salary` | Moved to `users_sensitive` |
| `salary_grade` | Moved to `users_sensitive` (renamed `pay_grade_id`) |
| `salary_currency` | Moved to `users_sensitive` (renamed `pay_currency`) |
| `phone` | Moved to `users_sensitive` |
| `location` | Moved to `users_sensitive` (renamed `address`) |
| `emergency_contact_name` | Moved to `users_sensitive` |
| `emergency_contact_phone` | Moved to `users_sensitive` |
| `custom_permissions` | Removed — we removed custom roles + permissions |
| `recognition_points_given` | Denormalized — compute on demand from `recognitions` table |
| `recognition_points_received` | Denormalized — compute on demand |
| `wellness_score` | Denormalized — compute on demand from `mood_checkins` |
| `wellness_streak_days` | Denormalized — compute on demand |

**Already has** (keep): `email`, `full_name`, `avatar_file_id`, `company_id`, `job_title`, `level`, `reports_to`, `department_id`, `location_id`, `employment_type`, `employment_status`, `join_date`, `exit_date`, `created_at`, `updated_at`

---

### 3. `users_sensitive` — REMOVE 4 columns, ADD 2 columns

**REMOVE**:

| Column to remove | Reason |
|---|---|
| `custom_permissions` | Removed — we removed custom roles |
| `recognition_points_given` | Denormalized — compute on demand |
| `recognition_points_received` | Denormalized — compute on demand |
| `wellness_score` | Denormalized — compute on demand |
| `wellness_streak_days` | Denormalized — compute on demand |

**ADD**:

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `pay_currency` | varchar(3) | yes | `USD` | ISO 4217 currency code for this employee's salary |
| `pay_grade_id` | relationship → `pay_grades` | no | null | The pay grade this employee is on |

**Already has** (keep): `user_id`, `company_id`, `salary`, `salary_grade`, `salary_currency`, `phone`, `address`, `emergency_contact_name`, `emergency_contact_phone`, `emergency_contact_relation`, `created_at`, `updated_at`

> **Note**: `salary_currency` already exists on `users_sensitive` — rename it to `pay_currency` OR keep the existing name. Either way, it's the employee's payment currency.

---

### 4. `pay_grades` — ADD 3 columns

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `currency` | varchar(3) | yes | `USD` | ISO 4217 — multi-currency support |
| `department_id` | relationship → `departments` | no | null | If set, grade is dept-specific. If null, company-wide. |
| `role_name` | varchar(100) | no | null | The role this grade applies to (e.g. "Senior Engineer") |

**Also**: change `min_salary` and `max_salary` to store in **cents** (integer), not dollars (float). If they're currently float, we need to migrate the values (multiply by 100).

**Already has**: `company_id`, `grade_code`, `name`, `min_salary`, `max_salary`, `employee_count`, `sort_order`, `created_at`

---

### 5. `payscale_config` — RENAME 1 column

| Action | Column | Notes |
|---|---|---|
| RENAME | `currency` → `default_currency` | It's the company's default currency, not the only currency. Multi-currency support means individual pay grades can have different currencies. |

**Already has**: `company_id`, `pay_frequency`, `currency` (rename to `default_currency`), `first_pay_date`, `auto_approval_threshold`, `setup_payscale_later`, `created_at`

---

### 6. `payroll_runs` — ADD 1 column

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `currency` | varchar(3) | yes | `USD` | ISO 4217 — payroll runs are per-currency. Only employees with matching `pay_currency` are included. |

**Already has**: `company_id`, `pay_period_start`, `pay_period_end`, `pay_date`, `status`, `total_employees`, `total_gross`, `total_net`, `initiated_by`, `completed_at`, `created_at`

---

### 7. `announcements` — REMOVE 3 columns, ADD 2 columns

**REMOVE** (we removed bookmarks, likes, comments per Q14.1):

| Column to remove | Reason |
|---|---|
| `is_bookmarked_by` | Removed bookmarks |
| `like_count` | Removed likes |
| `comment_count` | Removed comments |

**ADD**:

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `pinned_at` | datetime | no | null | When the announcement was globally pinned |
| `pinned_by` | varchar(36) | no | null | userId of who pinned it (HR/admin/owner) |

**Already has**: `company_id`, `title`, `body`, `excerpt`, `category`, `is_pinned`, `author_user_id`, `published_at`, `created_at`

---

### 8. `onboarding_templates` — ADD 2 columns

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `target_role_category` | enum | yes | `all` | Values: `all`, `technical`, `customer_facing`, `leadership`, `administrative`, `intern`, `custom` |
| `automation_rules` | longtext | no | null | JSON array of automation rules (trigger, condition, action) |

**Already has**: `company_id`, `name`, `description`, `target_departments`, `duration_days`, `pre_boarding_enabled`, `is_active`, `used_count`, `created_at`

> **Note**: `target_departments` field may be unnecessary now (templates are role-based, not dept-based). Consider removing it. Or keep it for optional department filtering.

---

### 9. `onboarding_cases` — ADD 1 column

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `progress_percent` | integer | yes | `0` | Computed: `completed_tasks_count / total_tasks_count * 100` |

**Already has**: `company_id`, `user_id`, `template_id`, `start_date`, `current_day`, `total_days`, `completed_tasks_count`, `total_tasks_count`, `status`, `completed_at`, `created_at`

---

### 10. `onboarding_tasks` — ADD 3 columns

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `due_date` | datetime | no | null | Computed from task phase + employee's start_date |
| `assigned_to_role` | varchar(50) | no | null | Who should complete it: `employee`, `hr`, `it`, `manager` |
| `completed_by` | varchar(36) | no | null | userId of who actually completed it (could be the manager on behalf of the employee) |

**Already has**: `case_id`, `company_id`, `user_id`, `template_task_id`, `phase`, `title`, `description`, `is_required`, `status`, `assigned_to`, `completed_at`, `sort_order`, `created_at`

---

### 11. `leave_requests` — ADD 2 columns

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `approver_user_id` | varchar(36) | no | null | The userId of the employee's direct manager — for fast querying of "what do I need to approve?" |
| `reason` | varchar(500) | no | null | The employee's reason for the leave request (we decided to keep on this table, NOT split into separate table) |

**Already has**: `company_id`, `user_id`, `leave_type_id`, `start_date`, `end_date`, `is_half_day`, `total_days`, `status`, `approved_by`, `approved_at`, `rejection_reason`, `created_at`

---

### 12. `leave_request_reasons` table — DELETE (we decided to keep `reason` on `leave_requests`)

The existing `leave_request_reasons` table is no longer needed. The `reason` field lives on `leave_requests` directly (per Q13.5 resolution).

---

## B. Tables to DELETE entirely

| Table | Reason |
|---|---|
| `company_roles` | We removed custom roles + the 14-key permission enum (per architecture decision) |
| `leave_request_reasons` | We keep `reason` on `leave_requests` directly (per Q13.5) |
| `employee_emergency_contacts` | We use `users_sensitive.emergency_contact_*` instead (already has the fields) |
| `approved_leaves` / `rejected_leaves` (Table 17/17b) | Replaced by `calendar_events` (new denormalized table — see below) |

---

## C. Tables to CREATE (new)

### 1. `company_approval_policies` — NEW

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `$id` | string | yes | | |
| `company_id` | varchar(36) | yes | | Relationship → companies |
| `leave_approvers` | varchar(255) | yes | `direct_manager,owner` | JSON array of approver types |
| `expense_approvers` | varchar(255) | yes | `direct_manager,owner` | JSON array |
| `expense_auto_approve_threshold_cents` | integer | yes | `0` | In cents. Manager can auto-approve up to this. |
| `document_verifiers` | varchar(255) | yes | `owner` | JSON array |
| `offboarding_initiators` | varchar(255) | yes | `hr,administrator,owner` | JSON array |
| `offboarding_finalizers` | varchar(255) | yes | `administrator,owner` | JSON array |
| `configured_at` | datetime | yes | | When the owner customized it |
| `created_at` | datetime | yes | | |

**RLS**: `read = Role.team(companyId)`, `update = Role.team(companyId, ['owner'])`, `delete = Role.team(companyId, 'owner')`

---

### 2. `calendar_events` — NEW (denormalized approved leaves)

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `$id` | string | yes | | |
| `company_id` | varchar(36) | yes | | |
| `user_id` | varchar(36) | yes | | The employee on leave |
| `user_name` | varchar(100) | yes | | Denormalized for display |
| `leave_type` | varchar(50) | yes | | E.g. "Annual", "Sick" |
| `start_date` | datetime | yes | | |
| `end_date` | datetime | yes | | |
| `leave_request_id` | varchar(36) | yes | | Relationship → leave_requests |
| `created_at` | datetime | yes | | |

**RLS**: `read = Role.team(companyId)` — ALL company members can see who's on leave (calendar is public). No `reason` field — that stays on `leave_requests` (private).

**Written when**: a leave request is approved (client SDK creates this row after updating `leave_requests.status = 'approved'`).
**Deleted when**: a leave request is cancelled or the employee is terminated.

---

### 3. `department_memberships` — NEW (links users to departments with role)

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `$id` | string | yes | | |
| `company_id` | varchar(36) | yes | | |
| `department_id` | varchar(36) | yes | | Relationship → departments |
| `user_id` | varchar(36) | yes | | |
| `dept_role` | enum | yes | `member` | Values: `member`, `manager`, `head` |
| `is_primary` | boolean | yes | `false` | A user can belong to multiple depts; one is primary |
| `created_at` | datetime | yes | | |

**Indexes**: `company_id + user_id + department_id` (compound unique).
**RLS**: `read = Role.user(self) + Role.team(companyId, ['hr', 'administrator', 'owner']) + Role.user(dept_manager_userId)`, `update = Role.team(companyId, ['hr', 'administrator', 'owner'])`, `delete = Role.team(companyId, 'owner')`

---

### 4. `promo_codes` — NEW

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `$id` | string | yes | | |
| `code` | varchar(50) | yes | | Unique (e.g. `LAUNCH100`) |
| `discount_percent` | integer | yes | | 0–100 (100 = fully free, 50 = half off) |
| `duration_value` | integer | yes | | The number (1, 2, 6, 12, etc.) |
| `duration_unit` | enum | yes | | `days` or `months` |
| `redemption_type` | enum | yes | | `one_time` or `wholesale` |
| `linked_user_id` | varchar(36) | no | null | If set → only this user can redeem |
| `applies_to_tier` | enum | yes | `any` | `free` / `starter` / `pro` / `enterprise` / `any` |
| `max_redemptions` | integer | no | null | Null = unlimited |
| `redemptions_count` | integer | yes | `0` | Denormalized |
| `expires_at` | datetime | no | null | Null = no expiry |
| `created_by` | varchar(36) | yes | | Platform admin userId |
| `created_at` | datetime | yes | | |
| `notes` | varchar(500) | no | | Internal admin notes |

**RLS**: server-side only (no client read). `read = Role.users()` with `keystonePlatformAdmin` label. Redemption via `POST /api/billing/redeem-promo` API route.

---

### 5. `subscriptions` (or `company_subscriptions`) — NEW

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `$id` | string | yes | | |
| `company_id` | varchar(36) | yes | | Relationship → companies |
| `plan_tier` | enum | yes | `free` | Current plan |
| `plan_status` | enum | yes | `active` | `trial`, `active`, `past_due`, `cancelled` |
| `stripe_customer_id` | varchar(255) | no | null | For billing integration (deferred) |
| `stripe_subscription_id` | varchar(255) | no | null | |
| `current_period_start` | datetime | no | null | |
| `current_period_end` | datetime | no | null | |
| `promo_code_id` | varchar(36) | no | null | If a promo was applied |
| `promo_discount_percent` | integer | no | null | |
| `promo_duration_months` | integer | no | null | |
| `created_at` | datetime | yes | | |
| `updated_at` | datetime | yes | | |

**RLS**: `read = Role.team(companyId, ['owner'])`, `update = Role.team(companyId, ['owner'])`

---

## D. Complete change checklist

### Columns to ADD (25 total)

- [ ] `companies.plan_tier` (enum)
- [ ] `companies.plan_status` (enum)
- [ ] `companies.employee_cap` (integer)
- [ ] `companies.storage_cap_bytes` (integer)
- [ ] `companies.storage_used_bytes` (integer)
- [ ] `companies.owner_pending_email` (varchar)
- [ ] `companies.setup_status` (enum)
- [ ] `companies.setup_completed_at` (datetime)
- [ ] `users_sensitive.pay_currency` (varchar) — OR rename existing `salary_currency`
- [ ] `users_sensitive.pay_grade_id` (relationship)
- [ ] `pay_grades.currency` (varchar)
- [ ] `pay_grades.department_id` (relationship)
- [ ] `pay_grades.role_name` (varchar)
- [ ] `payroll_runs.currency` (varchar)
- [ ] `announcements.pinned_at` (datetime)
- [ ] `announcements.pinned_by` (varchar)
- [ ] `onboarding_templates.target_role_category` (enum)
- [ ] `onboarding_templates.automation_rules` (longtext)
- [ ] `onboarding_cases.progress_percent` (integer)
- [ ] `onboarding_tasks.due_date` (datetime)
- [ ] `onboarding_tasks.assigned_to_role` (varchar)
- [ ] `onboarding_tasks.completed_by` (varchar)
- [ ] `leave_requests.approver_user_id` (varchar)
- [ ] `leave_requests.reason` (varchar)
- [ ] `payscale_config` → RENAME `currency` to `default_currency`

### Columns to REMOVE (15 total)

- [ ] `users.salary` (moved to users_sensitive)
- [ ] `users.salary_grade` (moved)
- [ ] `users.salary_currency` (moved)
- [ ] `users.phone` (moved)
- [ ] `users.location` (moved)
- [ ] `users.emergency_contact_name` (moved)
- [ ] `users.emergency_contact_phone` (moved)
- [ ] `users.custom_permissions` (removed)
- [ ] `users.recognition_points_given` (denormalized)
- [ ] `users.recognition_points_received` (denormalized)
- [ ] `users.wellness_score` (denormalized)
- [ ] `users.wellness_streak_days` (denormalized)
- [ ] `users_sensitive.custom_permissions` (removed)
- [ ] `users_sensitive.recognition_points_given` (denormalized)
- [ ] `users_sensitive.recognition_points_received` (denormalized)
- [ ] `users_sensitive.wellness_score` (denormalized)
- [ ] `users_sensitive.wellness_streak_days` (denormalized)
- [ ] `announcements.is_bookmarked_by` (removed)
- [ ] `announcements.like_count` (removed)
- [ ] `announcements.comment_count` (removed)

### Tables to DELETE (4 total)

- [ ] `company_roles` (removed custom roles)
- [ ] `leave_request_reasons` (keep reason on leave_requests)
- [ ] `employee_emergency_contacts` (use users_sensitive instead)
- [ ] `approved_leaves` / `rejected_leaves` (replaced by calendar_events)

### Tables to CREATE (6 total)

- [ ] `company_approval_policies`
- [ ] `calendar_events`
- [ ] `department_memberships`
- [ ] `promo_codes`
- [ ] `subscriptions` (or `company_subscriptions`)
- [ ] `termination_records` — stores termination details for display to the terminated user (who/when/reason/contact)

---

## E. Notes on the live database state

**Verified using node-appwrite SDK v29** (the Appwrite Cloud REST API returns HTML for TablesDB table listing — the SDK's `listCollections()` method works correctly and maps to the TablesDB API internally).

**Live database confirmed**:
- Database ID: `69930d6100289effdb90` (type: `tablesdb`)
- Total tables: 57 (confirmed live)
- First 25 tables verified with column-level detail via `listAttributes()`
- Remaining 32 tables cross-referenced with `scripts/schema.json` (last-known schema state)

**Confirmed live tables that need DELETION**:
- `company_roles` — EXISTS, needs to be deleted (we removed custom roles)
- `employee_emergency_contacts` — EXISTS, needs to be deleted (use `users_sensitive` instead)

**Tables that do NOT exist yet** (need creation):
- `company_approval_policies` — NOT in live DB
- `calendar_events` — NOT in live DB
- `department_memberships` — NOT in live DB
- `promo_codes` — NOT in live DB
- `subscriptions` — NOT in live DB
- `termination_records` — NOT in live DB

**SDK note**: Use the `TablesDB` class from node-appwrite v29 (NOT the `Databases` class which is deprecated). The `TablesDB` class has:
- `listTables()` / `createTable()` / `deleteTable()` — for table management
- `listRows()` / `createRow()` / `updateRow()` / `deleteRow()` — for data operations
- `listColumns()` / `createVarcharColumn()` / `createIntegerColumn()` / etc. — for schema changes
- The `Databases` class's `listCollections()` / `listDocuments()` methods still work but are deprecated.

**All code in the Expo app must use `TablesDB`**, not `Databases`.

---

## F. Migration order

1. **Create new tables** (company_approval_policies, calendar_events, department_memberships, promo_codes, subscriptions)
2. **Add columns** to existing tables (companies, users_sensitive, pay_grades, payroll_runs, announcements, onboarding_templates, onboarding_cases, onboarding_tasks, leave_requests)
3. **Rename columns** (payscale_config.currency → default_currency)
4. **Remove columns** from existing tables (users, users_sensitive, announcements)
5. **Delete tables** (company_roles, leave_request_reasons, employee_emergency_contacts, approved_leaves/rejected_leaves)
6. **Migrate data** (if any existing rows have data in columns being removed — back up first)
7. **Update RLS** on all tables to reflect the new permission model (no custom_roles, company_id filter as primary isolation)

**IMPORTANT**: Do NOT delete tables or remove columns until all code that references them has been updated. The migration should be done in a backward-compatible way first (add new columns + tables, update code, then remove old columns + tables in a second pass).
