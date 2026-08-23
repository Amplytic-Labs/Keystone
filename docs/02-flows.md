# Phase 2 — User Flows

> **Scope**: Every meaningful end-to-end journey across screens, annotated with role required, data read/written, and backend path (direct TablesDB write vs Cloud Function).
> **Prerequisite**: Read [`02a-role-architecture.md`](./02a-role-architecture.md) first — every flow references the role matrix defined there.
> **Count**: 42 flows identified, grouped into 9 categories.

## How to read a flow

Each flow is documented as:

```
### F<N>. <Flow name>

**Trigger**: <what the user does to start the flow>
**Actor**: <role(s) that can perform this flow — see role matrix in 02a>
**Goal**: <the user's intent>
**Screens touched**: <ordered list of routes>
**Backend path**: <Cloud Function or direct TablesDB CRUD>
**Permission enforcement**: <which of the 4 layers applies at each step>

```mermaid
sequenceDiagram
    actor U as User
    participant UI as Screen
    participant SDK as Appwrite SDK
    participant CF as Cloud Function
    participant DB as TablesDB
    U->>UI: <action>
    UI->>SDK: <API call>
    SDK->>CF: <function execution>
    CF->>DB: <table operation>
    DB-->>CF: <result>
    CF-->>SDK: <response>
    SDK-->>UI: <state update>
    UI-->>U: <visible result>
```

**Step-by-step**:
1. <step description — what UI shows, what API call fires, what data is written, what's checked>
2. ...
3. ...

**Data written**: <table.column → value>
**Audit**: <what gets logged to audit_logs table>
```

---

## Category A — Authentication & Company Onboarding (6 flows)

### F1. Register a new company

**Trigger**: Visitor taps "Register Company" on `/(auth)/login` → fills `/(auth)/company-register` → taps Continue.
**Actor**: Unauthenticated visitor (becomes `owner` after flow).
**Goal**: Create a new company tenant + first admin account.
**Screens touched**: `/(auth)/login` → `/(auth)/company-register` → `/(admin)/company-setup` (6-step wizard) → `/(admin)/dashboard`.
**Backend path**: **Cloud Function** `createCompany` (sensitive — creates team, owner account, default roles, default config).

```mermaid
sequenceDiagram
    actor V as Visitor
    participant UI as /(auth)/company-register
    participant CF as createCompany()
    participant Auth as Appwrite Auth
    participant Teams as Teams API
    participant DB as TablesDB
    V->>UI: Enters company name, industry, size, country
    UI->>UI: Validates inputs (Step 1)
    V->>UI: Taps Continue → enters admin name, email, password (Step 2)
    V->>UI: Completes Steps 3-5 (departments, pay schedule, employee import)
    V->>UI: Taps Complete Setup (Step 6)
    UI->>CF: createCompany({ companyData, adminData, departments, paySchedule, importMethod })
    CF->>Auth: Create user account (email + password)
    Auth-->>CF: userId
    CF->>Teams: Create team with teamId = companyId, name = companyName, roles = ['owner','administrator','hr','manager','employee']
    Teams-->>CF: teamId (= companyId)
    CF->>Teams: createMembership({ teamId, userId, roles: ['owner'] })
    CF->>DB: Insert row into companies table (with companyId = teamId)
    CF->>DB: Insert row into users table (linking userId + companyId)
    CF->>DB: Insert rows into departments table (from Step 3)
    CF->>DB: Insert row into company_preferences table (default feature set based on company size)
    CF->>DB: Insert row into payscale_config table (from Step 4)
    CF-->>UI: Success + JWT
    UI->>UI: router.replace('/(admin)/dashboard')
```

**Step-by-step**:
1. Visitor taps "Register Company" on login screen.
2. Fills Step 1 (company name, industry, size, country) → taps Continue.
3. Fills Step 2 (admin name, email, password with strength meter, role = "Owner") → taps Continue.
4. Adds departments (Step 3) — quick-add chips + custom entries.
5. Configures pay schedule (Step 4) — frequency, currency, first pay date.
6. Chooses employee import method (Step 5) — CSV or fresh start.
7. Sees Step 6 complete screen → taps "Go to Dashboard".
8. `createCompany` Cloud Function fires — creates Appwrite account, Team (companyId), membership (owner role), company row, departments, payscale, default `company_preferences` with feature set based on team size picked in Step 1.

**Data written**:
- `companies`: name, industry, size, country, founded_date, owner_user_id, created_at.
- `users`: $id = userId, email, full_name, company_id = teamId, level = 11 (CEO), employment_status = "active", join_date = today, custom_permissions = [].
- `departments`: one row per department added in Step 3.
- `company_preferences`: enabled_features = default set for the team size (see Phase 4).
- `payscale_config`: pay_frequency, currency, first_pay_date, setup_payscale_later flag.
- Appwrite Team: id = companyId, name = companyName, roles = `['owner','administrator','hr','manager','employee']` + any custom roles created later.

**Permission enforcement**: Layer 1 (tenant isolation) is established when the Team is created. Future queries from this user will be scoped to this companyId. The `owner` role is auto-granted by Appwrite when the team creator becomes a member.

**Audit**: `audit_logs` row: action = `company_created`, actor = userId, target = companyId, timestamp.

---

### F2. Employee accepts an HR-initiated invite (invite-only — NO self-registration)

**Trigger**: HR / owner / administrator taps "Invite Employee" on `/(admin)/employee-mgmt` → enters the employee's work email → employee receives an invite email → employee clicks the invite link → sets a password (or signs in via SSO) → joins the company team with `employee` role.
**Actor**: Initiator = HR / administrator / owner (must already be a member of the company team). Completer = the invited employee.
**Goal**: Onboard a new employee via an explicit invite — there is NO self-registration path on Keystone. An unaffiliated user cannot create an account, request access, or join a company team without an existing HR/admin/owner explicitly sending them an invite.
**Screens touched**: `/(admin)/employee-mgmt` → (email) → `/(auth)/accept-invite` (new route — accepts `teamId`, `membershipId`, `secret` from the invite link).
**Backend path**: Cloud Function `inviteEmployee` (Execute Access = `Role.team(companyId, ['hr', 'administrator', 'owner'])`) — uses server-side API key to call Appwrite's `teams.createMembership({ teamId, email, roles: ['employee'], name, inviteHash })`. Appwrite sends the invite email containing a secret-protected deep link. Employee accepts via `account.updateTeamMembership(teamId, membershipId, userId, secret)`.

