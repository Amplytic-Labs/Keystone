# Phase 8 — Screen Gaps Audit (Architecture Changes Needing UI)

> **Date**: 2026-08-23
> **Purpose**: Catalog every architecture change made during the security/permissions work that doesn't yet have a corresponding screen in the demo. Lists new screens needed, existing screens that need updates, and backend-only features with no UI requirement.
> **Prerequisite**: Read [`01-screens.md`](./01-screens.md) (current 47-screen inventory) + [`03-appwrite-architecture.md`](./03-appwrite-architecture.md) (security model) + [`07-api-endpoints.md`](./07-api-endpoints.md) (API contract).

---

## Summary

During the architecture work, we added or changed **12 features** that affect the UI. Of those:

- **5 new screens** need to be built from scratch (1 deferred to Phase 2)
- **7 existing screens** need updates to reflect new behavior
- **5 backend-only features** correctly have no UI (intentional)
- **6 new feature ideas** worth considering for future phases (not committed)

---

## 1. NEW screens needed (5)

### 1.1 `/(components)/TenantSwitcher` — multi-team membership dropdown

**Why**: Per F3 update (2026-08-23), we now allow multi-team membership — a user can belong to multiple companies (e.g., a contractor working for two clients). The current app assumes exactly one team per user. Without a switcher, users in multiple companies see mixed data from all their teams.

**Where**: A top-bar dropdown component, included in every authenticated layout (`(tabs)/_layout`, `(admin-tabs)/_layout`, `(helper)/_layout`, etc.). Replaces the static company name in headers.

**UI**:
- Compact pill button showing current company name + chevron-down.
- On tap: bottom sheet or popover listing all teams the user belongs to, with role badges.
- Highlight the active team. Tap another team to switch — re-fetches all role/permission context + reloads the current screen's data with `Query.equal('company_id', activeTenantId)`.
- Show a small "primary" badge next to the user's oldest membership.
- Confirm dialog when switching during an unsaved form.

**Implementation notes**:
- Reads `teams.list()` from Appwrite client SDK on login, caches in `RoleContext`.
- Updates `activeTenantId` in `RoleContext`.
- Every `tablesDB.listRows()` call across the app must include `Query.equal('company_id', activeTenantId)`.

**Routes affected**: every authenticated route. Touch every layout file.

---

### 1.2 `/(admin)/audit-logs` — audit log viewer (new)

**Why**: We changed `audit_logs` table permissions to allow administrators (not just owners) to read audit entries. Without a screen, admins have no way to view them.

**Where**: Add to `(admin)` route group as a new screen. Add a card on `/(admin)/dashboard` linking to it.

**UI**:
- Filter bar: actor (user picker), action type (dropdown), date range, target type (dropdown).
- Paginated table of audit log entries: timestamp, actor (with avatar), action (with verb-color), target type + ID, payload (truncated, expandable).
- Tap a row → detail bottom sheet showing full payload JSON, IP, user agent.
- Export button (CSV — uses bulk export).
- "Search by target_id" — useful for forensics ("show me every action on leave_request X").

**Permissions**: `read = team(companyId, ['administrator', 'owner'])` per-row RLS — admins+owners only. HR/manager/employee cannot see this screen (hide from nav).

**Routes**: `/(admin)/audit-logs` (new).

---

### 1.3 `/(admin)/salary-changes` — salary change management (new)

**Why**: We expanded `salary_changes` with `raise_amount`, `raise_percent`, new enum values (`performance_bonus`, `demotion`), and made it a Tier 1 API endpoint with server-side pay grade validation. The existing payscale-config screen handles pay grade definitions but not individual salary changes per employee.

**Where**: Add to `(admin)` route group. Add a "Salary Changes" card on `/(admin)/dashboard`. Also add a shortcut from `/(admin)/employee-mgmt` employee detail modal.

**UI**:
- **List view**: pending approvals at top, applied changes below. Columns: employee, current → new salary, raise amount + percent (with color: green for raise, red for demotion), reason (chip), status, requested_by, effective_date.
- **Create form** (HR/admin only): employee picker, current salary (read-only, fetched), new salary input, auto-computed `raise_amount` + `raise_percent` (display only, server recomputes anyway), effective_date picker, reason dropdown (annual_review / promotion / market_adjustment / correction / retention_bonus / performance_bonus / demotion / other), notes textarea.
- **Approval flow**: owner sees "Approve" / "Reject" buttons on pending rows. Approval triggers `users_sensitive.salary` update + `employment_history` row insert + notification to employee.
- **Validation feedback**: server returns 422 if `new_salary` is outside pay grade bounds — show inline error with the min/max for that grade.
- **Bulk view**: filter by status (pending/approved/rejected/applied) + reason.

