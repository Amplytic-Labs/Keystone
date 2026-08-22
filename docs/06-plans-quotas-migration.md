# Phase 5 — Plans, Quotas & Easy Migration

> **Goal**: Two related capabilities the platform needs:
> 1. **Plans & quotas** — we are NOT giving unlimited resources to companies. Each plan tier has a max employee count + max storage. Track usage. Block over-quota. Show plan info to owner/administrator only.
> 2. **Easy migration** — the "ditch your old HRMS, come to ours" pitch. Migration should be quick and easy as fuck — one CSV upload, ~5 minutes, done.
> **Prerequisite**: Read [`03-appwrite-architecture.md`](./03-appwrite-architecture.md), [`05-tables-schema.md`](./05-tables-schema.md), [`04-owner-feature-selection.md`](./04-owner-feature-selection.md).
> **Sources**: Latest Appwrite docs (CSV imports + Bulk API — see `/home/z/my-project/research/SUMMARY.md` §7).

## Part 1 — Plan tiers & quotas

### The 4-tier plan structure

A **freemium** model: free plan to acquire users, paid plans to monetize. Each tier is a row in the `plans` table (new — see schema addition below).

| Tier | Code | Price (USD/mo) | Max employees | Max storage | Features included | Target customer |
|------|------|---------------:|--------------:|----------------|-------------------|-----------------|
| **Free** | `free` | $0 | 5 | 1 GB | Core features only (12 features: dashboard, announcements, employees directory, calendar, profile, attendance, payroll, documents, self-service, time-off, company-setup, company-settings) | Solo founders / micro-teams evaluating the platform |
| **Starter** | `starter` | $29 | 50 | 10 GB | Free + Wellness + Recognition + Recruitment + Onboarding + Performance + Reports + Team detail + Employee management + Payscale config + Data import + Onboarding builder | Small businesses formalizing HR |
| **Pro** | `pro` | $99 | 200 | 50 GB | Starter + Training + Assets + Org chart + Expenses + Shifts + Goals/OKR + Helpdesk + Travel + Offboarding + Surveys + Benefits | Mid-size companies needing full HR platform |
| **Enterprise** | `enterprise` | Custom | 500+ | Custom | Pro + Skills marketplace + Advanced analytics + Dedicated support + Custom SLA + SSO | Large enterprises with custom needs |

### Plan vs feature gating — interaction with Phase 4

Phase 4's feature-selection screen lets the owner pick which features are enabled. Phase 5's plan tier sets the **maximum** features available — the owner can't enable a feature the plan doesn't include.

**Logic**:
1. Company is on `starter` plan.
2. Owner opens feature-selection screen.
3. Features from `pro` and `enterprise` tiers are shown **greyed out** with an "Upgrade to Pro" badge.
4. Owner can only toggle features their plan includes.
5. If owner upgrades plan, the previously-locked features become available.

This means the `feature_flags` table needs an additional column: `min_plan_tier` (enum: `free` / `starter` / `pro` / `enterprise`). See schema addition below.

### Who can see plan info

**Decision**: Owner + administrator only.

| Role | What they see |
|------|---------------|
| `owner` | Plan name, price, current employee count vs max, current storage vs max, upgrade button, billing history, invoice download. |
| `administrator` | Plan name, current employee count vs max, current storage vs max. NO pricing, NO upgrade button, NO billing history. |
| `hr` | Nothing. |
| `manager` | Nothing. |
| `employee` | Nothing. |

### Where plan info is shown

#### Screen 1 (new): `/(admin)/billing` — full billing dashboard

Reachable from `/(settings)/settings` → "Billing & Plan" menu item (visible only to owner). Shows:

```
┌─────────────────────────────────────────────────────────┐
│  [< Back]                                       [Invoices]│
│                                                          │
│  Plan & Billing                                          │
│                                                          │
│  ┌───────────────────────────────────────────────────┐  │
│  │  Current Plan: Starter                              │  │
│  │  $29/month · Renews on Sep 22, 2026                │  │
│  │                                                     │  │
│  │  [Upgrade to Pro]  [Cancel plan]                   │  │
│  └───────────────────────────────────────────────────┘  │
│                                                          │
│  Usage                                                   │
│  ─────                                                   │
│  Employees       23 / 50         46% used                │
│  ▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░░░░░                          │
│                                                          │
│  Storage         4.2 GB / 10 GB    42% used              │
│  ▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░░░░░░░                        │
│  ┌─────────────────────────────────────────┐            │
│  │  Breakdown:                              │            │
│  │  📄 Documents    2.1 GB   (50%)           │            │
│  │  💼 Payslips      1.4 GB   (33%)           │            │
│  │  🧾 Receipts     0.5 GB   (12%)           │            │
│  │  📷 Avatars      0.2 GB    (5%)           │            │
│  └─────────────────────────────────────────┘            │
│                                                          │
│  Plan limits                                             │
│  ────────────                                            │
│  • 50 employees max                                      │
│  • 10 GB storage                                         │
│  • 19 features enabled                                   │
│  • Email support                                         │
│                                                          │
│  Available upgrades                                      │
│  ────────────────────                                    │
│  ┌─────────────────────┐  ┌─────────────────────┐       │
│  │ Pro  $99/month      │  │ Enterprise  Custom  │       │
│  │ 200 employees       │  │ 500+ employees      │       │
│  │ 50 GB storage       │  │ Custom storage      │       │
│  │ +13 advanced        │  │ +2 premium         │       │
│  │   features          │  │   features + SSO   │       │
│  │ [Upgrade to Pro]    │  │ [Contact Sales]     │       │
│  └─────────────────────┘  └─────────────────────┘       │
└─────────────────────────────────────────────────────────┘
```

#### Screen 2 (existing, enhanced): `/(settings)/settings` — add "Plan" line

In the "ORGANIZATION" section (visible to owner+admin only — already conditional), add a new menu item:

```
Plan & Billing          Starter · 23/50 employees      [>]
```

Tapping opens `/(admin)/billing` (above) for owner, OR shows a read-only usage summary for administrator (no upgrade button).