**Step-by-step**:
1. HR opens `/(admin)/employee-mgmt` → taps "Invite Employee" → fills a small form: employee full name, work email, department, level, role (`employee` by default; HR can grant additional roles later).
2. `inviteEmployee` CF fires — verifies caller's roles via the JWT — creates a Team membership in `pending` state with `roles: ['employee']` — sends invite email via Appwrite's built-in SMTP (or custom SMTP).
3. Employee receives email → taps "Accept Invite" → lands on `/(auth)/accept-invite?teamId=…&membershipId=…&secret=…`.
4. If the email isn't already linked to an Appwrite account, the accept-invite screen collects a password (creates the Appwrite account inline). If they already have an account (e.g. they used Keystone at a previous employer — see Attack 1 mitigation: this case must be REJECTED with "you must use a different email, or contact the previous employer to fully terminate your account first").
5. `account.updateTeamMembership(teamId, membershipId, userId, secret)` — Appwrite verifies the secret, flips membership to `active`.
6. CF `confirmEmployeeRegistration` (renamed → `confirmEmployeeInvite`) writes the `users` table row, sets default leave balances, sends a "Welcome to <Company>" notification.
7. Employee is now in the team with `employee` role. Frontend loads RoleContext → routes to `/(tabs)`.

**Permission enforcement**: Layer 1 (tenant) is granted ONLY when HR/admin/owner explicitly invites. No "request access" or "join your team" path exists. Layer 2 (functional role) is `employee` by default; HR can grant additional roles via `updateUserRoles` later.

**Multi-team membership is ALLOWED**: Keystone supports contractors, consultants, and founders who legitimately belong to multiple companies. `inviteEmployee` does NOT reject a user already in another company's team. A user in N companies gets the union of their RLS grants across all N tenants — this is by design.

**Tenant switcher requirement (multi-team UX safety)**: When `teams.list().length > 1` for a logged-in user, the frontend MUST:
1. Show a top-bar tenant indicator: "Operating as: <Company Name> ▾" with a dropdown to switch.
2. Store `activeTenantId` in `RoleContext`.
3. Include `Query.equal('company_id', activeTenantId)` on EVERY `tablesDB.listRows` / `tablesDB.getRow` call — even though RLS would return rows from all tenants the user belongs to, the query explicitly filters to the active tenant. This prevents the "mixed data" UX confusion where Alice sees Mallory Corp's users alongside Target Corp's.
4. Show a confirmation dialog before any cross-tenant action (upload to a bucket, write to a table) when the active tenant differs from the user's "primary" tenant (their oldest membership).
5. Bucket uploads default to the active tenant's bucket — never silently cross to another tenant's bucket.

This converts the multi-team "leak" from a UX confusion into a deliberate, user-initiated action with visible confirmation.

**Audit**: `audit_logs`: `action = employee_invited`, `actor = inviter.userId`, `target = inviteeEmail`. And `action = employee_invite_accepted`, `actor = newUserId`, `target = companyId`.

---

### F3. Sign in (email + password)

**Trigger**: User enters email + password on `/(auth)/login` → taps "Sign In".
**Actor**: Any authenticated user (owner / admin / hr / manager / employee).
**Goal**: Establish a session, load user profile + role context, route to the appropriate landing screen.
**Screens touched**: `/(auth)/login` → `/(tabs)` (for employee/hr/manager) OR `/(admin-tabs)` (for owner/admin).
**Backend path**: Direct SDK call — `account.createEmailPasswordSession()`.

**Step-by-step**:
1. User enters email + password.
2. SDK call `account.createEmailPasswordSession(email, password)` → Appwrite issues JWT.
3. Frontend calls `account.get()` → gets userId, email, name.
4. Frontend calls `teams.list()` → gets the user's teams. **May be 1 or more** (multi-team is supported — see F2 "Multi-team membership is ALLOWED").
5. If `teams.list().length === 0`: route to "no company" error screen (orphan account — contact support).
6. If `teams.list().length === 1`: set `activeTenantId = teams[0].$id` automatically. Proceed to step 8.
7. If `teams.list().length > 1`: show tenant picker modal. Default `activeTenantId` = the user's oldest membership (sorted by `joined` date). User can switch later via the top-bar tenant indicator.
8. For the active team, frontend calls `teams.getMembership({ teamId: activeTenantId, userId })` → gets the user's `roles[]` IN THAT TENANT. (Roles are per-membership, not global. A user can be `hr` in Company A and `employee` in Company B.)
9. Frontend queries TablesDB `users` table where `$id = userId` AND `company_id = activeTenantId` → gets `level`, `reports_to`, `custom_permissions`, `employment_status` for the active tenant. (A user has a separate `users` row per tenant they belong to — `users.$id` matches the Appwrite account ID but `users.company_id` distinguishes per-tenant profile.)
10. Frontend queries `company_roles` table filtered by `activeTenantId` for the user's custom roles in that tenant.
11. Frontend computes the effective permission set FOR THE ACTIVE TENANT ONLY and stores it in `RoleContext` + `SessionContext`.
12. Routes to `/(tabs)` if effective permissions include any employee-level access, OR `/(admin-tabs)` if user is owner/administrator in the active tenant.

**Switching tenants**: Tapping the top-bar tenant indicator re-runs steps 7-12 with the newly selected `activeTenantId`. No re-authentication needed (the JWT covers all teams). Every subsequent `tablesDB.listRows` call includes `Query.equal('company_id', activeTenantId)` to filter results to the active tenant.

**Data read**: `users` row (own, filtered by activeTenantId), `teams` membership (own, all), `company_roles` rows (filtered by activeTenantId + roles user has in that tenant).