**Permissions**: `create("label:keystoneHr")` at table level — HR+ can request. Owner-only for approval (server enforces).

**Routes**: `/(admin)/salary-changes` (new) + `/(admin)/salary-changes/[id]` (detail).

---

### 1.4 `/(advanced)/field-visit` — field visit check-in (Phase 2, deferred)

**Why**: We discussed a 4-table design for field executives visiting designated locations (door-to-door sales, field service engineers, etc.). The architecture doc covers it but no tables are provisioned and no screens exist. You said this is Phase 2 — not for launch.

**Where**: Add to `(advanced)` route group when built.

**UI** (sketch for Phase 2):
- **Field Locations catalog** (HR/admin): list of designated places with GPS coords + check-in radius. Add/edit/delete.
- **Today's Plan** (employee): list of plan items for today, in sequence. Each item shows location name + scheduled time + status (pending/visited/skipped).
- **Check-in flow**: tap a plan item → opens check-in sheet showing GPS (auto-captured), distance from location (computed), optional photo + notes. Submit creates a `field_checkins` row.
- **Ad-hoc check-in**: button to check in at any location, not just planned ones.
- **Manager view**: live map of where team members are right now (privacy concerns — opt-in only).

**Tables** (Phase 2): `field_locations`, `field_visit_plans`, `field_visit_plan_items`, `field_checkins`. Not yet provisioned on Appwrite — provision when Phase 2 starts.

**Routes**: `/(advanced)/field-visit` + `/(advanced)/field-visit/locations` (admin).

---

### 1.5 `/(auth)/accept-invite` — replaces employee self-registration

**Why**: Per F2 update (2026-08-23), we replaced self-registration with HR-initiated invites. The current `/(auth)/employee-register` screen is built around a self-registration flow (work email → OTP → verify) that no longer matches the architecture. It should be replaced with an invite-acceptance screen.

**Where**: Replace `app/(auth)/employee-register.tsx` and its components. Keep the route path `/accept-invite` for the invite email deep link.

**UI**:
- Pre-fill from URL params: `teamId`, `membershipId`, `secret` (from the invite email link).
- If user is already logged in (existing Appwrite account): show "Accept invite to join {companyName}" + a single "Accept" button. Calls `account.updateTeamMembership()` client-side, then `/api/sync-labels`.
- If new user (no Appwrite account): show "Set up your account" form — full_name, password (with strength meter), optional phone. On submit, calls `account.create()` then `account.updateTeamMembership()` then `/api/sync-labels`.
- Show company name + logo + inviter name as a "Welcome" hero (fetched by team ID).
- Error states: invalid/expired secret → "This invite has expired. Please ask your HR to resend." Already-accepted → "You're already a member of this company."
- Multi-team check: if user is already in another company, show a "Heads up — you're already a member of {otherCompany}. You'll be able to switch between companies after accepting." notice.

**Permissions**: Public (no auth needed for the screen itself — Appwrite validates the secret).

**Routes**: `/(auth)/accept-invite` (replaces `employee-register`).

---

## 2. EXISTING screens needing updates (7)

### 2.1 `/(tabs)/calendar` — leave screen (split-table redesign)

**Change**: The leave screen currently shows a single list of "My Requests" with status (`pending`/`approved`/`rejected`). With the two-table split (`leave_requests` for pending, `approved_leaves` for approved records), the screen must:

- **"My Requests" sub-tab**: query `leave_requests` table only (no `status` filter — entire table is pending). Show "Cancel" button (not "Approve/Reject" — employees can only cancel their own).
- **"My Leaves" sub-tab** (new, replaces "My Requests" approved filter): query `approved_leaves` table. Show historical approved leaves with `approved_by` + `approved_at`.
- **"Calendar" sub-tab**: query `approved_leaves` for the calendar grid (was `leave_requests WHERE status='approved'`).
- **"Team" sub-tab**: split into two lists — "Pending Approvals" (from `leave_requests`, manager can approve/reject) + "Approved Leaves" (from `approved_leaves`, read-only for team visibility).
- **Approve flow** (manager): tapping Approve creates `approved_leaves` row (client SDK) + deletes `leave_requests` row (client SDK) + updates `leave_balances.used_days` (client SDK) + creates notification + creates audit log. All client SDK, per the audit.
- **Reject flow**: deletes `leave_requests` row + sends notification with rejection reason + audit log.
- **Quick Apply form**: writes to `leave_requests` (no status field). Remove `status` field from the form data — it's no longer a thing.