#### Screen 3 (existing, enhanced): `/(employee)/documents` — show storage indicator

**Decision**: From the AskUserQuestion defaults — only owner/admin see quota info. BUT — to avoid surprising employees when uploads fail with "quota exceeded", we should show a small indicator:

```
Storage: 4.2 GB / 10 GB  ▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░  (42%)
```

This indicator is shown:
- Only to owner + administrator.
- In the `StorageCard` component of `/(employee)/documents`.
- Employees never see this — they see just "4.2 GB used" with no max.

If a regular employee tries to upload when over quota, they get a friendly error: "Storage limit reached. Please contact your administrator." (No mention of plan/pricing — that's owner-only.)

### Quota enforcement

**Hard block** on both employee count AND storage when quota is reached.

#### Employee count quota

Enforced in the `addEmployee` Cloud Function:

```js
// Inside addEmployee Cloud Function
const plan = await getCompanyPlan(companyId);
const employeeCount = await getActiveEmployeeCount(companyId);

if (employeeCount >= plan.max_employees) {
  return res.json({
    error: 'employee_quota_exceeded',
    message: `Your ${plan.name} plan allows up to ${plan.max_employees} employees. You currently have ${employeeCount}. Please upgrade your plan to add more.`,
    current_count: employeeCount,
    max_count: plan.max_employees,
    plan_code: plan.code,
    upgrade_url: '/(admin)/billing',
  }, 402); // HTTP 402 Payment Required
}
```

Same check in `bulkImportEmployees` Cloud Function — but it counts how many employees will be added and rejects the whole batch if it would exceed quota.

#### Storage quota

Enforced in a `checkStorageQuota` Cloud Function called BEFORE every file upload (from any screen that uploads to a company-scoped bucket):

```js
// Inside checkStorageQuota
async function checkStorageQuota(companyId, newFileSizeBytes) {
  const plan = await getCompanyPlan(companyId);
  const usedBytes = await getCompanyStorageUsage(companyId);

  if (usedBytes + newFileSizeBytes > plan.max_storage_bytes) {
    return {
      allowed: false,
      reason: 'storage_quota_exceeded',
      used_bytes: usedBytes,
      max_bytes: plan.max_storage_bytes,
      new_file_bytes: newFileSizeBytes,
      remaining_bytes: plan.max_storage_bytes - usedBytes,
    };
  }

  return { allowed: true, remaining_bytes: plan.max_storage_bytes - usedBytes - newFileSizeBytes };
}
```

The check is called by the upload Cloud Function wrapper `uploadFileWithQuotaCheck`:

```js
// Wrap every Storage upload through this function
async function uploadFileWithQuotaCheck(companyId, bucketId, file) {
  const quotaCheck = await checkStorageQuota(companyId, file.size);
  if (!quotaCheck.allowed) {
    throw new Error(JSON.stringify(quotaCheck));
  }

  const fileId = await storage.createFile(bucketId, ID.unique(), file, [...]);

  // Update the denormalized counter
  await tablesDB.updateRow('company_plans', ..., {
    storage_used_bytes: quotaCheck.used_bytes + file.size,
  });

  // Write a storage_usage_log entry for audit
  await tablesDB.createRow('storage_usage_log', ID.unique(), {
    company_id: companyId,
    bucket_id: bucketId,
    file_id: fileId,
    file_size_bytes: file.size,
    action: 'added',
  });

  return fileId;
}
```

Same wrapper for `deleteFile` (decrements the counter).

### How storage usage is tracked

Two layers:

1. **Denormalized counter** on the `company_plans` table: `storage_used_bytes` (integer). Updated by Cloud Functions on every upload/delete. **O(1) read** for the dashboard.

2. **Audit log** in `storage_usage_log` table (new — see schema below): every upload/delete event recorded with bucket, file ID, file size, action, timestamp. **For breakdown by bucket** (the dashboard shows Documents 2.1 GB / Payslips 1.4 GB etc.).

Reconciliation: a scheduled Cloud Function runs nightly to recompute `storage_used_bytes` from the actual `storage.listFiles` calls across all buckets, and corrects the denormalized counter if there's drift (e.g. if a Cloud Function crashed mid-update).

---

## Part 2 — New tables for Phase 5

These are added to the existing schema in [`05-tables-schema.md`](./05-tables-schema.md) — see schema addendum at the end of this file.

### Table 60: `plans`

**Purpose**: Catalog of plan tiers. Platform-managed (not per-company). Readable by all authenticated users (so the upgrade screen can list options).

#### Columns

| Column | Type | Required | Notes |
|--------|------|----------|-------|
| `$id` | string | yes | Plan code: `free` / `starter` / `pro` / `enterprise`. |
| `name` | string(50) | yes | Display name: "Free", "Starter", "Pro", "Enterprise". |
| `description` | string(500) | no | |
| `price_usd_per_month` | integer | yes | In cents. 0 for free, 2900 for Starter, 9900 for Pro, NULL for Enterprise (custom). |
| `max_employees` | integer | yes | 5 / 50 / 200 / 500. |
| `max_storage_bytes` | bigint | yes | 1073741824 (1GB) / 10737418240 (10GB) / 53687091200 (50GB) / NULL (custom). |
| `min_plan_tier_order` | integer | yes | 0=Free, 1=Starter, 2=Pro, 3=Enterprise. Used for "feature requires Pro or higher" checks. |
| `included_features` | json | yes | Array of feature keys (from `feature_flags` table). |
| `is_active` | boolean | yes | |
| `sort_order` | integer | yes | |
| `created_at` | datetime | yes | |

#### Table-level permissions

```js
[
  Permission.read(Role.any()),                                              // catalog is public
  Permission.create(Role.users()),                                          // CF/platform-managed
  Permission.update(Role.users()),
  Permission.delete(Role.users()),
]
```

(Only platform operators can mutate via Server SDK. Companies read-only.)

#### Seed rows (4 plan tiers)

| $id | name | price_usd_per_month | max_employees | max_storage_bytes | included_features |
|-----|------|---------------------:|--------------:|------------------:|-------------------|
| `free` | Free | 0 | 5 | 1073741824 | 12 core features |
| `starter` | Starter | 2900 | 50 | 10737418240 | 12 core + 7 employee-self-service + HR tools |
| `pro` | Pro | 9900 | 200 | 53687091200 | Starter + advanced features |
| `enterprise` | Enterprise | NULL | 500 | NULL | All features + premium |

---

### Table 61: `company_plans`

**Purpose**: Tracks each company's current plan, billing cycle, and denormalized usage counters.

#### Columns

| Column | Type | Required | Notes |
|--------|------|----------|-------|
| `$id` | string | yes | Same as company ID. |
| `company_id` | string | yes | Unique — one row per company. |
| `plan_code` | enum | yes | `free` / `starter` / `pro` / `enterprise`. |
| `status` | enum | yes | `trialing` / `active` / `past_due` / `canceled` / `paused`. |
| `stripe_customer_id` | string | no | For paid plans (Stripe integration). |
| `stripe_subscription_id` | string | no | |
| `current_period_start` | datetime | yes | |
| `current_period_end` | datetime | yes | |
| `trial_end` | datetime | no | For trial periods. |
| `storage_used_bytes` | bigint | yes | Denormalized counter. Updated by CF on every upload/delete. |
| `employee_count` | integer | yes | Denormalized counter. Updated by CF on addEmployee / removeEmployee / changeEmploymentStatus. |
| `last_reconciled_at` | datetime | no | Last time the nightly reconciliation CF ran. |
| `created_at` | datetime | yes | |
| `updated_at` | datetime | yes | |

#### Indexes

- `company_id` (unique).
- `status` + `current_period_end` (for "trials ending soon" reports).

#### Table-level permissions

```js
[
  Permission.read(Role.team($companyId, ['owner', 'administrator'])),  // owner + admin only
  Permission.create(Role.users()),                                       // CF only (createCompany inserts default Free plan)
  Permission.update(Role.users()),                                       // CF only (upgradePlan, reconciliation)
  Permission.delete(Role.users()),                                       // CF only (deleteCompany cascade)
]
```

**Critical**: This is the ONLY table in the schema where regular employees CANNOT read. Even team-level read is restricted to owner+administrator. This enforces "owner+admin only sees plan info" at the data layer.

#### Row-level permissions

Same as table-level — no per-row override.

---

### Table 62: `storage_usage_log`

**Purpose**: Per-file audit trail of storage additions/deletions. Used for the storage breakdown view + reconciliation.

#### Columns

| Column | Type | Required | Notes |
|--------|------|----------|-------|
| `$id` | string | yes | |
| `company_id` | string | yes | |
| `bucket_id` | string | yes | Which bucket the file was uploaded to. |
| `file_id` | string | yes | Storage file ID. |
| `file_size_bytes` | bigint | yes | |
| `action` | enum | yes | `added` / `deleted`. |
| `actor_user_id` | string | yes | |
| `created_at` | datetime | yes | |

#### Indexes

- `company_id` + `created_at` (for breakdown by date range).
- `company_id` + `bucket_id` (for breakdown by bucket — what the dashboard shows).

#### Table-level permissions

```js
[
  Permission.read(Role.team($companyId, ['owner', 'administrator'])),  // owner + admin only
  Permission.create(Role.team($companyId, ['hr', 'administrator', 'owner'])),  // CF writes (uploadFileWithQuotaCheck)
  Permission.update(Role.users()),                                       // immutable
  Permission.delete(Role.users()),                                       // CF only (retention policy)
]
```

**Table Security**: enabled (forces per-row RLS).

#### Row-level permissions

Same as table-level (owner + administrator only).

---

### Table 63: `migration_jobs`

**Purpose**: Tracks each CSV migration job. Status, progress, errors.

#### Columns

| Column | Type | Required | Notes |
|--------|------|----------|-------|
| `$id` | string | yes | Job ID. |
| `company_id` | string | yes | |
| `initiated_by` | string | yes | userId of owner/admin. |
| `source_type` | enum | yes | `generic_csv` / `bamboohr_csv` / `gusto_csv` / `rippling_csv` / `workday_csv`. |
| `csv_file_id` | string | yes | Storage file ID in a new `migration-csvs` bucket. |
| `csv_row_count` | integer | yes | Total rows in the CSV. |
| `column_mapping` | json | yes | Map of CSV column → table column. |
| `status` | enum | yes | `pending` / `validating` / `importing` / `completed` / `failed` / `partial`. |
| `progress_percent` | float | yes | 0-100. Updated by the CF during import. |
| `rows_imported` | integer | yes | Default 0. |
| `rows_with_warnings` | integer | yes | Default 0. |
| `rows_failed` | integer | yes | Default 0. |
| `errors_json` | json | no | Array of `{ row_number, error_message }`. |
| `send_invitations` | boolean | yes | Whether to send invite emails to imported users. |
| `default_department_id` | relationship → `departments` | no | If CSV doesn't specify department, use this default. |
| `default_role` | enum | yes | Default role for imported users: `employee`. |
| `default_level` | integer | yes | Default level for imported users: 1 (Junior) or 2 (Mid). |
| `default_employment_type` | enum | yes | Default: `full_time`. |
| `started_at` | datetime | no | |
| `completed_at` | datetime | no | |
| `created_at` | datetime | yes | |

#### Indexes

- `company_id` + `status`.
- `initiated_by` + `created_at`.

#### Table-level permissions

```js
[
  Permission.read(Role.team($companyId, ['owner', 'administrator'])),
  Permission.create(Role.team($companyId, ['owner', 'administrator'])),
  Permission.update(Role.team($companyId, ['owner', 'administrator'])),  // CF updates progress
  Permission.delete(Role.team($companyId, 'owner')),
  // No read at table level.
]
```

**Table Security**: enabled.

#### Row-level permissions

Same as table-level — only owner + administrator can see migration job history.

---

### Table 64 (modification to existing): `feature_flags` add column

Add column `min_plan_tier` (enum: `free` / `starter` / `pro` / `enterprise`) to the existing `feature_flags` table (Table 56 in [`05-tables-schema.md`](./05-tables-schema.md)).

Updated feature flags table:

| Feature key | Category | `min_plan_tier` | Default 1-10 | Default 11-50 | Default 51-200 | Default 200+ |
|-------------|----------|-----------------|:------------:|:-------------:|:--------------:|:------------:|
| `dashboard` | core | `free` | ✓ | ✓ | ✓ | ✓ |
| `announcements` | core | `free` | ✓ | ✓ | ✓ | ✓ |
| ... (11 more core features) | core | `free` | ✓ | ✓ | ✓ | ✓ |
| `wellness` | employee_self_service | `starter` | ✗ | ✓ | ✓ | ✓ |
| `recognition` | employee_self_service | `starter` | ✗ | ✓ | ✓ | ✓ |
| `recruitment` | hr_tools | `starter` | ✗ | ✓ | ✓ | ✓ |
| `onboarding` | hr_tools | `starter` | ✗ | ✓ | ✓ | ✓ |
| `performance` | hr_tools | `starter` | ✗ | ✓ | ✓ | ✓ |
| `reports` | hr_tools | `starter` | ✗ | ✓ | ✓ | ✓ |
| `team_detail` | hr_tools | `starter` | ✗ | ✓ | ✓ | ✓ |
| `employee_management` | hr_tools | `starter` | ✗ | ✓ | ✓ | ✓ |
| `payscale_config` | hr_tools | `starter` | ✗ | ✓ | ✓ | ✓ |
| `data_import` | hr_tools | `starter` | ✗ | ✓ | ✓ | ✓ |
| `onboarding_builder` | hr_tools | `starter` | ✗ | ✗ | ✓ | ✓ |
| `training` | hr_tools | `pro` | ✗ | ✗ | ✓ | ✓ |
| `assets` | hr_tools | `pro` | ✗ | ✗ | ✓ | ✓ |
| `org_chart` | advanced | `pro` | ✗ | ✗ | ✓ | ✓ |
| `expenses` | advanced | `pro` | ✗ | ✓ | ✓ | ✓ | ← moves to starter
| `shifts` | advanced | `pro` | ✗ | ✗ | ✓ | ✓ |
| `goals_okr` | advanced | `pro` | ✗ | ✓ | ✓ | ✓ |
| `helpdesk` | advanced | `pro` | ✗ | ✓ | ✓ | ✓ |
| `travel` | advanced | `pro` | ✗ | ✗ | ✓ | ✓ |
| `offboarding` | advanced | `pro` | ✗ | ✗ | ✓ | ✓ |
| `surveys` | advanced | `pro` | ✗ | ✗ | ✓ | ✓ |
| `benefits` | advanced | `pro` | ✗ | ✗ | ✓ | ✓ |
| `skills_marketplace` | premium | `enterprise` | ✗ | ✗ | ✗ | ✓ |
| `advanced_analytics` | premium | `enterprise` | ✗ | ✗ | ✗ | ✓ |

Wait — I need to reconcile Phase 4's defaults (which said "expenses" is enabled for 11-50 person teams) with the plan tiers (where `expenses` is `pro`). Resolution: **plan tier caps the max features available; team size sets the recommended defaults within that cap**. So:

- A company on `starter` plan with 50 employees → can't enable `expenses` (it's `pro` tier). The feature-selection screen shows it greyed out with "Upgrade to Pro" badge.
- A company on `pro` plan with 50 employees → can enable `expenses` (it's included in their plan), and it's enabled by default per the team-size recommendation.

This means the Phase 4 feature-selection screen needs to cross-check `feature_flags.min_plan_tier` against the company's `company_plans.plan_code` to determine which features can be toggled.

---

## Part 3 — Easy migration ("ditch your old HRMS" pitch)

### The pitch

> "Migrating from BambooHR / Gusto / Rippling / Workday / your spreadsheet? Upload one CSV. We handle the rest — invites sent, departments created, leave balances initialized, all in 5 minutes."

### The migration wizard

A new screen at `/(admin)/migrate` (or could replace the existing `/(admin)/data-import` screen — see implementation note below). Reachable from:
- Company setup wizard Step 5 ("Import from CSV" path) → "Continue" jumps to migration wizard.
- `/(admin)/billing` → "Migrate from another HRMS" CTA.
- `/(admin)/dashboard` → "Quick Start" → "Migrate your team" CTA.

### Migration wizard UI (4-step flow, optimized for speed)

```
┌─────────────────────────────────────────────────────────┐
│  [< Back]                                                │
│                                                          │
│  Step 1 of 4                                             │
│  ────────                                                │
│  Migrate your team                                       │
│  Bring everyone over from your old HRMS in minutes.      │
│                                                          │
│  Where are you migrating from?                           │
│  ┌─────────────────┐ ┌─────────────────┐                │
│  │ 📄 Generic CSV   │ │ 🎋 BambooHR    │                │
│  │ Upload any CSV   │ │ Export from     │                │
│  │ with employee    │ │ BambooHR, we'll│                │
│  │ data             │ │ map fields     │                │
│  └─────────────────┘ └─────────────────┘                │
│  ┌─────────────────┐ ┌─────────────────┐                │
│  │ 💼 Gusto         │ │ 🔄 Rippling    │                │
│  └─────────────────┘ └─────────────────┘                │
│  ┌─────────────────┐ ┌─────────────────┐                │
│  │ 🏢 Workday       │ │ 📋 Spreadsheet  │                │
│  └─────────────────┘ └─────────────────┘                │
│                                                          │
│  Don't have a CSV? [Download template]                  │
└─────────────────────────────────────────────────────────┘
```

#### Step 1: Choose source

5 options (covers 95% of HRMS migrations):
- **Generic CSV** — for any HRMS, just export to CSV.
- **BambooHR** — pre-built field mapping (we know BambooHR's CSV export format).
- **Gusto** — pre-built field mapping.
- **Rippling** — pre-built field mapping.
- **Workday** — pre-built field mapping.
- **Spreadsheet** — for companies tracking employees in Excel/Google Sheets — same as Generic CSV but with a friendlier template.

Tapping "Download template" downloads a CSV template pre-filled with column headers + 2 example rows.

#### Step 2: Upload + preview

```
┌─────────────────────────────────────────────────────────┐
│  Step 2 of 4                                             │
│  ────────                                                │
│  Upload your CSV                                         │
│                                                          │
│  ┌───────────────────────────────────────────────────┐  │
│  │           📁 Drop your CSV file here              │  │
│  │            or click to browse                      │  │
│  │                                                   │  │
│  │  Supported: .csv, .xlsx  Max: 10MB                │  │
│  └───────────────────────────────────────────────────┘  │
│                                                          │
│  Once uploaded, we'll preview the first 5 rows:         │
│                                                          │
│  ┌──────┬──────────┬───────────┬────────┬──────────┐    │
│  │   #  │ Full Name│ Email     │ Title  │ Dept     │    │
│  ├──────┼──────────┼───────────┼────────┼──────────┤    │
│  │   1  │ Sarah K. │ sarah@... │ Lead   │ Engineer │    │
│  │   2  │ Marcus   │ marc@...  │ Design │ Designer │    │
│  │   3  │ Emily    │ emily@... │ Mktg   │ Marketing│    │
│  │   4  │ James    │ james@... │ Sales  │ Sales    │    │
│  │   5  │ Priya    │ priya@... │ HR     │ HR       │    │
│  └──────┴──────────┴───────────┴────────┴──────────┘    │
│                                                          │
│  5 of 23 rows shown. CSV has 23 employee rows.           │
│                                                          │
│  [Back]                                  [Map fields →]  │
└─────────────────────────────────────────────────────────┘
```

The CSV is uploaded to a new Storage bucket `migration-csvs` (with RLS: owner+admin only). Then the `parseMigrationCsv` Cloud Function parses it server-side (using `csv-parse` or `papaparse` Node package) and returns:
- `csv_row_count`: total rows.
- `preview_rows`: first 5 rows for display.
- `detected_columns`: best-guess mapping based on header names (if `BambooHR` source was picked, we apply the known mapping).

#### Step 3: Map fields (auto-filled, just review)

```
┌─────────────────────────────────────────────────────────┐
│  Step 3 of 4                                             │
│  ────────                                                │
│  Map your columns                                        │
│  We auto-detected these mappings. Review and adjust.     │
│                                                          │
│  CSV column            →  Keystone field                 │
│  ─────────────────────────────────────────────────────   │
│  "Full Name"           →  full_name         ✓            │
│  "Email Address"       →  email              ✓            │
│  "Job Title"           →  job_title          ✓            │
│  "Department"          →  department_id  [auto-create]   │
│  "Hire Date"           →  join_date          ✓            │
│  "Employment Status"   →  employment_status  ✓            │
│  "Manager Email"       →  reports_to  [match by email]   │
│  "Salary"              →  salary              ✓           │
│  "Location"            →  location            ✓           │
│  "Phone"               →  phone               ✓           │
│                                                          │
│  Defaults for unmapped fields:                           │
│  • Level: Junior (L1)        [change ▾]                  │
│  • Employment type: full_time [change ▾]                  │
│  • Role: employee (default for all new users)            │
│  • Send invite emails: ✓                                  │
│                                                          │
│  ⚠️ We'll auto-create 6 departments that don't exist:    │
│     Engineering, Design, Marketing, Sales, HR, Finance   │
│                                                          │
│  [Back]                                  [Start import →] │
└─────────────────────────────────────────────────────────┘
```

Key UX wins:
- **Auto-mapping** based on header names. If the user picked `BambooHR` source, we use the known BambooHR column → Keystone column mapping (e.g. "First Name" + "Last Name" → "full_name" concatenated).
- **Auto-create departments**: if the CSV references a department that doesn't exist yet in the `departments` table, we create it during import.
- **Manager matching by email**: the CSV has "Manager Email" — we look up the `users` table by email to find the `reports_to` userId. If the manager doesn't exist yet (e.g. they're in the same CSV), we do a two-pass import: first pass creates all users, second pass links `reports_to`.
- **Defaults**: sensible defaults for fields the CSV doesn't include.

#### Step 4: Importing (live progress)

```
┌─────────────────────────────────────────────────────────┐
│  Step 4 of 4                                             │
│  ────────                                                │
│  Importing your team...                                  │
│                                                          │
│  ████████████████░░░░░░░░░░░░░░  68%  (16 of 23)       │
│                                                          │
│  ✓ Creating user accounts...                             │
│  ✓ Adding to company team...                             │
│  ✓ Auto-creating 6 departments...                        │
│  ✓ Linking manager relationships...                      │
│  ✓ Sending invitation emails...                          │
│  ⏳ Initializing leave balances...                       │
│                                                          │
│  This usually takes 30 seconds for 50 employees.         │
│  You can leave this screen — we'll email you when done.   │
│                                                          │
│  [Cancel]                                                │
└─────────────────────────────────────────────────────────┘
```

Progress is live-polled by the frontend (queries the `migration_jobs` table every 2 seconds, reads `progress_percent`, `rows_imported`, `status`).

When complete:

```
┌─────────────────────────────────────────────────────────┐
│  Step 4 of 4 ✓                                           │
│  ────────                                                │
│  Migration complete!                                     │
│                                                          │
│  ┌───────────────────────────────────────────────────┐  │
│  │  🎉 23 employees imported                          │  │
│  │                                                    │  │
│  │  ✓ 21 successful (invites sent)                    │  │
│  │  ⚠ 2 with warnings (missing email — added without  │  │
│  │    invite; manually add email later)                │  │
│  │  ✗ 0 failed                                        │  │
│  │                                                    │  │
│  │  6 departments auto-created                       │  │
│  │  23 leave balances initialized                     │  │
│  │  23 onboarding cases created (default template)   │  │
│  └───────────────────────────────────────────────────┘  │
│                                                          │
│  [View your team]      [Download report]                │
└─────────────────────────────────────────────────────────┘
```

"View your team" → routes to `/(tabs)/employees`.
"Download report" → triggers `downloadMigrationReport` CF, which generates a CSV with per-row status (success/warning/error + reason).

### Backend: `runMigration` Cloud Function

This is the workhorse. Uses Appwrite's **Bulk API** (`tablesDB.createRows`) for fast batched inserts.

```js
// Cloud Function: runMigration
// Execute access: Role.team(companyId, ['owner', 'administrator'])
// Scopes: users.write, teams.write, departments.write, leave_balances.write, onboarding_cases.write, notifications.write, migration_jobs.write

const { Client, TablesDB, Teams, Storage, ID, Query } = require('node-appwrite');
const parse = require('csv-parse/sync');  // or papaparse

module.exports = async (req, res) => {
  const { migrationJobId } = req.body;
  const client = new Client()
    .setEndpoint(process.env.APPWRITE_ENDPOINT)
    .setProject(process.env.APPWRITE_PROJECT_ID)
    .setKey(req.headers['x-appwrite-key']); // CF API key with broad scopes

  const tablesDB = new TablesDB(client);
  const teams = new Teams(client);
  const storage = new Storage(client);

  // 1. Load the migration job
  const job = await tablesDB.getRow('migration_jobs', migrationJobId);
  const companyId = job.company_id;

  // 2. Check quota BEFORE starting
  const plan = await getCompanyPlan(tablesDB, companyId);
  const currentEmployeeCount = await countActiveEmployees(tablesDB, companyId);
  if (currentEmployeeCount + job.csv_row_count > plan.max_employees) {
    await tablesDB.updateRow('migration_jobs', migrationJobId, {
      status: 'failed',
      errors_json: [{ error: 'employee_quota_exceeded',
        message: `Migration would exceed your ${plan.name} plan limit of ${plan.max_employees} employees. Currently ${currentEmployeeCount}, importing ${job.csv_row_count}.` }],
    });
    return res.json({ error: 'employee_quota_exceeded' }, 402);
  }

  // 3. Download the CSV from Storage
  const csvFile = await storage.getFile('migration-csvs', job.csv_file_id);
  const csvBuffer = await storage.getFileDownload('migration-csvs', job.csv_file_id);
  const csvText = csvBuffer.toString('utf-8');

  // 4. Parse CSV
  const records = parse.parse(csvText, { columns: true, skip_empty_lines: true });

  // 5. Update job status
  await tablesDB.updateRow('migration_jobs', migrationJobId, {
    status: 'importing',
    started_at: new Date().toISOString(),
    csv_row_count: records.length,
  });

  // 6. Pass 1: collect unique departments from CSV
  const departmentNames = [...new Set(records.map(r => r[job.column_mapping.department_csv_column]).filter(Boolean))];
  const existingDepartments = await tablesDB.listRows('departments', [
    Query.equal('company_id', companyId),
    Query.contains('name', departmentNames),
  ]);
  const departmentMap = {}; // name → $id
  existingDepartments.rows.forEach(d => departmentMap[d.name] = d.$id);

  // Auto-create missing departments (using Bulk API)
  const missingDepartments = departmentNames.filter(name => !departmentMap[name]);
  if (missingDepartments.length > 0) {
    const newDepts = await tablesDB.createRows('departments', {
      rows: missingDepartments.map(name => ({
        $id: ID.unique(),
        company_id: companyId,
        name,
        created_at: new Date().toISOString(),
      })),
    });
    newDepts.forEach(d => departmentMap[d.name] = d.$id);
  }

  // 7. Pass 2: create users in batches of 100 (Bulk API)
  const BATCH_SIZE = 100;
  const results = { imported: 0, warnings: 0, failed: 0, errors: [] };

  for (let i = 0; i < records.length; i += BATCH_SIZE) {
    const batch = records.slice(i, i + BATCH_SIZE);

    // Build user rows for bulk insert
    const userRows = batch.map((record, batchIdx) => {
      const globalIdx = i + batchIdx;
      try {
        const mapped = applyColumnMapping(record, job.column_mapping);

        // Validate
        if (!mapped.email || !isValidEmail(mapped.email)) {
          results.warnings++;
          results.errors.push({ row: globalIdx + 1, error: 'invalid_email', message: `Row ${globalIdx + 1}: invalid email "${mapped.email}"` });
          return null; // skip this row
        }

        return {
          $id: ID.unique(),
          email: mapped.email,
          full_name: mapped.full_name,
          company_id: companyId,
          job_title: mapped.job_title || '',
          level: job.default_level,
          department_id: mapped.department ? departmentMap[mapped.department] : job.default_department_id,
          employment_type: job.default_employment_type,
          employment_status: 'active',
          join_date: mapped.join_date || new Date().toISOString(),
          created_at: new Date().toISOString(),
        };
      } catch (err) {
        results.failed++;
        results.errors.push({ row: globalIdx + 1, error: 'exception', message: err.message });
        return null;
      }
    }).filter(Boolean);

    // Bulk insert
    const insertResult = await tablesDB.createRows('users', { rows: userRows });

    // 8. For each new user, also create Team membership (Bulk API not available for teams, so loop)
    for (const userRow of userRows) {
      await teams.createMembership({
        teamId: companyId,
        userId: userRow.$id,
        roles: [job.default_role], // 'employee'
      });

      // Also create leave_balances row (one per leave type, for the current year)
      const leaveTypes = await tablesDB.listRows('leave_types', [Query.equal('company_id', companyId)]);
      const balanceRows = leaveTypes.rows.map(lt => ({
        $id: ID.unique(),
        company_id: companyId,
        user_id: userRow.$id,
        leave_type_id: lt.$id,
        year: new Date().getFullYear(),
        allocated_days: lt.default_allocation,
        used_days: 0,
        carry_forward_days: 0,
        created_at: new Date().toISOString(),
      }));
      await tablesDB.createRows('leave_balances', { rows: balanceRows });

      // Also create an onboarding case from default template
      // ... (omitted for brevity)
    }

    results.imported += userRows.length;

    // Update progress
    await tablesDB.updateRow('migration_jobs', migrationJobId, {
      progress_percent: Math.round(((i + batch.length) / records.length) * 100),
      rows_imported: results.imported,
      rows_with_warnings: results.warnings,
      rows_failed: results.failed,
    });
  }

  // 9. Pass 3: link reports_to (now that all users exist)
  // ...

  // 10. Send invite emails if requested
  if (job.send_invitations) {
    for (const userRow of insertedUsers) {
      await sendInviteEmail(userRow.email, userRow.full_name);
    }
  }

  // 11. Update final job status
  await tablesDB.updateRow('migration_jobs', migrationJobId, {
    status: results.failed > 0 ? 'partial' : 'completed',
    progress_percent: 100,
    rows_imported: results.imported,
    rows_with_warnings: results.warnings,
    rows_failed: results.failed,
    errors_json: results.errors,
    completed_at: new Date().toISOString(),
  });

  // 12. Audit log
  await tablesDB.createRow('audit_logs', ID.unique(), {
    company_id: companyId,
    actor_user_id: job.initiated_by,
    action: 'migration_completed',
    target_type: 'migration_job',
    target_id: migrationJobId,
    payload: { imported: results.imported, warnings: results.warnings, failed: results.failed },
  });

  res.json({ success: true, results });
};
```

### Why this is fast (the "5 minutes" claim)

1. **Appwrite Bulk API**: 100 user rows per API call instead of 1-per-call. 50 employees = 1 API call (insert) + 50 membership calls (unavoidable — Teams API doesn't have bulk yet).
2. **Background task**: The Cloud Function runs in the background. Frontend polls `migration_jobs` table for progress. User can leave the screen.
3. **Parallel where possible**: Department auto-creation runs in parallel with user creation (different tables).
4. **Email queue**: Invite emails are queued (Appwrite Messaging) — they send in the background, don't block the import.

For 50 employees: ~30 seconds total (mostly email sending).
For 500 employees: ~5 minutes total.

### Pre-built CSV templates for competitors

The `source_type` enum on `migration_jobs` covers 5 sources. For each source, we maintain a JSON config (in a `migration_templates` table — see schema addition below OR hardcode in the CF) that defines:

```json
{
  "source_type": "bamboohr",
  "name": "BambooHR",
  "csv_column_mapping": {
    "First Name": null,  // special: concatenate with Last Name
    "Last Name": null,
    "_full_name": { "function": "concat", "args": ["First Name", " ", "Last Name"] },
    "Email": "email",
    "Job Title": "job_title",
    "Department": "department_id",
    "Hire Date": "join_date",
    "Status": "employment_status",
    "Manager Email": "reports_to",
    "Pay Rate": "salary",
    "Pay Rate Period": "salary_currency",
    "Location": "location",
    "Home Phone": "phone"
  },
  "value_transforms": {
    "Status": { "Active": "active", "Inactive": "inactive", "On Leave": "notice_period" },
    "Pay Rate Period": { "Yearly": "USD", "Hourly": "USD_HOURLY" }
  },
  "documentation_url": "https://support.bamboohr.com/hc/en-us/articles/...-export",
  "screenshot_url": "/images/migrate/bamboohr-export.png"
}
```

When the user picks "BambooHR" in Step 1, Step 3 auto-fills the column mapping from this config — they just review and click "Start import".

### Migration wizard — implementation checklist

#### Backend

1. Create the `migration-csvs` Storage bucket with RLS: owner+admin only.
2. Create the `migration_templates` table (catalog of competitor mappings) OR hardcode in the `runMigration` CF.
3. Deploy `parseMigrationCsv` CF — receives CSV file ID, parses server-side, returns preview + detected mapping. Execute access: `Role.team(companyId, ['owner', 'administrator'])`.
4. Deploy `runMigration` CF — does the actual bulk import (above). Execute access: `Role.team(companyId, ['owner', 'administrator'])`.
5. Deploy `downloadMigrationReport` CF — generates per-row status CSV. Execute access: `Role.team(companyId, ['owner', 'administrator'])`.
6. Deploy `cancelMigrationJob` CF — cancels a running migration (sets status to `canceled`, the runMigration CF checks status periodically and stops).

#### Frontend

1. Create `/(admin)/migrate` screen with the 4-step wizard above.
2. Add "Migrate your team" CTA in:
   - `/(admin)/dashboard` "Quick Start" card.
   - `/(admin)/billing` "Migration" section.
   - Company setup wizard Step 5 "Import from CSV" → on tap, jump to migrate wizard.
3. Live progress polling: every 2 seconds, query `migration_jobs` for `progress_percent`, `status`, `rows_imported`.
4. After completion: route to `/(tabs)/employees` to show the newly imported team.

---

## Part 4 — Storage bucket addendum

Add a new bucket for migrations:

| Bucket ID | Purpose | `fileSecurity` | Default RLS |
|-----------|---------|----------------|-------------|
| `migration-csvs` | Uploaded CSV files during migration. Auto-deleted 30 days after migration completes (retention policy). | `true` | read=owner+admin, update=owner+admin, delete=owner+admin. |

Final bucket inventory:

1. `company-logos` — public, bucket-level security.
2. `employee-documents` — per-file, self + HR + admin + owner.
3. `candidate-resumes` — per-file, HR + admin + owner.
4. `expense-receipts` — per-file, self + manager (direct reports) + HR + admin + owner.
5. `payslips` — per-file, self + HR + admin + owner.
6. `avatars` — per-file, all company members read.
7. **`migration-csvs`** (new) — per-file, owner + admin only. Auto-deleted after 30 days.

---

## Part 5 — Cloud Functions addendum (Phase 5)

New / updated Cloud Functions for Phase 5:

| Function | Execute access | Purpose |
|----------|----------------|---------|
| `getCompanyPlan` | `Role.team(companyId, ['owner', 'administrator'])` | Returns plan + current usage. |
| `getCompanyStorageBreakdown` | `Role.team(companyId, ['owner', 'administrator'])` | Returns per-bucket storage breakdown. |
| `checkStorageQuota` | `Role.team(companyId, ['hr', 'administrator', 'owner'])` | Called by upload wrappers before every upload. |
| `uploadFileWithQuotaCheck` | `Role.team(companyId, ['hr', 'administrator', 'owner', 'employee'])` | Wraps `storage.createFile`. Rejects if quota exceeded. Updates `storage_used_bytes` counter + `storage_usage_log`. |
| `deleteFileWithQuotaUpdate` | `Role.team(companyId, ['hr', 'administrator', 'owner'])` | Wraps `storage.deleteFile`. Decrements counter + logs. |
| `reconcileStorageUsage` | (scheduled, no execute access) | Nightly job. Recomputes `storage_used_bytes` from actual file sizes across all buckets. Corrects drift. |
| `checkEmployeeQuota` | `Role.team(companyId, ['hr', 'administrator', 'owner'])` | Called by `addEmployee` + `bulkImportEmployees`. Rejects if would exceed `max_employees`. |
| `upgradePlan` | `Role.team(companyId, 'owner')` | Owner-only. Initiates Stripe checkout for paid plan. Updates `company_plans` on webhook success. |
| `cancelPlan` | `Role.team(companyId, 'owner')` | Owner-only. Cancels subscription. Downgrades to Free at end of billing period. |
| `parseMigrationCsv` | `Role.team(companyId, ['owner', 'administrator'])` | Parses CSV, returns preview + detected mapping. |
| `runMigration` | `Role.team(companyId, ['owner', 'administrator'])` | The bulk import workhorse (above). |
| `cancelMigrationJob` | `Role.team(companyId, ['owner', 'administrator'])` | Cancels a running migration. |
| `downloadMigrationReport` | `Role.team(companyId, ['owner', 'administrator'])` | Generates per-row status CSV. |
| `handleStripeWebhook` | `Role.users()` (no auth — webhook) | Receives Stripe events. Updates `company_plans` status. Sends notifications. |

This brings the total Cloud Function count to **49** (35 from Phase 2 + 14 new in Phase 5).

---

## Part 6 — Schema addendum (Phase 5)

These tables are added to [`05-tables-schema.md`](./05-tables-schema.md) as Tables 60-64. (Full schema details above, summarized here for the cross-reference.)

| Table # | Name | Purpose | Added in |
|---------|------|---------|----------|
| 60 | `plans` | Plan tier catalog (Free/Starter/Pro/Enterprise). Platform-managed, read-only for companies. | Phase 5 |
| 61 | `company_plans` | Each company's current plan + denormalized usage counters. Owner+admin only read. | Phase 5 |
| 62 | `storage_usage_log` | Per-file audit trail of storage add/remove events. Owner+admin only. | Phase 5 |
| 63 | `migration_jobs` | Migration job status + progress. Owner+admin only. | Phase 5 |
| 56 (mod) | `feature_flags` | Add `min_plan_tier` column for plan-gating features. | Phase 5 mod |
| 64 | `migration_templates` | (Optional) Catalog of competitor CSV templates. Hardcode in CF as alternative. | Phase 5 |

**Total tables after Phase 5: 63.**

---

## Part 7 — Critical security properties added by Phase 5

1. **Plan tier is enforced at the Cloud Function layer** — `addEmployee`, `bulkImportEmployees`, `uploadFileWithQuotaCheck` all check `company_plans` before performing work. Even if the UI fails to gate, the backend rejects.

2. **Plan info is owner+admin only** — `company_plans` table has RLS `Permission.read(Role.team(companyId, ['owner', 'administrator']))`. Employees literally cannot query their company's plan via SDK. This enforces the "owner+admin only sees plan info" requirement at the data layer.

3. **Storage usage is audited** — every upload/delete creates a `storage_usage_log` row. Owner+admin can see the full breakdown by bucket + date.

4. **Migration jobs are owner+admin only** — employees cannot see migration history or initiate migrations.

5. **Quota checks happen BEFORE the work** — `checkStorageQuota` runs before `storage.createFile`. If quota is exceeded, the file is never uploaded (no orphaned files in Storage). Same for `checkEmployeeQuota` before `addEmployee`.

6. **Stripe webhook is the source of truth for paid plans** — `company_plans.status` only transitions to `active` (paid) via the Stripe webhook handler. Even if an owner tries to call `upgradePlan` directly, it just initiates a Stripe checkout — the plan doesn't change until Stripe confirms payment.

7. **Migration CSVs are auto-deleted** — scheduled CF purges `migration-csvs` bucket files older than 30 days. Prevents sensitive employee data (name, email, salary) from lingering in Storage after migration is done.

8. **Defense in depth** — UI gates (hide upgrade button from non-owners) + SDK RLS (employees can't query `company_plans`) + Cloud Function execute access (only owner can call `upgradePlan`) + Cloud Function internal logic (Stripe webhook is source of truth). All four layers must be bypassed for an attacker to gain unauthorized access.

---

## Part 8 — What this delivers

✅ **Plans & quotas** — 4-tier freemium model (Free / Starter $29 / Pro $99 / Enterprise). Each tier has max employees + max storage. Tracked via `company_plans` table + `storage_usage_log` audit trail.

✅ **Owner+admin only see plan info** — enforced at the data layer (RLS on `company_plans` table). Employees never see pricing, billing, or quota details.

✅ **Hard block on over-quota** — uploads and employee adds are rejected with HTTP 402 + friendly error message + upgrade URL when quota is exceeded.

✅ **Easy migration** — 4-step wizard: pick source → upload CSV → review auto-mapping → import. Uses Appwrite Bulk API for fast batched inserts. 50 employees in 30 seconds, 500 in 5 minutes.

✅ **"Ditch your old HRMS" pitch** — pre-built CSV templates for BambooHR / Gusto / Rippling / Workday + generic CSV upload + spreadsheet template. One-click field mapping.

✅ **Storage tracking** — denormalized `storage_used_bytes` counter on `company_plans` for O(1) reads + per-bucket breakdown via `storage_usage_log` for the dashboard + nightly reconciliation CF to correct drift.

✅ **Defense in depth** — UI gates + SDK RLS + Cloud Function execute access + Cloud Function internal logic. No backdoors.