**Permission enforcement**: User is reading their own data → `Role.user(userId)` on the users table row. Reading company_roles requires `Role.team(activeTenantId)` (any company member can read the role definitions — they're not secret, just the definitions).

---

### F4. Sign in via SSO (Google / Microsoft)

Same as F3 but step 2 is `account.createOAuth2Session(provider, redirectUrl)`. Appwrite handles the OAuth dance and returns a JWT. Everything else is identical.

---

### F5. Forgot password

**Trigger**: User taps "Forgot password?" on `/(auth)/login` → enters work email.
**Actor**: Any user (must use a registered email).
**Goal**: Trigger a password reset email.
**Screens touched**: `/(auth)/login` → `/(auth)/forgot-password` → confirmation screen.
**Backend path**: Direct SDK call — `account.createRecovery(email, redirectUrl)`.

**Step-by-step**:
1. User enters work email → taps "Send Reset Code".
2. SDK `account.createRecovery(email, 'https://app/reset-password')` → Appwrite sends reset email.
3. UI flips to confirmation state ("Check Your Email").
4. User clicks the link in the email → lands on a reset-password page (not in the demo, but a Phase 3 addition) → enters new password → `account.updateRecovery(userId, secret, newPassword)`.

**Permission enforcement**: Pre-auth flow, no permission needed.

---

### F6. Sign out

**Trigger**: User goes to `/(settings)/settings` → taps "Sign out of all devices".
**Actor**: Any authenticated user.
**Backend path**: Direct SDK — `account.deleteSessions()` (kills all sessions).

**Step-by-step**:
1. Tap "Sign out of all devices" → confirmation dialog.
2. Confirm → SDK deletes all sessions.
3. Frontend clears `RoleContext` + `SessionContext`.
4. Route to `/(auth)/login`.

**Audit**: `audit_logs`: action = `user_signed_out`, actor = userId.

---

## Category B — Leave Management (5 flows)

### F7. Apply for leave (employee self-service)

**Trigger**: Employee taps "Apply Leave" QuickAction on `/(tabs)/` Dashboard OR opens `/(tabs)/calendar` → "My Leave" tab → fills `QuickApplyForm` → taps "Submit Request".
**Actor**: Any employee (everyone has `employee` role).
**Goal**: Submit a leave request that routes to the user's manager for approval.
**Screens touched**: `/(tabs)/` → `/(tabs)/calendar` (My Leave tab).
**Backend path**: Direct TablesDB write — `tablesDB.createRow('leave_requests', {...}, [Permission.read(Role.user(requesterId)), Permission.read(Role.team(companyId, 'manager')), Permission.read(Role.team(companyId, ['hr', 'administrator', 'owner'])), Permission.update(Role.team(companyId, ['manager', 'hr', 'administrator', 'owner']))])`.

```mermaid
sequenceDiagram
    actor E as Employee
    participant UI as /(tabs)/calendar
    participant SDK as Appwrite SDK
    participant DB as TablesDB (leave_requests)
    participant CF as notifyManager()
    E->>UI: Opens QuickApplyForm
    UI->>UI: Validates: leave type, dates, reason
    E->>UI: Taps "Submit Request"
    UI->>SDK: tablesDB.createRow('leave_requests', {...}, permissions)
    SDK->>DB: Insert row with RLS: read=user+manager+hr+owner, update=manager+hr+owner
    DB-->>SDK: rowId
    UI->>SDK: functions.createExecution('notifyManager', { leaveRequestId })
    SDK->>CF: notifyManager()
    CF->>CF: Look up requester.reports_to → manager.userId
    CF->>CF: Send push notification + in-app notification
    CF-->>SDK: 200 OK
    SDK-->>UI: Leave request submitted
    UI-->>E: Shows success toast, updates MyRequestsList
```

**Step-by-step**:
1. Employee opens Calendar tab → "My Leave" sub-tab.
2. Sees leave balances (read from `leave_balances` table where `user_id = self`).
3. Fills QuickApplyForm: leave type (6 options), date range, half-day switch, reason.
4. Taps "Submit Request" → SDK inserts row into `leave_requests` table with RLS permissions for the user + their manager + HR/owner.
5. Frontend fires `notifyManager` Cloud Function → looks up `users.reports_to` for the requester → sends notification.
6. UI updates `MyRequestsList` to show the new request with status "pending".

**Data written**:
- `leave_requests`: requester_id, leave_type, start_date, end_date, is_half_day, reason, status = "pending", created_at.
- `notifications`: target_user_id = manager.userId, type = "leave_request", payload = { leaveRequestId }, read = false.

**Permission enforcement**: Layer 1 (tenant isolation — row's read permissions include only `Role.team(companyId, ...)`). Layer 2 (functional role — manager can read+update, hr/owner can read+update). Layer 3 (user-specific — requester can read their own request via `Role.user(requesterId)`).

**Audit**: `audit_logs`: action = `leave_request_submitted`, actor = requesterId, target = leaveRequestId.

---

### F8. Approve / Reject a leave request (manager)

**Trigger**: Manager sees a pending request in `/(tabs)/calendar` Team tab → Pending Approvals section → taps Approve or Reject.
**Actor**: `manager` (only the requester's direct manager) OR `hr` / `administrator` / `owner` (anyone with override authority).
**Goal**: Move the request to "approved" or "rejected", update leave balance, notify the employee.
**Screens touched**: `/(tabs)/calendar` (Team tab).
**Backend path**: Cloud Function `approveLeave` (sensitive — updates balances + sends notifications + writes audit log).

**Step-by-step**:
1. Manager opens Calendar → Team tab → sees "Pending Approvals" with 3 mock requests (will be live in Phase 3).
2. Taps "Approve" on a request → `approveLeave` Cloud Function fires.
3. Function checks: caller's roles include `manager` AND `users.reports_to` of the requester === caller's userId (or caller is hr/administrator/owner).
4. If pass: updates `leave_requests.status = 'approved'`, decrements `leave_balances.used_days` for that leave type, sends notification to the requester.
5. If reject: updates `leave_requests.status = 'rejected'`, sends notification to the requester with the rejection reason (prompted from manager).
6. UI updates the list to remove the approved/rejected item.

**Data written**:
- `leave_requests`: status, approved_by, approved_at, rejection_reason (if rejected).
- `leave_balances`: used_days (incremented if approved).
- `notifications`: target_user_id = requester, type = "leave_approved" or "leave_rejected".
- `audit_logs`: action = `leave_approved` / `leave_rejected`, actor = manager.userId, target = leaveRequestId.

**Permission enforcement**: Layer 2 (Cloud Function execute access = `Role.team(companyId, ['manager', 'hr', 'administrator', 'owner'])` + inside-function check that the manager is in the approval chain).

---

### F9. Browse company leave calendar (any employee)

**Trigger**: Employee opens `/(tabs)/calendar` → "Calendar" sub-tab.
**Actor**: Any employee.
**Goal**: See the company-wide leave calendar (which teammates are away on which days) — visibility limited to dates + types (not reasons).
**Screens touched**: `/(tabs)/calendar` (Calendar tab).
**Backend path**: Direct TablesDB read — `tablesDB.listRows('leave_requests', queries: [Query.equal('status', 'approved'), Query.greaterThanEqual('end_date', monthStart), Query.lessThanEqual('start_date', monthEnd)])`.

**Step-by-step**:
1. Employee opens Calendar → "Calendar" sub-tab.
2. Frontend queries `leave_requests` where status = approved AND dates overlap the current month.
3. The query returns only approved requests visible to the user (RLS enforces: requester can see their own; manager can see their reports'; hr/owner can see all).
4. Frontend renders the calendar grid with colored markers per request.
5. Below the calendar: "Upcoming Holidays" reads from `holidays` table where companyId = current (RLS: any team member can read).

**Permission enforcement**: Layer 1 (tenant) + Layer 2 (functional role — what fields are visible). The query returns the row, but the row's RLS limits which rows are returned to which users. An employee sees only their own approved requests; a manager sees their reports' + their own; HR/owner see all.

**Note on privacy**: The `reason` field on `leave_requests` is sensitive (e.g. "medical appointment"). RLS rule: `reason` is readable only by `Role.user(requesterId)` + `Role.team(companyId, ['hr', 'administrator', 'owner'])`. Other team members see only the dates + leave type, not the reason. This requires either (a) a separate `leave_request_reasons` table with stricter RLS, or (b) returning the row without the reason field for non-privileged viewers via a Cloud Function. Option (a) is cleaner — see Phase 3 schema.

---

### F10. Browse team away list (manager)

**Trigger**: Manager opens `/(tabs)/calendar` → "Team" sub-tab → "Team Away" list.
**Actor**: `manager` (sees direct reports) OR `hr`/`administrator`/`owner` (see all).
**Goal**: See who on the team is currently away or upcoming.
**Backend path**: Direct TablesDB read with role-scoped query.

**Permission enforcement**: Manager RLS rule: `Permission.read(Role.team(companyId, 'manager'))` + inside-query filter `requester.reports_to = calling user`. This is implemented via a Cloud Function `getTeamAway` that accepts no parameters (reads calling user from context) and returns the filtered list.

---

### F11. View leave balances (self)

**Trigger**: Employee opens `/(tabs)/calendar` → "My Leave" tab → sees `LeaveBalanceRow`.
**Actor**: Any employee.
**Backend path**: Direct TablesDB read — `tablesDB.listRows('leave_balances', queries: [Query.equal('user_id', self.$id)])`.

**Permission enforcement**: Layer 3 (user-specific) — `Permission.read(Role.user(userId))` on each `leave_balances` row. Only the owner of the balance can read it.

---

## Category C — Employee Profile & Self-Service (5 flows)

### F12. View own profile

**Trigger**: User taps "Profile" bottom-tab.
**Actor**: Any employee (sees own profile only).
**Backend path**: Direct TablesDB read — `tablesDB.getRow('users', self.$id)`.

**Permission enforcement**: Layer 3 — `Role.user(self.$id)` read on own row.

---

### F13. Edit own profile (limited fields)

**Trigger**: Employee taps "Edit" on `/(tabs)/profile` → opens an edit sheet (not in demo, to be added).
**Actor**: Any employee.
**Editable fields**: `avatar_url`, `phone`, `location`, `emergency_contact_name`, `emergency_contact_phone`.
**Non-editable fields** (HR/admin only): `job_title`, `level`, `reports_to`, `department_id`, `employment_type`, `employment_status`, `salary_grade`.
**Backend path**: Direct TablesDB update — `tablesDB.updateRow('users', self.$id, { phone, location, ... })`. The RLS rule allows update on own row for these specific fields. Appwrite doesn't have field-level RLS, so we use a Cloud Function `updateOwnProfile` that validates the input shape and rejects attempts to change restricted fields.

**Permission enforcement**: Cloud Function execute access = `Role.team(companyId, 'employee')` (any employee). Inside-function check: reject if input contains restricted field names.

---

### F14. View colleague profile (basic info only)

**Trigger**: User taps an employee card in `/(tabs)/employees` directory.
**Actor**: Any employee.
**Goal**: See basic info (name, role, department, avatar) but NOT sensitive info (salary, emergency contact, custom permissions).
**Backend path**: Cloud Function `getEmployeePublicProfile({ userId })` — returns a curated subset of fields.

**Permission enforcement**: Function execute access = `Role.team(companyId)` (any company member). Inside-function check: if calling user is hr/administrator/owner OR is the target user's direct manager, return full profile. Otherwise return only public fields: `full_name`, `job_title`, `department_id`, `avatar_url`, `employment_status`, `join_date`.

---

### F15. Check in / Check out (daily attendance)

**Trigger**: Employee taps "Check In" button on `/(tabs)/` Dashboard's `CheckInCard`.
**Actor**: Any employee.
**Goal**: Record today's check-in time (and check-out time later).
**Backend path**: Cloud Function `recordAttendance({ action: 'check_in' | 'check_out', timestamp })`.

**Step-by-step**:
1. Employee opens Dashboard → sees CheckInCard showing "Check In" button.
2. Taps "Check In" → `recordAttendance` fires with `action: 'check_in'`, `timestamp: now`.
3. Function checks: does an `attendance_records` row exist for this user + today? If yes, reject. If no, insert row with `check_in_time = now`, `is_late = check_in_time > company.work_start_time + grace_period`.
4. UI flips to "Checked-in" state, starts work-hours counter (live `Date.now() - checkInTime`).
5. Later, employee taps "Check Out" → function updates `attendance_records.check_out_time = now`, `work_hours = check_out_time - check_in_time`.
6. UI updates to show work hours.

**Data written**:
- `attendance_records`: user_id, date, check_in_time, check_out_time, work_hours, is_late, overtime_hours, exception_notes.
- `audit_logs`: action = `attendance_check_in` / `attendance_check_out`.

**Permission enforcement**: Function execute access = `Role.team(companyId, 'employee')`. Inside-function check: `targetUserId === callingUserId` (employee can only record their own attendance).

---

### F16. View own attendance history

**Trigger**: Employee opens `/(helper)/attendance` from dashboard shortcut.
**Actor**: Any employee.
**Backend path**: Direct TablesDB read — `tablesDB.listRows('attendance_records', queries: [Query.equal('user_id', self.$id), Query.greaterThanEqual('date', monthStart)])`.

**Permission enforcement**: Layer 3 — `Role.user(userId)` on each row.

---

## Category D — Employee Self-Service Modules (8 flows)

### F17. Browse / upload documents

**Trigger**: Employee opens `/(employee)/documents` → taps Upload OR browses existing docs.
**Actor**: Any employee (for own docs) + HR/admin/owner (for any employee's docs).
**Backend path**: Direct SDK Storage upload — `storage.createFile('employee-documents', fileId, file, [Permission.read(Role.user(employeeId)), Permission.read(Role.team(companyId, ['hr', 'administrator', 'owner'])), Permission.update(Role.team(companyId, 'hr')), Permission.delete(Role.team(companyId, 'owner'))])`. Then a TablesDB row in `documents` table records metadata.

**Step-by-step**:
1. Employee opens Documents screen.
2. Taps Upload → file picker → selects PDF/JPG.
3. SDK `storage.createFile` uploads to `employee-documents` bucket with per-file RLS.
4. SDK `tablesDB.createRow('documents', { employee_id, file_id, document_type, uploaded_at, expiry_date?, status })` records metadata.
5. UI adds the new doc to the list.
6. Recent activity card updates.

**Data written**: `documents` table row + Storage file.

**Permission enforcement**: Layer 4 (custom permission overrides) — if the doc type is "NID" or "passport", additional Cloud Function `verifyDocument` may run asynchronously (HR triggers it).

---

### F18. Mood check-in (wellness)

**Trigger**: Employee opens `/(employee)/wellness` → taps an emoji in `MoodCheckInCard`.
**Actor**: Any employee.
**Backend path**: Direct TablesDB write — `tablesDB.createRow('mood_checkins', { user_id, mood_score, timestamp }, [Permission.read(Role.user(userId)), Permission.read(Role.team(companyId, ['hr', 'administrator', 'owner']))])`.

**Step-by-step**:
1. Employee taps emoji (5 = Amazing, 4 = Good, 3 = Okay, 2 = Low, 1 = Stressed).
2. SDK writes `mood_checkins` row.
3. UI flips to "Checked In Today!" green state.
4. `WellnessScoreCard` recomputes (reads last 7 mood checkins).
5. `MoodTrendChart` updates.

**Permission enforcement**: Layer 3 (user-specific read) + Layer 2 (HR can read for aggregate analytics, but the row's RLS prevents employee A from seeing employee B's moods).

---

### F19. Give recognition (kudos)

**Trigger**: Employee taps `GiveRecognitionFab` on `/(employee)/recognition`.
**Actor**: Any employee.
**Backend path**: Cloud Function `giveRecognition({ toUserId, type, message, points })` — because it updates the recipient's points balance atomically + writes a feed entry + notifies the recipient.

**Step-by-step**:
1. Employee taps FAB → opens GiveRecognition dialog (to be added — currently FAB is no-op).
2. Selects recipient (search by name), recognition type (5 options), message, points (1-100).
3. Submits → `giveRecognition` fires.
4. Function validates: caller has enough points to give (or unlimited if owner/admin).
5. Inserts row into `recognitions` table.
6. Increments `users.recognition_points_given` for caller + `users.recognition_points_received` for recipient.
7. Sends notification to recipient.

**Permission enforcement**: Function execute access = `Role.team(companyId, 'employee')`. Inside-function check: caller must be a company member + has sufficient points.

---

### F20. Submit expense claim

**Trigger**: Employee opens `/(advanced)/expenses` → taps FAB → opens New Expense dialog (to be added).
**Actor**: Any employee.
**Backend path**: Cloud Function `submitExpense({ amount, category, merchant, date, receipt_file_id, description })`.

**Step-by-step**:
1. Employee taps FAB → fills New Expense form: amount, category (Travel/Meals/Office/Equipment), merchant, date, description, uploads receipt photo.
2. Receipt uploads to `expense-receipts` Storage bucket with RLS (read = self + approver chain).
3. `submitExpense` inserts `expense_claims` row with status = "pending", routes to the employee's manager for approval (or auto-approves if amount < company.auto_approval_threshold).

**Permission enforcement**: Function execute access = `Role.team(companyId, 'employee')`.

---

### F21. Apply for time off (employee self-service variant)

Same as F7 but from the `/(employee)/time-off` screen (employee self-service view, distinct from the manager/team calendar view in `/(tabs)/calendar`). The backend path is identical.

---

### F22. View own payslip

**Trigger**: Employee opens `/(helper)/payroll` → taps "DOWNLOAD PAYSLIP" or taps a row in `PreviousPayslipsList`.
**Actor**: Any employee (for own payslips).
**Backend path**: Cloud Function `generatePayslip({ payslipId })` — generates the PDF server-side (so the employee can't forge it) and either returns a download URL or saves it to Storage with RLS.

**Step-by-step**:
1. Employee taps "DOWNLOAD PAYSLIP" on `SalarySummaryCard`.
2. `generatePayslip` fires.
3. Function checks: caller is the payslip's owner OR has `manage_payroll` permission OR is hr/administrator/owner.
4. Function renders payslip PDF using server-side template (with company logo, employee name, earnings, deductions, net pay).
5. Uploads PDF to `payslips` Storage bucket with RLS: read = employee + hr + administrator + owner.
6. Returns the file download URL.
7. Frontend triggers download.

**Permission enforcement**: Function execute access = `Role.team(companyId, 'employee')` (any employee can call it for their own payslip) + inside-function check that `payslip.user_id === callingUserId` OR caller has elevated role.

---

### F23. Submit travel request

**Trigger**: Employee opens `/(advanced)/travel` → taps "New Request" → fills `NewRequestDialog`.
**Actor**: Any employee.
**Backend path**: Cloud Function `submitTravelRequest({ title, destination, purpose, start_date, end_date, estimated_cost })`.

**Step-by-step**:
1. Employee opens Travel → taps "New Request".
2. Dialog opens → fills Trip Title, Destination, Purpose (select), Start Date, End Date.
3. Taps "Submit Request" → function inserts `travel_trips` row with status = "pending_approval".
4. Function routes to approver chain: manager (for any amount) → administrator (for amounts > manager_threshold) → owner (for amounts > admin_threshold).
5. Sends notifications to first approver.

**Permission enforcement**: Function execute access = `Role.team(companyId, 'employee')`.

---

### F24. Helpdesk ticket

**Trigger**: Employee opens `/(advanced)/helpdesk` → taps FAB → opens New Ticket dialog (to be added).
**Actor**: Any employee (raising) + IT/HR/Facilities/Payroll (resolving).
**Backend path**: Cloud Function `createTicket({ subject, category, description, priority })`.

**Step-by-step**:
1. Employee opens Helpdesk → taps FAB.
2. Fills subject, category (5 options), description, priority.
3. Submits → function inserts `tickets` row with status = "open", auto-assigns to the right team based on category.
4. Sends notification to assignee.

**Permission enforcement**: Function execute access = `Role.team(companyId, 'employee')`.

---

## Category E — HR / Manager Functions (10 flows)

### F25. Add new employee (HR)

**Trigger**: HR opens `/(admin)/employee-mgmt` → taps "Add Employee" → fills new employee form.
**Actor**: `hr` / `administrator` / `owner`.
**Backend path**: Cloud Function `addEmployee({ email, full_name, job_title, department_id, level, reports_to, employment_type, join_date, salary, send_invite })`.

**Step-by-step**:
1. HR taps "Add Employee" → opens add employee form (Phase 3 addition).
2. Fills employee details.
3. Taps "Save" → `addEmployee` function fires.
4. Function creates Appwrite user account (with random temp password, sends invite email).
5. Function creates Team membership with roles = `['employee']`.
6. Function inserts `users` table row.
7. Function initializes `leave_balances` rows (one per leave type, pro-rated for join date).
8. Function creates an onboarding case (links to default onboarding template).
9. Sends invite email.

**Data written**: Appwrite user + Team membership + `users` row + `leave_balances` rows + `onboarding_cases` row + email sent.

**Permission enforcement**: Function execute access = `Role.team(companyId, ['hr', 'administrator', 'owner'])`.

**Audit**: `audit_logs`: action = `employee_added`, actor = caller.userId, target = newUserId.

---

### F26. Change employee salary (HR/admin)

**Trigger**: HR opens `/(admin)/employee-mgmt` → expands employee card → taps "Change Salary" → fills modal.
**Actor**: `hr` / `administrator` / `owner`.
**Backend path**: Cloud Function `changeSalary({ targetUserId, new_salary, effective_date, reason })`.

**Step-by-step**:
1. HR opens employee mgmt → searches employee → expands card → taps "Change Salary".
2. Modal opens → enters new salary, effective date, reason (6 options).
3. Sees approval workflow warning (Manager Review → HR Approval → Finance Confirmation).
4. Taps "Submit Change Request" → function inserts `salary_changes` row with status = "pending".
5. Function routes to approval chain: requester's manager → HR head → Finance head (depending on amount thresholds).
6. Once all approvers approve → function updates `users.salary` + `users.salary_grade` + creates a `payscale_history` row.

**Permission enforcement**: Function execute access = `Role.team(companyId, ['hr', 'administrator', 'owner'])` + inside-function check for `manage_payroll` custom permission.

**Audit**: `audit_logs`: action = `salary_change_requested`, `salary_change_approved`, `salary_change_rejected` (one per step).

---

### F27. Promote employee

**Trigger**: HR opens `/(admin)/employee-mgmt` → expands employee card → taps "Promote".
**Actor**: `hr` / `administrator` / `owner`.
**Backend path**: Cloud Function `promoteEmployee({ targetUserId, new_position, new_grade, effective_date, notes })`.

Similar to F26 — creates a `promotions` row → routes through approval chain → on final approval, updates `users.job_title`, `users.level`, `users.salary_grade`.

**Audit**: `audit_logs`: action = `promotion_requested`, `promotion_approved`.

---

### F28. Transfer / Demote employee

**Trigger**: HR opens `/(admin)/employee-mgmt` → taps "Transfer/Demote".
**Actor**: `hr` / `administrator` / `owner`.
**Backend path**: Cloud Function `transferOrDemote({ targetUserId, action: 'transfer' | 'demote', new_department_id?, new_position?, new_level?, reason })`.

For demote, reason is required. Updates `users.department_id`, `users.job_title`, `users.level` on approval.

**Audit**: `audit_logs`: action = `transfer_requested`, `demote_requested`.

---

### F29. Change employee status (terminate, notice period, etc.)

**Trigger**: HR opens `/(admin)/employee-mgmt` → taps "Status Change".
**Actor**: `hr` / `administrator` / `owner` (terminate requires administrator/owner).
**Backend path**: Cloud Function `changeEmploymentStatus({ targetUserId, new_status, last_working_date?, termination_reason?, schedule_exit_interview? })`.

For terminate/inactive:
- Last working date is required.
- Termination reason (7 options) is required.
- "Schedule Exit Interview" switch creates an `offboarding_cases` row.
- "Irreversible Action" warning shown to user before they can submit.

Once confirmed:
- Updates `users.employment_status`.
- If "terminated": initiates offboarding flow (F35).
- Revokes team membership after last_working_date (via a scheduled Cloud Function).

**Permission enforcement**: Function execute access = `Role.team(companyId, ['hr', 'administrator', 'owner'])` for notice period, `Role.team(companyId, ['administrator', 'owner'])` for terminate.

---

### F30. Run payroll

**Trigger**: HR/admin opens `/(helper)/payroll` → taps "RUN PAYROLL".
**Actor**: `hr` / `administrator` / `owner` (or custom role with `manage_payroll` permission).
**Backend path**: Cloud Function `runPayroll({ pay_period, branch_id? })` — sensitive.

**Step-by-step**:
1. HR opens Payroll screen → sees current month's pending payroll run.
2. Taps "RUN PAYROLL" → confirmation dialog ("This will compute net pay for all active employees. Continue?").
3. Confirms → `runPayroll` fires.
4. Function fetches all `users` where `company_id = companyId` AND `employment_status = 'active'`.
5. For each employee: computes earnings (basic + HRA + allowances + bonuses), deductions (PF + TDS), LOP adjustments (from attendance_records), net pay.
6. Creates `payslips` row per employee.
7. Creates a `payroll_runs` row summarizing the batch.
8. Updates `payroll_run_status` to "completed".
9. Sends notifications to all employees ("Your payslip for {month} is ready").

**Permission enforcement**: Function execute access = `Role.team(companyId, ['hr', 'administrator', 'owner'])`. Inside-function check for `manage_payroll` custom permission.

**Audit**: `audit_logs`: action = `payroll_run_started`, `payroll_run_completed`. Each payslip creation also logs.

---

### F31. Add candidate (recruitment)

**Trigger**: HR opens `/(hr)/recruitment` → taps "Add Candidate" → fills dialog.
**Actor**: `hr` / `administrator` / `owner` (or custom role with `manage_recruitment` permission).
**Backend path**: Direct TablesDB write — candidate is not yet an employee, so no Team membership needed. `tablesDB.createRow('candidates', {...}, [Permission.read(Role.team(companyId, ['hr', 'administrator', 'owner'])), Permission.update(Role.team(companyId, ['hr', 'administrator', 'owner'])), Permission.delete(Role.team(companyId, 'owner'))])`.

**Step-by-step**:
1. HR taps "Add Candidate" → dialog opens.
2. Fills Full Name, Email (with duplicate check), Applied Position, Resume upload (Storage), Source (6 options), Initial Notes.
3. Taps "Add Candidate" → SDK inserts `candidates` row + uploads resume to `candidate-resumes` Storage bucket.
4. UI adds the candidate to the list (stage = "applied").
5. Pipeline stats update.

**Permission enforcement**: Direct write with RLS — only hr/administrator/owner can read/update.

---

### F32. Advance / Reject / Offer candidate

**Trigger**: HR taps a candidate → expands → taps Advance / Reject / Offer.
**Actor**: `hr` / `administrator` / `owner`.
**Backend path**: Cloud Function `advanceCandidate({ candidateId, action: 'advance' | 'reject' | 'offer', notes })`.

**Step-by-step**:
1. HR expands a candidate card → enters interview notes.
2. Taps Advance → function updates `candidates.stage = next_stage`, logs the transition in `candidate_stage_history`.
3. OR taps Reject → function updates `candidates.stage = 'rejected'`, `candidates.rejection_reason`.
4. OR taps Offer → function creates `offers` row, sends offer email to candidate.

**Permission enforcement**: Function execute access = `Role.team(companyId, ['hr', 'administrator', 'owner'])`.

---

### F33. Rate Key Result (manager mode in performance)

**Trigger**: Manager opens `/(hr)/performance` → toggles Manager Mode → expands a goal → taps stars on each KR.
**Actor**: `manager` (only for direct reports) OR `hr` / `administrator` / `owner` (for anyone).
**Backend path**: Direct TablesDB update — `tablesDB.updateRow('key_results', krId, { rating, rated_by, rated_at })`.

**Step-by-step**:
1. Manager opens Performance → toggles Manager Mode.
2. Sees list of goals for their direct reports (filtered by `users.reports_to = callingUserId`).
3. Expands a goal → sees Key Results.
4. Taps stars (1-5) on each KR.
5. SDK updates `key_results.rating`, `key_results.rated_by`, `key_results.rated_at`.
6. When all KRs of a goal are rated, frontend computes weighted average and displays "Final Rating: X.X / 5.0".
7. Frontend updates `goals.final_rating` + `goals.status = 'rated'`.

**Permission enforcement**: Layer 2 (functional role) — `Permission.update(Role.team(companyId, ['manager', 'hr', 'administrator', 'owner']))` on `key_results` rows. Inside-function check (for the frontend query that lists goals): manager sees only their reports' goals.

---

### F34. Initiate offboarding

**Trigger**: HR opens `/(advanced)/offboarding` → taps "Process Offboarding" on a current employee card. OR triggered automatically by `changeEmploymentStatus` (F29) when status = "terminated".
**Actor**: `hr` / `administrator` / `owner` (or custom role with `manage_offboarding` permission).
**Backend path**: Cloud Function `initiateOffboarding({ targetUserId, last_working_date, reason })`.

**Step-by-step**:
1. HR opens Offboarding screen → sees active offboardings list.
2. Taps "Process Offboarding" on an employee → `initiateOffboarding` fires.
3. Function creates `offboarding_cases` row with 7-step pipeline.
4. Function generates Asset Return Checklist (from `assets` where assignee = targetUserId).
5. Function schedules Exit Interview (creates `exit_interviews` row, sends calendar invite).
6. Sends notification to the employee + their manager.
7. UI updates to show the new case in Active Offboardings.

**Permission enforcement**: Function execute access = `Role.team(companyId, ['hr', 'administrator', 'owner'])`.

---

### F35. Finalize offboarding (irreversible)

**Trigger**: HR/admin taps "Process Offboarding" on a case that has all checklist items completed.
**Actor**: `administrator` / `owner` only.
**Backend path**: Cloud Function `processOffboarding({ caseId })` — irreversible.

**Step-by-step**:
1. HR completes all 5 asset checkboxes.
2. Confirms exit interview is done.
3. Taps "Process Offboarding" → confirmation dialog with strong warning.
4. Confirms → `processOffboarding` fires.
5. Function: revokes Team membership (after last_working_date via scheduled task), archives `users` row (sets `employment_status = 'terminated'`, `terminated_at = now`), generates final payslip, sends COBRA/benefits continuation info, etc.
6. UI removes the case from active list.

**Permission enforcement**: Function execute access = `Role.team(companyId, ['administrator', 'owner'])`.

---

## Category F — Admin / Owner Functions (5 flows)

### F36. Company setup wizard (first-run)

Already covered in F1 (Register a new company). The 6-step wizard is the company setup flow.

---

### F37. Configure company settings

**Trigger**: Admin opens `/(admin)/company-settings` → edits General / Departments / Locations / Policies tabs.
**Actor**: `administrator` / `owner`.
**Backend path**: Direct TablesDB update for each tab.

**Permission enforcement**: Layer 2 — RLS on `companies`, `departments`, `locations`, `holidays`, `time_off_policies`, `document_policies` tables: `Permission.update(Role.team(companyId, ['administrator', 'owner']))`.

---

### F38. Configure payscale

**Trigger**: Admin opens `/(admin)/payscale-config` → edits pay grades / salary structures / deductions.
**Actor**: `administrator` / `owner`.
**Backend path**: Direct TablesDB update with RLS.

**Permission enforcement**: Layer 2 — `Permission.update(Role.team(companyId, ['administrator', 'owner']))` on `pay_grades`, `salary_structures`, `deductions_benefits` tables.

---

### F39. Bulk import employees (CSV)

**Trigger**: Admin opens `/(admin)/data-import` → selects Employees → uploads CSV → maps columns → starts import.
**Actor**: `administrator` / `owner`.
**Backend path**: Cloud Function `bulkImportEmployees({ csv_data, column_mapping, send_invitations })`.

**Step-by-step**:
1. Admin selects "Employees" import type.
2. Uploads CSV file.
3. Maps source columns to target fields.
4. Previews first 5 rows.
5. Toggles "Send invitation emails" switch.
6. Taps "Start Import" → function fires.
7. Function processes CSV row-by-row, calling `addEmployee` for each.
8. Returns summary: 4 imported, 1 with warnings, 0 failed.
9. UI shows Complete screen with "Go to Dashboard" button.

**Permission enforcement**: Function execute access = `Role.team(companyId, ['administrator', 'owner'])`.

---

### F40. Configure onboarding template

**Trigger**: Admin opens `/(admin)/onboarding-builder` → creates/edits a template → configures tasks/documents/automation.
**Actor**: `administrator` / `owner`.
**Backend path**: Direct TablesDB write with RLS.

---

## Category G — Owner-Only Functions (3 flows)

### F41. Create custom role

**Trigger**: Owner opens `/(admin)/company-settings` → Roles tab (Phase 3 addition) → taps "New Role".
**Actor**: `owner` only (or custom role with `manage_custom_roles` permission).
**Backend path**: Cloud Function `createCustomRole({ name, description, permissions[] })`.

**Step-by-step**:
1. Owner taps "New Role" → enters name (e.g. "Treasurer"), description.
2. Selects from the fixed permission key enum (`manage_payroll`, `view_all_salaries`, etc.).
3. Taps Save → function inserts `company_roles` row.
4. Function calls `teams.update` to add the new role string to the team's `roles[]` array (so it becomes a valid membership role).
5. UI adds the role to the list.

**Permission enforcement**: Function execute access = `Role.team(companyId, 'owner')` + inside-function check for `manage_custom_roles` custom permission.

**Audit**: `audit_logs`: action = `custom_role_created`, actor = owner.userId, target = roleId.

---

### F42. Grant custom role / permission to a user

**Trigger**: Owner opens `/(admin)/employee-mgmt` → expands employee → taps "Manage Roles" (Phase 3 addition).
**Actor**: `owner` only (or custom role with `manage_custom_roles` permission).
**Backend path**: Cloud Function `updateUserRoles({ targetUserId, addRoles[], removeRoles[], addCustomPermissions[], removeCustomPermissions[] })`.

**Step-by-step**:
1. Owner selects an employee.
2. Toggles roles on/off (hr, manager, administrator, custom roles).
3. Optionally grants direct permission overrides (from the permission key enum).
4. Taps Save → function:
   - Updates Team membership (delete + recreate with new roles).
   - Updates `users.custom_permissions[]`.
5. UI updates.

**Permission enforcement**: Function execute access = `Role.team(companyId, 'owner')`.

**Audit**: `audit_logs`: action = `user_roles_updated`, actor = owner.userId, target = targetUserId, payload = `{added: [...], removed: [...]}`.

---

### F43. Transfer ownership / Delete company

**Trigger**: Owner opens `/(settings)/settings` → Company Settings → taps "Transfer Ownership" or "Delete Company" (Phase 3 additions, with strong confirmation dialogs).
**Actor**: `owner` only.
**Backend path**: Cloud Functions `transferOwnership({ newOwnerId })` and `deleteCompany({ confirmString })`.

**Permission enforcement**: Function execute access = `Role.team(companyId, 'owner')`.

**Audit**: Critical — `audit_logs`: action = `ownership_transferred` / `company_deleted`.

---

## Category H — Announcements & Notifications (2 flows)

### F44. Post a company announcement

**Trigger**: Owner/admin/HR opens `/(admin)/dashboard` → types in `AnnouncementsSection.TextInput` → taps Send.
**Actor**: `owner` / `administrator` / `hr`.
**Backend path**: Cloud Function `createAnnouncement({ title, body, category, is_pinned })`.

**Step-by-step**:
1. Owner/admin/HR types announcement text in the dashboard's announcements section.
2. Taps Send → function inserts `announcements` row.
3. Function sends in-app notification to all company members.
4. Announcement appears at the top of `/(tabs)/announcements` (if pinned → featured card).

**Permission enforcement**: Function execute access = `Role.team(companyId, ['hr', 'administrator', 'owner'])`.

---

### F45. View / filter notifications

**Trigger**: User taps bell icon on dashboard OR opens `/(settings)/notifications`.
**Actor**: Any employee (sees own notifications only).
**Backend path**: Direct TablesDB read — `tablesDB.listRows('notifications', queries: [Query.equal('target_user_id', self.$id)])`.

**Permission enforcement**: Layer 3 — `Role.user(userId)` read on each `notifications` row.

---

## Category I — Analytics & Reports (2 flows)

### F46. View HR reports

**Trigger**: HR opens `/(hr)/reports`.
**Actor**: `hr` / `administrator` / `owner`.
**Backend path**: Cloud Function `getHRReport({ period })` — aggregates data from multiple tables (headcount, attrition, attendance, cost per employee).

**Permission enforcement**: Function execute access = `Role.team(companyId, ['hr', 'administrator', 'owner'])`.

---

### F47. View advanced analytics (People Analytics)

**Trigger**: HR/exec opens `/(advanced)/advanced-analytics`.
**Actor**: `administrator` / `owner` (or custom role with `view_company_financials` permission).
**Backend path**: Cloud Function `getAdvancedAnalytics({ time_period })` — heavy aggregation: hiring trends, attrition, diversity, flight risk, department engagement.

**Permission enforcement**: Function execute access = `Role.team(companyId, ['administrator', 'owner'])` + inside-function check for `view_company_financials` custom permission.

---

## Summary: 47 flows across 9 categories

| Category | # Flows | Primary actor(s) |
|----------|---------|------------------|
| A. Auth & Company Onboarding | 6 | Unauthenticated → owner |
| B. Leave Management | 5 | employee / manager / hr |
| C. Employee Profile & Self-Service | 5 | employee |
| D. Employee Self-Service Modules | 8 | employee |
| E. HR / Manager Functions | 10 | hr / manager / administrator / owner |
| F. Admin / Owner Functions | 5 | administrator / owner |
| G. Owner-Only Functions | 3 | owner |
| H. Announcements & Notifications | 2 | owner/admin/hr + any employee |
| I. Analytics & Reports | 2 | hr / administrator / owner |
| **Total** | **47** | |

## Cloud Function inventory (extracted from flows)

| Function | Execute access | Sensitive? | Why |
|----------|----------------|-----------|-----|
| `createCompany` | `Role.users()` | Yes | Creates team + owner account. |
| `requestEmployeeRegistration` | `Role.users()` | No | Sends OTP. |
| `confirmEmployeeRegistration` | `Role.users()` | Yes | Creates pending membership. |
| `approveEmployeeRegistration` | `Role.team(c, ['hr','administrator','owner'])` | Yes | Grants team access. |
| `notifyManager` | `Role.team(c, 'employee')` | No | Sends notification. |
| `approveLeave` | `Role.team(c, ['manager','hr','administrator','owner'])` | Yes | Updates balances. |
| `recordAttendance` | `Role.team(c, 'employee')` | No | Self-service. |
| `getTeamAway` | `Role.team(c, ['manager','hr','administrator','owner'])` | No | Filtered by reports. |
| `updateOwnProfile` | `Role.team(c, 'employee')` | No | Field whitelist. |
| `getEmployeePublicProfile` | `Role.team(c)` | No | Curated subset. |
| `addEmployee` | `Role.team(c, ['hr','administrator','owner'])` | Yes | Creates account + membership. |
| `changeSalary` | `Role.team(c, ['hr','administrator','owner'])` | Yes | Approval workflow. |
| `promoteEmployee` | `Role.team(c, ['hr','administrator','owner'])` | Yes | |
| `transferOrDemote` | `Role.team(c, ['hr','administrator','owner'])` | Yes | |
| `changeEmploymentStatus` | `Role.team(c, ['hr','administrator','owner'])` (notice) / `Role.team(c, ['administrator','owner'])` (terminate) | Yes | |
| `runPayroll` | `Role.team(c, ['hr','administrator','owner'])` | Yes | Generates payslips. |
| `generatePayslip` | `Role.team(c, 'employee')` (own) + `Role.team(c, ['hr','administrator','owner'])` (anyone) | Yes | Server-side PDF. |
| `advanceCandidate` | `Role.team(c, ['hr','administrator','owner'])` | No | |
| `giveRecognition` | `Role.team(c, 'employee')` | No | |
| `submitExpense` | `Role.team(c, 'employee')` | No | |
| `approveExpense` | `Role.team(c, ['manager','hr','administrator','owner'])` + custom permission | Yes | |
| `submitTravelRequest` | `Role.team(c, 'employee')` | No | |
| `approveTravel` | `Role.team(c, ['manager','hr','administrator','owner'])` + custom permission | Yes | |
| `createTicket` | `Role.team(c, 'employee')` | No | |
| `updateTicket` | `Role.team(c, ['hr','administrator','owner'])` | No | |
| `initiateOffboarding` | `Role.team(c, ['hr','administrator','owner'])` | Yes | |
| `processOffboarding` | `Role.team(c, ['administrator','owner'])` | Yes (irreversible) | |
| `bulkImportEmployees` | `Role.team(c, ['administrator','owner'])` | Yes | |
| `createCustomRole` | `Role.team(c, 'owner')` + custom perm | Yes | |
| `updateUserRoles` | `Role.team(c, 'owner')` + custom perm | Yes | |
| `transferOwnership` | `Role.team(c, 'owner')` | Yes (irreversible) | |
| `deleteCompany` | `Role.team(c, 'owner')` | Yes (irreversible) | |
| `getHRReport` | `Role.team(c, ['hr','administrator','owner'])` | No | |
| `getAdvancedAnalytics` | `Role.team(c, ['administrator','owner'])` + custom perm | No | |
| `createAnnouncement` | `Role.team(c, ['hr','administrator','owner'])` | No | |
| `verifyDocument` | `Role.team(c, ['hr','administrator','owner'])` | No | |

**Total: 35 Cloud Functions.** All sensitive ones (15) have execute access restricted to elevated roles. All irreversible ones (4 — `processOffboarding`, `transferOwnership`, `deleteCompany`, `changeEmploymentStatus` with terminate) require owner/administrator.

---

## What Phase 3 will build from these flows

Each flow becomes either:
- A Cloud Function spec (15 sensitive functions listed above + a few more utility functions), OR
- A direct TablesDB CRUD pattern with documented RLS rules (the rest).

The TablesDB schema in Phase 3 will have one table per data entity touched by these flows. The RLS rules will be derived from the "Permission enforcement" annotations above.