**Files to update**: `app/(tabs)/calendar.tsx`, `components/screens/tabs/calendar/*`, `data.ts` mock data.

---

### 2.2 `/(helper)/payroll` — payroll screen (verifyPayroll status indicator)

**Change**: The `PayrollRunCard` currently shows a binary "Completed" / "In Progress" status. With the new `verifyPayroll` step (Tier 1 double-check), we need a 3rd status:

- `pending` (just started, no payslips yet)
- `in_progress` (computing payslips)
- `verifying` (verifyPayroll step running — recomputing totals to compare)
- `completed` (verified — final)
- `failed` (verifyPayroll mismatch — `error_message = 'verifyPayroll mismatch'`)

The "Failed" state needs a distinct visual (red badge with alert icon) + an "Investigate" button that opens the payroll_run detail showing the mismatch (expected total vs. actual total). HR must investigate before retrying.

The "Verifying" state needs a spinner — this can take 10-30 seconds for large companies.

**Files to update**: `app/(helper)/payroll.tsx`, `components/screens/helper/payroll/PayrollRunCard.tsx`, `data.ts` mock data.

---

### 2.3 `/(helper)/payroll` → payslip download button (client-side PDF)

**Change**: The "DOWNLOAD PAYSLIP" button currently implies a server-side PDF download. With PDFs now generated client-side via `jspdf`, the button should:

- Fetch the `payslips` row + `breakdown_json` (client SDK — per-row RLS enforces access).
- Show a brief loading state while `jspdf` renders.
- Trigger browser/mobile download of the generated PDF.
- Optional: write an `audit_logs` row (`action = 'payslip_viewed'`) for tracking.

The PDF design should match the current `SalaryBreakdownCard` layout (earnings/deductions/LOP sections + summary).

**Files to update**: `app/(helper)/payroll.tsx` download handler, new helper `lib/payslip-pdf.ts` (uses `jspdf` + `jspdf-autotable`).

---

### 2.4 `/(advanced)/offboarding` — finalize flow (3-step atomic revocation)

**Change**: The "Process Offboarding" button currently has no handler. It should now call `/api/offboarding/:id/finalize` (one of the 5 remaining API endpoints — Tier 1). The button needs:

- **Pre-flight confirmation modal**: explains what will happen — "This will permanently revoke James's access. They will be removed from the company team, all their sessions will be killed, and they will lose read access to their own payslips/documents. This cannot be undone."
- **Loading state**: shows progress through the 3 steps (1/3 removing team membership, 2/3 killing sessions, 3/3 rewriting RLS). For most users this completes in <2 seconds; for users with 100+ payslips/documents, it can take 5-10 seconds (may exceed Cloudflare Workers 30s — falls back to Appwrite CF).
- **Failure handling**: if the API returns 500 (partial failure), show "Offboarding partially completed. A safety-net job will finish the revocation within 24 hours. You can also retry now." with a Retry button.
- **Success state**: pipeline step 7 ("Offboarding Complete") turns green, the employee disappears from "Active Offboardings", and an audit log entry is created.

**Files to update**: `app/(advanced)/offboarding.tsx`, `components/screens/advanced/offboarding/ActionButtons.tsx`, new modal component for the confirmation.

---

### 2.5 `/(tabs)/profile` + `/(settings)/settings` — multi-team indicator

**Change**: With multi-team membership, the profile and settings screens should show all the companies the user belongs to + their role in each. Currently these screens assume a single company.

**UI changes**:
- Profile screen: add a "Companies" section showing all teams (logo, name, role, joined date). The current company is highlighted.
- Settings screen: add a "Switch Company" row (or reuse the TenantSwitcher component from §1.1) that opens the team picker.
- Sign-out flow: confirm "Sign out of all companies?" — single sign-out kills the entire Appwrite session (covers all teams).

**Files to update**: `app/(tabs)/profile.tsx`, `app/(settings)/settings.tsx`, related components.

---

### 2.6 `/(auth)/employee-register` — remove or replace

**Change**: As described in §1.5, this screen no longer matches the architecture (invite-only, no self-registration). Either delete it entirely (and remove the "Join your team" link from `/(auth)/login`) or replace it with the `accept-invite` screen.

**Recommendation**: replace with `accept-invite` (keeps the route path). Update the login screen's CTA from "Join your team" to "Have an invite link? Enter it here" → routes to `/accept-invite`.

**Files to update**: `app/(auth)/employee-register.tsx` (rename or replace), `app/(auth)/login.tsx` (update CTA), `components/screens/auth/employee-register/*` (rewrite or delete), `components/screens/auth/login/RegisterCompanyCta.tsx` (text update).

---

### 2.7 `app/demo.tsx` — demo menu (skills-marketplace removal)

**Change**: The skills-marketplace screen is marked "SCHEDULED FOR REMOVAL" in `01-screens.md`. The demo menu still lists it under "Advanced HR". Either:

- Remove the entry from the demo menu (cleanest — the screen still exists in code but is unreachable), OR
- Keep the entry but gray it out with a "Removing in Phase 3" badge.

**Files to update**: `app/demo.tsx`, `components/screens/demo/DemoScreenButton.tsx` (add a "deprecated" variant).

---

## 3. Backend-only features (intentionally no UI)

These features were added to the architecture but correctly have no screen — they're infrastructure.

| Feature | Why no UI |
|---|---|
| **`device_tokens` table** (Expo push) | The Expo app calls `getExpoPushToken()` automatically on first launch and registers the token via client SDK. No user-facing UI needed — it's transparent. |
| **`recomputeUserLabels()` + label sync** | Runs automatically after team membership changes. No user action needed. An optional admin debug view could show a user's current labels, but not needed for MVP. |
| **Caching (Upstash Redis)** | Server-side cache. No UI. The client-side cache (`@tanstack/react-query` with `staleTime`) is also transparent — no settings screen needed. |
| **Plans / Subscriptions** | Deferred to when Education ends (~1 year). No tables exist yet, no UI needed. When added, it'll be owner-only screens for billing + plan selection. |
| **Scheduled Cloud Functions** (`autoAccrueLeave`, `sendPendingReminderEmails`, `revokeAccessForTerminatedSafetyNet`) | Cron-triggered background jobs. No UI. Admins could optionally see "next scheduled run" timestamps in a system status screen, but not needed for MVP. |

---

## 4. New feature opportunities to consider (not committed)

These aren't in the current architecture but came up during the work. Each is a "would be nice" — not required for launch.

### 4.1 Document e-signatures

**Idea**: When HR uploads an employment contract or NDA, the employee should be able to e-sign it in-app (tap to sign, timestamp + IP captured).

**Why consider**: Many HRMS competitors (BambooHR, Rippling) offer this. Eliminates the "print, sign, scan, upload" loop.

**Effort**: 1-2 weeks. Requires a signature capture component (touch drawing on canvas) + a `document_signatures` table + audit logging.

### 4.2 Time tracking with project codes

**Idea**: Employees log time against project codes / cost centers, not just check-in/check-out. Useful for consultancies and agencies.

**Why consider**: Differentiates from basic attendance. Billing-relevant for project-based companies.

**Effort**: 1 week. New `time_entries` table + project code management screen + timesheet view.

### 4.3 Asset QR codes

**Idea**: Each asset (laptop, monitor, phone) gets a QR code sticker. Employees scan to report "I have this asset" during onboarding/offboarding.

**Why consider**: Eliminates manual asset-checklist errors during offboarding. The `assets` table already exists — just add a `qr_code` column.

**Effort**: 3-5 days. Generate QR codes (server-side, store as file), camera scanner component (Expo Camera), update asset assignment flow.

### 4.4 Compliance reporting

**Idea**: Pre-built reports for labor law compliance — working hours limits, overtime caps, leave utilization by demographic, etc.

**Why consider**: Required for enterprises in regulated industries (EU Working Time Directive, US FLSA, India Factories Act).

**Effort**: 2-3 weeks. New `compliance_reports` table + report templates + PDF generation (client-side, like payslips).

### 4.5 Compensation benchmarking

**Idea**: HR can compare their company's salaries against industry benchmarks (e.g., "your L4 engineers are paid 12% below market median").

**Why consider**: Helps HR make data-driven salary change decisions. The `salary_changes` screen could show a "market position" indicator per role.

**Effort**: 1-2 weeks + ongoing data subscription (Levels.fyi, Glassdoor API, or manual survey).

### 4.6 Manager dashboard with at-risk employees

**Idea**: A dashboard for managers showing "at-risk" direct reports — declined mood scores, unusual attendance patterns, overdue 1:1s, etc.

**Why consider**: Proactive retention tool. The data already exists (`mood_checkins`, `attendance_records`, `reviews`) — just needs an aggregation view.

**Effort**: 1 week. New `/(manager)/dashboard` route + computed risk scores.

---

## 5. Action items summary

### Build first (Phase A — required for launch)

| # | Screen | Effort | Notes |
|---|---|---|---|
| 1 | `TenantSwitcher` component | 2-3 days | Critical — every authenticated screen depends on `activeTenantId`. Without this, multi-team users see mixed data. |
| 2 | `/(auth)/accept-invite` (replaces employee-register) | 1-2 days | Required — the current employee-register screen doesn't match the invite-only flow. |
| 3 | `/(tabs)/calendar` leave screen update (split-table) | 2-3 days | Required — the current screen writes to a `status` field that no longer exists. App will crash. |
| 4 | `/(helper)/payroll` payslip PDF client-side | 1-2 days | Required — the current "DOWNLOAD PAYSLIP" button has no handler; PDFs must render client-side via `jspdf`. |
| 5 | `/(advanced)/offboarding` finalize flow | 1-2 days | Required — the "Process Offboarding" button has no handler; must call `/api/offboarding/:id/finalize`. |
| 6 | `/(tabs)/profile` + `/(settings)/settings` multi-team indicator | 1 day | Required — users in multiple companies need to see + switch their active team. |
| 7 | `app/demo.tsx` skills-marketplace removal | 0.5 day | Cleanup — remove or gray out the deprecated entry. |

**Phase A total**: ~10 days of UI work.

### Build second (Phase B — important but not blocking)

| # | Screen | Effort | Notes |
|---|---|---|---|
| 8 | `/(admin)/audit-logs` | 2-3 days | Important for compliance — admins+owners need to view audit trail. Not launch-blocking but should be in first release. |
| 9 | `/(admin)/salary-changes` | 3-4 days | Required to make salary changes (Tier 1 endpoint needs UI). Currently no way for HR to request a salary change in-app. |
| 10 | `/(helper)/payroll` verifyPayroll status indicator | 0.5 day | Small update to existing `PayrollRunCard` — add `verifying` + `failed` states. |

**Phase B total**: ~6 days of UI work.

### Defer to Phase 2

| # | Screen | Effort | Notes |
|---|---|---|---|
| 11 | `/(advanced)/field-visit` (4 screens) | 1-2 weeks | Per user decision — defer until a customer asks for field worker features. |

### Defer indefinitely (optional features from §4)

| # | Feature | Effort | Trigger to build |
|---|---|---|---|
| 12 | Document e-signatures | 1-2 weeks | When a customer asks "can employees sign contracts in-app?" |
| 13 | Time tracking with project codes | 1 week | When a customer in consulting/agency vertical signs up |
| 14 | Asset QR codes | 3-5 days | When a customer with >100 assets complains about offboarding asset checklists |
| 15 | Compliance reporting | 2-3 weeks | When expanding to regulated industries (EU, healthcare, finance) |
| 16 | Compensation benchmarking | 1-2 weeks + data subscription | When HR power users ask for market comparison data |
| 17 | Manager at-risk dashboard | 1 week | When retention becomes a sales objection |

---

## Final count

**Current demo**: 47 screens (per `01-screens.md`).
**Phase A additions/changes**: 5 new screens + 7 updates = 12 screens touched.
**Phase B additions**: 3 new screens + 1 update.
**Phase 2 deferred**: 4 new screens (field visit).

**After Phase A+B**: 47 - 1 (skills-marketplace removed) + 5 (new: tenant switcher, accept-invite, audit-logs, salary-changes, plus tenant switcher is a component not a screen so really 4) = ~50 screens.

The architecture is solid — these are UI gaps, not design gaps. Each gap has a clear contract in the docs (schema, API spec, or flows doc), so an engineer (or AI) can build against the spec without ambiguity.
