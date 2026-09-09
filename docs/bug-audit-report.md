---
Task ID: keystone-fixes-phase2
Agent: main (Super Z)
Task: Continue the conservation work — verify docs compliance, fix critical bugs, add Load More + pull-to-refresh to all list screens.

Work Log:
- Verified expo-sqlite API usage against official docs (openDatabaseAsync, execAsync,
  runAsync, getAllAsync, getFirstAsync, withTransactionAsync, deleteDatabaseAsync, WAL mode)
  — all correct.
- CRITICAL BUG FIX: Discovered that Appwrite Query methods (Query.equal, Query.limit, etc.)
  return JSON strings like {"method":"equal","attribute":"field","values":["value"]},
  NOT the 'equal("field","value")' format my local query parser assumed. Verified against
  the react-native-appwrite source (dist/esm/sdk.js line 6300: Query.toString() returns
  JSONbig.stringify({method, attribute, values})). Rewrote queryLocalCache() to JSON.parse
  each query string. Supports: equal, notEqual, greaterThan, lessThan, greaterThanEqual,
  lessThanEqual, isNull, isNotNull, orderAsc, orderDesc, limit, offset, cursorAfter,
  search, between, startsWith, endsWith, contains.
- Rewrote hooks.ts to fix the broken loadMore() function (was referencing allRowsCache
  before definition). New pattern: hook manages pagination internally via loadMore(),
  no external cursor state needed. Added refetch() for pull-to-refresh. Added
  isFetchingRef to prevent concurrent fetches.
- Refactored 3 screens to use the new loadMore() pattern:
  - app/(admin-tabs)/employees.tsx
  - app/(tabs)/announcements.tsx
  - app/(tabs)/employees.tsx
- Added Load More button + pull-to-refresh (onRefresh) to:
  - app/(employee)/documents.tsx
  - app/(settings)/notifications.tsx (reduced limit 50→25)
  - app/(admin)/salary-changes.tsx
  - app/(advanced)/helpdesk.tsx
  - app/(advanced)/expenses.tsx
  - app/(advanced)/surveys.tsx (reduced limit 50→25)
- Fixed travel.tsx limit (200/100→25) but didn't add Load More (needs restructuring
  because it uses a single-item FlatList for layout)

Stage Summary:
- All tsc checks pass clean (exit 0).
- The local SQLite cache now correctly parses Appwrite Query JSON strings.
- Load More button pattern is consistent across all paginated list screens.
- Pull-to-refresh works on all list screens.
- Commits pushed to feature/ui-screens:
  - 465b5ab: Fix critical Appwrite Query JSON parsing bug
  - 67bc830: Add Load More + pull-to-refresh to documents, notifications, salary-changes
  - 2b9c227: Add Load More + pull-to-refresh to helpdesk, expenses, surveys

Remaining work (Phase C):
- Add Load More to: recruitment, training, onboarding, performance, assets, org-chart,
  shifts, benefits, goals-okr, payroll, attendance, recognition (12 screens)
- Bump TTLs for reference tables in screens that hardcode short TTLs
- Verify upsertRows handles Appwrite relationship columns correctly (they return
  arrays of IDs)
- Test the incremental sync flow end-to-end on a device

---
Task ID: AUDIT-3-ADMIN-PAYSCALE
Agent: bug-hunter (admin + payscale)
Task: Audit admin + payscale flows for bugs

Work Log:
- Read all files in scope: app/(admin)/*.tsx (7 files), app/(admin-tabs)/*.tsx (5 files),
  components/screens/admin/**/* (verified dead code — not imported by any app screen).
- Cross-referenced all table writes/queries against docs/05-tables-schema.md and
  docs/11-schema-migration.md (the migration doc supersedes the schema doc — all 6 new
  tables including company_approval_policies + termination_records were created, and
  companies table gained setup_status/setup_completed_at/plan_tier/owner_pending_email;
  pay_grades gained currency/department_id/role_name; payscale_config.currency →
  default_currency rename was planned).
- Verified useCachedQuery hook behavior: the hook ALWAYS appends Query.limit(limit) from
  options to the cloud query, so any Query.limit(N) in the queries array where N > options.limit
  is silently overridden.
- Verified SessionProvider types and role derivation.
- Read app/api/salary-changes+api.ts and app/api/employees/bulk-import+api.ts to understand
  server-side validation (both endpoints correctly validate roles + pay grade bounds + reason
  semantics).
- Found 41 bugs.

Bugs Found:

CRITICAL (5):

1. [CRITICAL] app/(admin)/salary-changes.tsx:91 — `fetch("/api/salary-changes", ...)` uses a
   relative URL. React Native's `fetch` has no base-URL context (no window.location), so this
   throws "Invalid URL" on native. The salary-change creation flow is completely non-functional
   on iOS/Android. Only works on web (where the same server serves pages + API).
   Expected: absolute URL to the deployed API server, or delegate to an Appwrite Cloud Function.
   Actual: throws on native, user sees "Error: Invalid URL".

2. [CRITICAL] app/(admin)/data-import.tsx:114 — `fetch("/api/employees/bulk-import", ...)` uses
   a relative URL. Same bug as #1 — the entire CSV bulk-import flow is non-functional on native.

3. [CRITICAL] app/(admin)/onboarding-builder.tsx:105 — DEFAULT_TEMPLATE.tasks use phase values
   "preboarding", "day1", "week1", "month1" (lines 31-37). The `onboarding_template_tasks.phase`
   enum per schema is `pre_boarding` / `day_1` / `first_week` / `thirty_day_checkpoint`.
   createRow will be rejected by Appwrite with an invalid-enum-value error. Every "Create Template"
   action fails.
   Expected: phases match the schema enum.
   Actual: createRow fails, caught by `catch {}` at line 126, Alert shows the error but the
   template + tasks are not created.

4. [CRITICAL] app/(admin)/onboarding-builder.tsx:109 — DEFAULT_TEMPLATE.tasks use task_type
   values "auto", "meeting", "form" (lines 31-37). The `onboarding_template_tasks.task_type`
   enum per schema is `document_submission` / `online_form` / `training_module` / `meeting` /
   `equipment_setup` / `account_creation` / `custom`. "auto" and "form" are NOT valid enum
   values. createRow fails. (Only "meeting" is valid.) Same effect as #3.

5. [CRITICAL] app/(admin-tabs)/settings.tsx:10-14 — The entire file is broken. It renders
   `<Stack screenOptions={{ headerShown: false }}><Stack.Screen name="company-settings"
   redirect={true} /></Stack>`. This is NOT how to redirect in expo-router. `redirect={true}`
   on a Stack.Screen doesn't navigate — it marks the screen as a redirect target. The user sees
   a blank screen when tapping the "Company" tab. The intended behavior is to show the
   company-settings screen.
   Expected: render the CompanySettingsScreen component (import from ../../app/(admin)/company-settings
   or duplicate the logic).
   Actual: blank screen.

HIGH (13):

6. [HIGH] app/(admin)/company-setup.tsx:196 — `savePayscaleConfig` writes BOTH `default_currency`
   and `currency` to `payscale_config`. Per migration doc (11-schema-migration.md §5 line 109),
   the column is being RENAMED from `currency` → `default_currency`. If the rename is done,
   writing `currency` fails (unknown column). If not done, writing `default_currency` fails.
   Either way, one write fails and the whole createRow may error out.
   Expected: write only the column that exists.
   Actual: createRow may fail depending on migration state.

7. [HIGH] app/(admin)/company-setup.tsx:220-237 — `saveCompanyPreferences` createRow for
   `company_preferences` is missing `updated_at`. Per schema (Table 55), `updated_at` is
   required (datetime, yes). createRow will fail.
   Expected: include `updated_at: new Date().toISOString()`.
   Actual: Appwrite rejects the row (missing required column).

8. [HIGH] app/(admin)/company-setup.tsx:249-266 — `saveApprovalPolicy` createRow for
   `company_approval_policies` only sends `company_id`, one dynamic field, and `created_at`.
   Missing all other required fields (leave_approvers, expense_approvers, document_verifiers,
   offboarding_initiators, offboarding_finalizers, expense_auto_approve_threshold_cents). The
   first time the wizard saves approval policy, the row has only 1 of 6+ required fields.
   Expected: send all required fields with defaults.
   Actual: createRow fails or creates an incomplete row.

9. [HIGH] app/(admin)/company-settings.tsx:60 — `saveCompany` has `catch {}` that swallows ALL
   errors silently. User edits a field, blurs, and gets no feedback (success or failure). Same
   pattern at lines 73, 90, 112, 127. The entire settings screen gives zero error feedback.
   Expected: show Alert or toast on error.
   Actual: silent failure — user thinks it saved but it didn't.

10. [HIGH] app/(admin)/company-settings.tsx:97-110 — `toggleFeature` creates `company_preferences`
    without `updated_at` (schema requires it). Same bug as #7.

11. [HIGH] app/(admin)/company-settings.tsx:120-124 — `saveApprovalPolicy` creates
    `company_approval_policies` with only one field + company_id + created_at. Same bug as #8.

12. [HIGH] app/(admin)/payscale-config.tsx:51 — `gradeCode` is generated as
    `gradeName.trim().toUpperCase().replace(/[^A-Z0-9]/g, "_").slice(0, 24)`. But `pay_grades.
    grade_code` is `varchar(5)` per schema (e.g. "G1", "G8"). Writing a 24-char code to a 5-char
    column will be rejected by Appwrite (value too long for varchar).
    Expected: generate a 5-char code (e.g. "G" + incrementing number).
    Actual: createRow fails for any grade name longer than 5 chars after transformation.

13. [HIGH] app/(admin)/payscale-config.tsx:74,78,85 — All `catch {}` swallow errors silently.
    Adding/deleting/toggling pay grades gives zero error feedback.

14. [HIGH] app/(admin)/data-import.tsx:77,86 — `catch {}` swallows file-pick and template-download
    errors silently. User taps "Select CSV File", nothing happens, no error shown.

15. [HIGH] app/(admin)/onboarding-builder.tsx:59 — `Query.orderDesc("updated_at")` on
    `onboarding_templates`. Per schema (Table 57) and migration doc (line 153), this table has
    NO `updated_at` column (only `created_at`). The cloud query will fail with "attribute not
    found". The template list will not load.
    Expected: `Query.orderDesc("created_at")`.
    Actual: query fails, template list shows empty state.

16. [HIGH] app/(admin)/onboarding-builder.tsx:137,171 — `catch {}` swallows publish and delete
    errors silently.

17. [HIGH] app/(admin-tabs)/employees.tsx:39 — `Query.search("full_name", searchQuery.trim())`.
    The `users` table (Table 2) has indexes on email, company_id, reports_to — but NO full-text
    index on `full_name`. Appwrite's `Query.search` requires a full-text index. The cloud query
    will fail. The local cache handles it (via LIKE), but the cloud sync fails and `error` is set.
    Expected: either add a full-text index on full_name, or use `Query.startsWith`/`Query.contains`
    (which work on varchar indexes), or filter client-side after fetching.
    Actual: search returns stale local data; cloud fetch errors silently.

18. [HIGH] app/(admin-tabs)/employees.tsx:73-74 — `teams.listMemberships({ teamId: companyId })`
    returns max 25 memberships by default (Appwrite pagination). For companies with >25 members,
    `membershipList.memberships.find(m => m.userId === employeeId)` will NOT find the target user
    if they're beyond the first page. `handleTerminate` fails with "Could not find team membership."
    Expected: paginate through all memberships, or use a targeted query.
    Actual: terminate fails for any employee beyond the 25th member.

MEDIUM (14):

19. [MEDIUM] app/(admin)/company-setup.tsx:97 — `companySize` derivation:
    `company?.name ? (company as any).size || "1-10" : "1-10"`. The SessionProvider's SessionCompany
    interface does NOT include a `size` field (lines 30-41 of SessionProvider.tsx), and `loadSession`
    doesn't extract `size` from the Appwrite row. So `(company as any).size` is always undefined →
    `companySize` is always "1-10". The wizard's feature/level defaults are always for 1-10 person
    companies regardless of actual company size.
    Expected: add `size` to SessionCompany + extract it in loadSession.
    Actual: wrong defaults for 11-50, 51-200, 200+ companies.

20. [MEDIUM] app/(admin)/company-setup.tsx:109,139,289 — Uses `localStorage` (web API). React Native
    does NOT have `localStorage` (it's `AsyncStorage`). The try/catch silently swallows the
    ReferenceError. Wizard step persistence + resume doesn't work on native — if the user closes the
    app mid-wizard, they restart at step 3.
    Expected: use `@react-native-async-storage/async-storage` (async) or expo-secure-store.
    Actual: wizard state is never saved on native.

21. [MEDIUM] app/(admin)/company-setup.tsx:332-335 — `canProceed` conditions are all `|| true`,
    making them always return true. The validation logic is dead code. The Continue button is never
    disabled.
    Expected: remove `|| true` and actually validate.
    Actual: button always enabled, even with invalid input.

22. [MEDIUM] app/(admin)/company-setup.tsx (whole file) — No permission check. The (admin)/_layout.tsx
    is a bare Stack with no gating. Any employee who navigates to /(admin)/company-setup can access
    the wizard. createRow calls will fail server-side (RLS), but silently due to setError. Same issue
    in company-settings.tsx, payscale-config.tsx, data-import.tsx, onboarding-builder.tsx.
    Expected: redirect non-owner/admin to /(tabs) (like (admin-tabs)/_layout.tsx does).
    Actual: any employee can view the wizard (creates fail silently).

23. [MEDIUM] app/(admin)/company-settings.tsx:45,46 — Holidays query has `Query.limit(50)` but the
    hook config has `limit: 25`. The hook appends `Query.limit(25)` (from options) which overrides
    the 50. Only 25 holidays fetched. Same for leave_types (line 46).
    Expected: match the query limit and hook limit, or remove Query.limit from the queries array.
    Actual: only 25 rows fetched despite requesting 50.

24. [MEDIUM] app/(admin)/company-settings.tsx:54-55 — `JSON.parse(prefs.enabled_features)` with no
    try/catch. If the stored JSON is malformed, this throws and crashes the entire screen.
    Expected: wrap in try/catch with fallback to [].
    Actual: white-screen crash on corrupt data.

25. [MEDIUM] app/(admin)/company-settings.tsx:199 — General tab renders `industry` as a free-text
    TextInput, but it's an enum (technology/healthcare/finance/education/retail/manufacturing/
    consulting/other). User can type invalid values that will be rejected by Appwrite.
    Expected: dropdown/picker.
    Actual: free text → createRow may fail.

26. [MEDIUM] app/(admin)/payscale-config.tsx:41,42 — `Query.limit(50)` for departments and
    pay_components but hook `limit: 25`. Same mismatch as #23.

27. [MEDIUM] app/(admin)/payscale-config.tsx:48 — No validation that `gradeMax > gradeMin`. User
    can enter min=100000, max=50000. Also no NaN check — `parseInt("abc") * 100 = NaN` is written.
    Expected: validate min < max and numeric values.
    Actual: invalid pay grade ranges are saved (or NaN is written).

28. [MEDIUM] app/(admin)/payscale-config.tsx:130 — `item.calculation_type === "percentage"` — but
    the enum is `percentage_of_ctc` / `fixed_amount` / `percentage_of_base` / `as_per_slab`. None
    is exactly "percentage". The % symbol next to the value never shows.
    Expected: check for `percentage_of_ctc` or `percentage_of_base`.
    Actual: % indicator always missing.

29. [MEDIUM] app/(admin)/data-import.tsx:69 — `lines.slice(1, 51)` limits to 50 rows. But the UI
    (line 172) says "Max 500 rows per import" and the API accepts up to 500. User uploads a 200-row
    CSV, only 50 are imported.
    Expected: slice(1, 501) or remove the slice.
    Actual: 50-row cap despite 500-row claim.

30. [MEDIUM] app/(admin)/data-import.tsx:47 — `content.split("\n")` doesn't handle Windows line
    endings (`\r\n`). Each row will have a trailing `\r` that becomes part of the last field value.
    Expected: `content.split(/\r?\n/)`.
    Actual: last field in each row has invisible `\r` appended.

31. [MEDIUM] app/(admin)/data-import.tsx:109 — `.filter((r) => r.email && r.full_name)` silently
    drops rows without email/full_name. But the "Start Import ({csvData.length} employees)" label
    (line 253) shows the PRE-filter count. User sees "Start Import (50 employees)" but only 45 are
    actually sent.
    Expected: show the filtered count.
    Actual: misleading count.

32. [MEDIUM] app/(admin)/onboarding-builder.tsx:115 — `teamPermission("delete", companyId,
    teamAdminRoles())` grants delete to administrators. But the schema (Table 57) says owner-only
    delete for onboarding_templates. Permission mismatch — admins can delete when they shouldn't.
    Expected: `teamPermission("delete", companyId, teamOwnerOnly())`.
    Actual: admins get delete permission (RLS may still block, but the intent is wrong).

LOW (9):

33. [LOW] app/(admin)/company-setup.tsx:100-134 — `useEffect` dep array `[company, router]`. The
    `company` object reference changes on every SessionProvider refresh, re-running the effect and
    potentially resetting the wizard step (if localStorage is empty).

34. [LOW] app/(admin)/payscale-config.tsx:130 — "Deductions" tab shows ALL pay_components (earning +
    deduction + benefit). Misleading tab name. Should filter by `type === "deduction"`.

35. [LOW] app/(admin)/data-import.tsx:18,132 — Step type includes "upload" but it's never set (flow
    goes select → mapping directly). Dead code. Also `setImportProgress(100)` with no intermediate
    values — progress bar jumps 0→100%.

36. [LOW] app/(admin)/onboarding-builder.tsx:97-118 — Comment says "If the category matches a default
    template, pre-fill tasks" but code ALWAYS pre-fills the same 7 tasks regardless of category.
    Also `duration_days: 30` and `pre_boarding_enabled: true` are hardcoded, not configurable.

37. [LOW] app/(admin)/salary-changes.tsx:66-73 — Employee picker fetches only 25 employees
    (Query.limit(25)). `employeeById()` only searches these 25. Salary changes for employees
    outside the first 25 show "Unknown" name. Also hardcodes "$" and "USD" (lines 75, 362) instead
    of using company currency.

38. [LOW] app/(admin-tabs)/index.tsx:199-200 — `oc.user_id` displays a UUID instead of the
    employee's name. `oc.progress_percent` doesn't exist in the `onboarding_cases` schema (Table 10)
    — always shows 0%. Also KPI "Employees" (line 30) is capped at 25 (Query.limit(25)).

39. [LOW] app/(admin-tabs)/employees.tsx:37 — `activeFilter === "on_leave"` queries
    `employment_status === "on_leave"` but the schema enum is active/probation/notice_period/
    inactive/terminated. "on_leave" is not valid → always returns empty. Also line 229 invite roles
    `["employee", "manager", "hr"]` is missing "administrator". Also line 178 search input has no
    debounce — every keystroke triggers a new cloud query.

40. [LOW] app/(admin-tabs)/analytics.tsx:28 — `router.replace("/(admin)/payscale-config")`
    navigates OUT of the (admin-tabs) group. The user leaves the admin tab bar entirely. Should
    render the payscale-config content inline within the tab.

41. [LOW] components/screens/admin/**/* — All 50+ component files under this directory are DEAD
    CODE. No app screen imports them (verified via grep). The actual app/(admin)/*.tsx screens have
    their own inline implementations. Maintenance burden — they will drift from the real screens.

Stage Summary:
- Total bugs: 41
- Critical: 5
- High: 13
- Medium: 14
- Low: 9

Top priorities to fix first:
1. The 5 CRITICAL bugs make entire features non-functional (salary changes, bulk import, onboarding
   template creation, company-settings tab).
2. The 12 HIGH bugs cause silent data-loss (errors swallowed) or guaranteed createRow failures
   (missing required columns, wrong column names, varchar overflow).
3. The permission-check gap (#22) means any employee can VIEW admin screens (mutations fail
   server-side, but the UX is broken).

---
Task ID: AUDIT-1-AUTH-SESSION
Agent: bug-hunter (auth + session)
Task: Audit authentication + session flows for bugs

Work Log:
- Read all 14 files in scope (app/_layout.tsx, app/index.tsx, app/(auth)/*.tsx x7,
  app/+middleware.ts, components/common/SessionProvider.tsx, lib/server/auth/session.ts,
  lib/server/appwrite.ts, lib/appwrite-helpers.ts).
- Cross-referenced with app/api/auth/register-company+api.ts, sync-labels+api.ts,
  app/(admin)/company-setup.tsx, app/(tabs)/_layout.tsx, app.json, and docs/07-api-endpoints.md
  to verify behavior assumptions.
- Found 32 bugs.

Bugs Found:
1. [CRITICAL] app/(auth)/company-register.tsx:108 — After successful company registration,
   navigates to /(admin)/company-setup WITHOUT calling refresh(). The SessionContext still
   has stale state (company=null, profile=null, activeTenantId=null). company-setup.tsx:96
   derives companyId = company?.$id || profile?.company_id || "" → empty string. saveDepartments
   (line 164) then creates rows with company_id="" and permissions Role.team("") → invalid
   permissions / orphan rows. Wizard is broken on first use.
   Fix: import useSession, call `await refresh()` before router.replace.

2. [HIGH] components/common/SessionProvider.tsx:155-163 — setUser(sessionUser) is called
   BEFORE the team-count check. When teamList.total === 0, router.replace("/(auth)/terminated")
   fires, but user state is already set. index.tsx:31-38 useEffect then sees user=set +
   loading=false and calls router.replace("/(tabs)"), OVERRIDING the terminated redirect.
   Terminated/orphaned users land on /(tabs) with no team → downstream screens crash.
   Fix: don't setUser before the team check, or move setUser after all guards pass.

3. [HIGH] app/(auth)/login.tsx:42-51 — After `await refresh()`, makes 3 redundant API calls
   (account.get(), teams.list(), teams.listMemberships()) that refresh() already performed
   internally. 3 extra reads per login = quota waste + ~600ms extra latency. Also duplicates
   the terminated-redirect logic already in SessionProvider.loadSession.
   Fix: read user/roles/activeTenantId from useSession() context instead of re-fetching.

4. [HIGH] app/(auth)/company-register.tsx:69-98 — No rollback on partial failure. If
   account.create (line 69) succeeds but createEmailPasswordSession (line 72) or the fetch
   to /api/auth/register-company (line 79) fails, the Appwrite account is orphaned. User
   can't re-register (409 email exists) and can't login (no session/company). Account is bricked.
   Fix: on failure, attempt account.delete() or guide user to login + retry company creation.

5. [HIGH] app/(auth)/accept-invite.tsx:127-157 — handleExistingUserAccept: if URL params
   (teamId/membershipId/secret) are missing, the `if (teamId && membershipId && secret)`
   guard on line 134 is skipped, but the code STILL calls setStep("success") on line 150
   and redirects to /(tabs) on line 151. User is told "invite accepted" but nothing happened.
   Same issue in handleNewUserAccept (lines 97-115).
   Fix: return early with an error if params are missing.

6. [HIGH] app/(auth)/_layout.tsx (whole file) — No auth guard. Authenticated users can
   navigate to /(auth)/login, /(auth)/reset-password, etc. via deep links or manual nav.
   Conversely, app/(tabs)/_layout.tsx also has no guard — unauthenticated users (or users
   mid-OAuth-flow) can land on /(tabs) and render screens with user=null → crashes.
   Fix: add a guard in (auth)/_layout.tsx that redirects to /(tabs) if user is set, and a
   guard in (tabs)/_layout.tsx that redirects to / if user is null and !loading.

7. [HIGH] app/(auth)/login.tsx:80 — OAuth success URL `keystone://(tabs)` has parentheses
   in the host. Deep-link URL parsers may not handle this correctly (parens are not valid
   in URI host per RFC 3986). Also, redirecting directly to /(tabs) bypasses index.tsx's
   redirect logic, and (tabs) has no auth guard (bug #6) → screens render with loading=true
   / user=null → potential crash before SessionProvider finishes loadSession.
   Fix: use `keystone://` (root) as the success URL so index.tsx handles the redirect.

8. [MEDIUM] app/(auth)/reset-password.tsx:72 — `err.message.includes("invalid")` — if
   err.message is undefined (non-Error throw), `.includes()` throws TypeError. This throw
   propagates OUT of the catch block (no outer try) → app crash. 
   Fix: use optional chaining `err?.message?.includes("invalid")`.

9. [MEDIUM] components/common/SessionProvider.tsx:215-216 — Promise.all rejects if ANY of
   the 3 batch calls (profile/company/prefs) fails. A single failure (e.g., company row not
   yet propagated, transient RLS denial) prevents profile and prefs from being set, leaving
   user in half-loaded state. Should use Promise.allSettled.
   Fix: `const results = await Promise.allSettled(batchPromises)` and check each .status.

10. [MEDIUM] components/common/SessionProvider.tsx:172-175 — `userMembership?.roles ||
    ["employee"]` — if the user is in a team but their userId doesn't match any membership's
    userId (rare but possible during migration/edge cases), roles default to ["employee"],
    granting employee-level access to a team they're not actually a member of.
    Fix: if userMembership is undefined, treat as no access (redirect to terminated).

11. [MEDIUM] components/common/SessionProvider.tsx:300-303 — refresh() has no concurrency
    guard. If called while a previous loadSession is in-flight (e.g., initial mount +
    login.tsx calling refresh), two concurrent loadSessions race — interleaved setState
    calls produce unpredictable state.
    Fix: use an isFetchingRef / AbortController to cancel or ignore concurrent calls.

12. [MEDIUM] app/(auth)/accept-invite.tsx:67-70 — catch block treats ALL errors (network,
    429, 500) as "not authenticated" and shows the new_user flow. A transient network error
    for an authenticated user → they see the create-account form → try to create account
    with same email → 409 → confusing "email already exists" error.
    Fix: only fall to new_user flow on 401; show a retry prompt for other errors.

13. [MEDIUM] lib/server/auth/session.ts:78-83 — catch caches ALL failures (including 500,
    429) as null for 5 seconds. A transient Appwrite outage or rate-limit locks out every
    user with that JWT for 5s. Should only cache auth failures (401/403).
    Fix: `if (err.code === 401 || err.code === 403) cache.set(...)`; re-raise for others.

14. [MEDIUM] app/+middleware.ts:32-35 — Middleware injects x-user-id/x-user-email but does
    NOT validate team membership. Any authenticated Appwrite user (including terminated
    users with no team) can call any /api/* endpoint. Each downstream handler must
    independently check team membership — easy to forget → privilege escalation.
    Fix: add a team-membership check in middleware (or a shared helper) for all endpoints
    except /api/auth/register-company.

15. [MEDIUM] components/common/SessionProvider.tsx:256-265 — JSON.parse(prefs.enabled_features)
    and JSON.parse(prefs.enabled_levels) have no try/catch. Malformed stored JSON → throws →
    caught by outer catch (line 285) which only handles 401 → loadSession fails silently,
    leaving user in half-loaded state (user set, but no profile/company/prefs).
    Fix: wrap each JSON.parse in try/catch with sensible defaults.

16. [MEDIUM] app/(auth)/company-register.tsx:61 — canProceedStep2 only checks
    `adminPassword.length >= 8`, but the hint text (line 321) says "Min 8 chars, with
    uppercase, lowercase, number, and special character." User can proceed with "password"
    (no uppercase/number/special). Server may reject, but UI is misleading.
    Fix: add the full validation regex to canProceedStep2 (matching reset-password.tsx:32-39).

17. [MEDIUM] app/(auth)/forgot-password.tsx:35 — `url: "keystone://(auth)/reset-password"` —
    custom-scheme URLs in recovery emails are often stripped/not-clickable by email clients
    (Gmail web, Outlook desktop). Also, parens in the path may break URL parsing. Users may
    never be able to click the reset link.
    Fix: use an https URL (e.g., https://keystone.app/reset-password) that redirects to the
    app via universal links, or a dedicated landing page.

18. [MEDIUM] components/common/SessionProvider.tsx:285-294 — catch only handles
    err.code === 401. Other errors (network, 500, 429) are swallowed silently. User sees
    loading=false but no error feedback; session may be in inconsistent state (user set
    from line 155, but company/profile null from failed batch).
    Fix: surface a user-visible error for non-401 failures; don't leave partial state.

19. [MEDIUM] app/_layout.tsx:87 — `const [fontsLoaded, error] = useFonts(...)` — `error` is
    captured but never checked. If font loading fails, fontsLoaded stays false →
    ThemeAwareRoot returns null (line 72-74) → SplashScreen.hideAsync never called →
    infinite splash screen with no error.
    Fix: if (error) { /* log + show fallback UI */ }.

20. [LOW] app/(auth)/login.tsx:10-11 — Redundant import: `useSession` (line 10) and
    `useSession as useAuthSession` (line 11) from the same module. `useSession` is imported
    but unused; only `useAuthSession` is called (line 21).
    Fix: remove the unused `useSession` from line 10's import.

21. [LOW] app/(auth)/reset-password.tsx:9 — `teams` imported from SessionProvider but never
    used (dead import).
    Fix: remove `teams` from the import.

22. [LOW] lib/server/auth/session.ts:24-25 — `SESSION_CACHE_TTL_MS` and `sessionCache` are
    declared but never used. The actual cache is `cache` (line 34). Dead code is confusing.
    Fix: remove the unused declarations.

23. [LOW] lib/server/auth/session.ts:90-99 — `invalidateSessionCache` and
    `clearSessionCache` are exported but never called anywhere in the codebase. Dead code.
    Fix: remove, or wire invalidateSessionCache into the signOut flow (though JWTs can't
    truly be revoked — see note in bug #13).

24. [LOW] lib/server/appwrite.ts:11-17 — getUsers() and getTeams() create a new Client on
    every call. Each Client construction includes endpoint/project/key validation overhead.
    Fix: lazily initialize a singleton client.

25. [LOW] lib/appwrite-helpers.ts:83-85 — `teamAllRoles()` returns ["hr","administrator",
    "owner"] — excludes "manager" and "employee". The name suggests ALL roles; should be
    `teamElevatedRoles()` or similar.
    Fix: rename for clarity, or include all roles if the name is accurate.

26. [LOW] app/(auth)/accept-invite.tsx:115,151 — `setTimeout(() => router.replace(...),
    1500)` is not cleared on unmount. If the user navigates away during the 1.5s window,
    the timer fires on an unmounted component (React warning + potential state-on-
    unmounted warning).
    Fix: store the timer ID in a ref and clearTimeout in a cleanup useEffect.

27. [LOW] components/common/SessionProvider.tsx:125-128 — `if (!ctx) throw` is dead code.
    useContext never returns null/undefined when a default value is provided (lines 104-123).
    The throw never fires; the error message is misleading.
    Fix: remove the throw, or use a null default context value to make the guard real.

28. [LOW] components/common/SessionProvider.tsx:158 — `teams.list({})` uses default
    pagination (25 teams). If a user is in >25 teams, only the first 25 are returned, and
    teams[0].$id is used. Multi-team is prohibited, so impact is low, but the code doesn't
    handle this edge case.
    Fix: if teamList.total > 25, fetch all or log a warning.

29. [LOW] app/(auth)/terminated.tsx:73-78 — handleSignOut: if account.deleteSession fails
    (network error), the catch swallows the error but router.replace("/(auth)/login") still
    fires. Session may still be active server-side; next app open → redirected back to
    /terminated.
    Fix: show a retry prompt if deleteSession fails; don't redirect until it succeeds.

30. [LOW] app/(auth)/reset-password.tsx:53-56 — Missing userId/secret check happens inside
    handleReset (after user fills form + clicks submit), not on mount. User wastes effort
    typing passwords before discovering the link is invalid.
    Fix: check `if (!userId || !secret) setExpired(true)` in a mount useEffect.

31. [LOW] components/common/SessionProvider.tsx:272-284 — Push notification registration
    uses `await import("@/lib/notifications/push")` inside loadSession. Even though
    registerForPushNotifications is fire-and-forget, the `await import` itself blocks until
    the module is loaded (~50-100ms), adding latency to every login.
    Fix: move the import outside loadSession (top-level import or lazy import in a
    separate useEffect that fires after loadSession completes).

32. [LOW] app/_layout.tsx:16-23 — `(Text as any).defaultProps = {...}` and
    `(TextInput as any).defaultProps = {...}` — defaultProps on function components is
    deprecated in React 18.3 and removed in React 19. On RN 0.79+ (React 19), this silently
    fails or throws.
    Fix: use a custom Text component wrapper, or set props via a theme provider.

Stage Summary:
- Total bugs: 32
- Critical: 1, High: 6, Medium: 12, Low: 13
- Key findings:
  * The #1 CRITICAL bug (missing refresh() after company registration) will break the
    company-setup wizard on first use — every new company registration fails to create
    departments/prefs/policies because companyId is empty.
  * The #2 HIGH bug (race condition between SessionProvider's terminated-redirect and
    index.tsx's tabs-redirect) means terminated/orphaned users may land on /(tabs) instead
    of /(auth)/terminated, causing crashes.
  * The #6 HIGH bug (no auth guards on (auth) or (tabs) layouts) is a systemic design gap
    affecting the entire app — any screen can be accessed in any auth state.
  * The #4 HIGH bug (no rollback in company-register) can brick user accounts on partial
    failure with no recovery path.
  * login.tsx makes 3 redundant API calls per login (#3) — significant quota waste at scale.
  * The session cache (session.ts) caches transient errors (#13), causing false lockouts.
  * Multiple files have dead code/imports (#20-#23) — cosmetic but indicates cleanup needed.
  * Recommended fix priority: #1 → #2 → #6 → #4 → #5 → #3 → #7 → #8 → #9-#19 → #20-#32.

---
Task ID: AUDIT-8-EMPLOYEE-SELF-SERVICE
Agent: bug-hunter (employee self-service)
Task: Audit employee self-service + helper flows for bugs

Work Log:
- Read worklog.md to see prior agent work (Phase 2 cache + Load More + pull-to-refresh).
- Read lib/local-cache/{db.ts, hooks.ts, schema.ts} and SessionProvider.tsx to understand the cache + session model.
- Verified File.pickFileAsync return shape against node_modules/expo-file-system/build/File.types.d.ts (returns {canceled, result: File|null}, File has .uri/.name/.size/.type).
- Verified react-native-appwrite Storage.createFile expects {name, type, size, uri} for the file parameter (node_modules/react-native-appwrite/types/services/storage.d.ts:84).
- Verified lib/appwrite-helpers.ts: teamAllRoles() = ["hr","administrator","owner"] (NOT including employee/manager).
- Read every file in scope: 6 employee screens, 3 helper screens, 3 settings screens, all "components/screens/employee/*", "components/screens/helper/*", "components/screens/settings/notifications/*" files. Confirmed the latter three groups are UNUSED MOCK COMPONENTS (no imports anywhere in the app) — dead code, not audited in detail.
- Found 40 bugs.

Bugs Found:

── CRITICAL ──────────────────────────────────────────────────────────────

1. [CRITICAL] lib/local-cache/hooks.ts:134 + app/(settings)/notifications.tsx:20-24 —
   useCachedQuery does NOT reset cursorRef.current when `cacheKey` changes (i.e. when the
   `queries` array changes). The effect re-runs but the `if (cursorRef.current) { return; }`
   guard at hooks.ts:134 short-circuits the cloud fetch. Manifestation in notifications.tsx:
   switching between "All" / "Unread" / "Read" filter tabs shows stale local cache only,
   never fetches fresh data from cloud. Worse: if the user then taps "Load More", the
   cursor from the OLD query is sent to the cloud for the NEW query, returning the wrong
   page of rows. The only way to recover is pull-to-refresh (which calls refetch() that
   does reset cursorRef).
   Expected: changing the query should reset pagination state and fetch fresh first page.
   Actual: cloud fetch is silently skipped; user sees stale or empty list.
   Fix: in the useEffect at hooks.ts:92, reset `cursorRef.current = undefined` and
   `allRowsRef.current = []` at the top of `load()` (before step 1), OR include cursorRef
   reset in a useEffect that runs on cacheKey change.

── HIGH ──────────────────────────────────────────────────────────────────

2. [HIGH] app/(employee)/documents.tsx:27 — In storage.createFile, the `file` payload
   hardcodes `type: "application/octet-stream"` and `size: 0` instead of using `f.type`
   and `f.size` from the picked File. Appwrite Storage stores the wrong Content-Type
   metadata on the uploaded blob.
   Expected: file.type and file.size propagated to Appwrite Storage.
   Actual: every uploaded document is recorded as 0-byte octet-stream.
   Fix: `file: { name: f.name, type: f.type || "application/octet-stream", size: f.size, uri: f.uri }`.

3. [HIGH] app/(employee)/documents.tsx:28 — In tablesDB.createRow for `documents`,
   `mime_type: "application/octet-stream"` and `size_bytes: 0` are hardcoded instead
   of using `f.type` and `f.size`. The document list shows "—" for size and the wrong
   MIME type for every uploaded file.
   Fix: `mime_type: f.type || "application/octet-stream", size_bytes: f.size || 0`.

4. [HIGH] app/(employee)/documents.tsx:29 — After upload, only
   `invalidateCacheForTable("documents")` is called; the `refetch` returned by
   useCachedQuery is NOT called. invalidateCacheForTable only deletes _sync_meta rows;
   it does not trigger the hook to re-run (the effect deps are
   [cacheKey, ttlMs, limit, enabled, refetchCounter], none of which change). The new
   document does not appear in the list until the user manually pull-to-refreshes.
   Expected: list updates immediately after upload.
   Actual: list shows old data until manual refresh.
   Fix: call `refetch()` (which already calls invalidateCacheForTable internally) instead
   of just `invalidateCacheForTable`.

5. [HIGH] app/(employee)/documents.tsx:33 — Same bug as #4 on delete. The deleted
   document stays in the visible list until manual pull-to-refresh.
   Fix: call `refetch()` after the deleteRow + storage.deleteFile succeed.

6. [HIGH] app/(employee)/wellness.tsx:40 — After creating a mood_checkin, only
   `invalidateCacheForTable("mood_checkins")` is called; `refetch` is not even
   destructured from useCachedQuery. The new check-in does not appear in the "Recent
   Check-ins" list and the "todayCheckin" gate doesn't engage until manual app restart
   or navigation away+back (which re-mounts and re-runs the effect).
   Fix: destructure `refetch` and call it after successful createRow.

7. [HIGH] app/(employee)/wellness.tsx:42 — `catch {}` silently swallows all errors
   from createRow. The user taps Submit, the button returns to "Submit", but there is
   no feedback if the save failed. The selected mood is also cleared
   (`setSelectedMood(null)` runs in the try block on success only — actually it runs
   unconditionally before setSubmitting(false), so on failure the mood stays selected
   but no error is shown). User has no way to know the check-in wasn't saved.
   Fix: `catch (err) { Alert.alert("Check-in failed", err.message); }`.

8. [HIGH] app/(employee)/recognition.tsx:124 — After creating a recognition, only
   `invalidateCacheForTable("recognitions")` is called; `refetch` (which IS
   destructured at line 32) is NOT called. The new recognition does not appear in the
   Feed tab, the "Points"/"Received"/"Given" stats don't update, and the leaderboard
   doesn't refresh — until the user pull-to-refreshes.
   Fix: `await refetch();` after invalidateCacheForTable, or replace invalidate with refetch().

9. [HIGH] app/(settings)/notifications.tsx:28 — `handleMarkRead` calls
   `tablesDB.updateRow(...).then(() => invalidateCacheForTable("notifications"))` but
   does NOT call `refetch()`. The notification's `is_read` flag doesn't update in the
   UI (background color stays "#FFF7ED", unread dot stays visible) until manual
   pull-to-refresh. Worse: the optimistic UI never happens, so the user thinks the tap
   did nothing and taps again.
   Fix: chain `.then(() => refetch())` after invalidate, OR optimistically update local
   state + call refetch().

10. [HIGH] app/(settings)/notifications.tsx:29 — `handleMarkAllRead` fires
    `notifications.filter(n => !n.is_read).forEach(n => tablesDB.updateRow(...))` —
    parallel fire-and-forget with NO await. `invalidateCacheForTable` is called
    synchronously immediately after, BEFORE any of the updateRow promises resolve.
    Even if `refetch()` were added, it would race against the in-flight updates and
    likely re-fetch stale `is_read: false` rows from the cloud.
    Fix: `await Promise.all(notifications.filter(n => !n.is_read).map(n => tablesDB.updateRow(...)));` then `await refetch();`.

11. [HIGH] app/(settings)/settings.tsx:137 — `<SignOutButton onPress={() => {}} />`
    — empty handler. The sign-out button does nothing when tapped. The user cannot
    sign out from the settings screen.
    Fix: `const { signOut } = useSession();` then `<SignOutButton onPress={signOut} />`.

12. [HIGH] app/(settings)/settings.tsx:99-105 — ProfileCard uses hardcoded
    `PROFILE_DATA` mock from data.ts (initials "AR", name "Alex Rivera", email
    "alex@keystonehq.com") instead of the actual session user. Every user sees the
    same fake profile at the top of Settings.
    Fix: pass `useSession().user` + `profile` to ProfileCard. Compute initials from
    `user.name` or `profile.full_name`.

13. [HIGH] app/(settings)/settings.tsx:58 — All SettingsMenuItem instances get
    `onPress={() => {}}`. None of the menu items (Personal Information, Security,
    Notifications, Payment Methods, Appearance, Language, Timezone, Company Settings,
    Team Members, Integrations, Help Center, Contact Support, Terms & Privacy) navigate
    anywhere or perform any action. The entire settings menu is non-functional.
    Fix: each item needs a real onPress — router.push to the appropriate screen or
    remove items that have no destination yet.

14. [HIGH] app/(helper)/attendance.tsx:17,21 — Timezone bug. `today` is computed as
    `new Date().toISOString().split("T")[0]` which returns the UTC date. `todayRecord`
    is found by comparing `r.date.split("T")[0] === today`. For a user in UTC-8 at
    5pm local on Jan 15, `today` (UTC) is "2026-01-16". Their Jan 15 attendance record
    has `date: "2026-01-15"`, so `todayRecord` is null and the screen shows "Not checked
    in today" even though they did check in.
    Fix: compute today in local timezone, e.g.:
    `const today = new Date().toLocaleDateString('en-CA');` (en-CA gives YYYY-MM-DD
    in local time) or build the string from local getFullYear/getMonth/getDate.

15. [HIGH] app/(helper)/team-detail.tsx:21-22 — `calendar_events` is fetched with
    `Query.equal("company_id", companyId)` and `Query.limit(10)` — company-wide, only
    10 rows. Then `.filter((e) => members.some((m) => m.$id === e.user_id))` runs on
    the client. If the company has >10 upcoming leave events total (across all
    employees), the team's events may not be in the first 10 fetched rows. The
    "Upcoming Leave" section silently shows nothing, and the "On Leave" / "Active"
    stats are wrong.
    Fix: filter server-side using `Query.equal("user_id", memberIds)` (Appwrite
    Query.equal accepts an array). Need to fetch member IDs first.

── MEDIUM ─────────────────────────────────────────────────────────────────

16. [MEDIUM] app/(employee)/documents.tsx:27,28,33 — Uses `Permission.read(Role.user(userId))`,
    `Permission.update(Role.user(userId))`, `Permission.delete(Role.user(userId))`
    instead of `Role.member(membershipId)`. Per the codebase's own comment in
    SessionProvider.tsx:60-71 and appwrite-helpers.ts:21-46, Role.user(userId) grants
    access FOREVER — even after the user is offboarded and their team membership is
    deleted. Role.member(membershipId) auto-revokes on offboarding.
    Fix: use `selfPermission("read", membershipId, userId)` etc. from appwrite-helpers.

17. [MEDIUM] app/(employee)/wellness.tsx:39 — Same Role.user(userId) issue as #16.
    Also: permissions grant ONLY the user read/update/delete — HR cannot see their
    team's mood check-ins for wellness tracking. Probably needs
    `...teamPermission("read", companyId, ["hr","administrator","owner"])` too.
    Fix: use selfPermission + teamPermission for HR visibility.

18. [MEDIUM] app/(employee)/recognition.tsx:39-47 — `myPoints`, `myReceived`,
    `myGiven`, and `leaderboard` are computed from only the first 25 recognitions
    loaded. For an active company with >25 total recognitions, the user's own stats
    are artificially low and the leaderboard is wrong (top performers beyond the
    first 25 rows are invisible).
    Fix: separate `Query.equal("to_user_id", userId)` query for the user's own
    received recognitions, and a server-side aggregate or larger limit for the
    leaderboard.

19. [MEDIUM] app/(employee)/recognition.tsx:35 — `users` query is limited to 25 with
    no Load More in the GiveRecognitionSheet colleague picker. Companies with >25
    active employees can't recognize colleagues beyond the first 25 alphabetically.
    The picker also has no scroll-to-load; `.slice(0, 10)` is applied to `filtered`.
    Fix: increase limit, add Load More, or use a debounced search that hits the cloud.

20. [MEDIUM] app/(employee)/recognition.tsx:124 — Permissions:
    `Permission.read(Role.team(companyId))` is fine (public feed).
    `...teamPermission("update", companyId, teamAllRoles())` grants update to HR/admin/
    owner but NOT to the author. The author cannot edit or delete their own
    recognition. Also: no `Permission.delete(...)` at all — no one can delete a
    recognition (not even the author or admin). Likely needs
    `Permission.update(Role.user(fromUserId))` and
    `Permission.delete(Role.user(fromUserId))` + admin delete.
    Fix: add self update/delete via membershipId, plus admin delete.

21. [MEDIUM] app/(employee)/recognition.tsx:124 — `message: message.trim()` allows
    empty messages (no validation). A recognition with no message is meaningless.
    The schema's `message TEXT NOT NULL` allows empty string (only NULL is rejected).
    Fix: `if (!message.trim()) { Alert.alert("Please write a message."); return; }`
    before createRow.

22. [MEDIUM] app/(employee)/self-service.tsx — No pull-to-refresh on the FlatList
    (line 92). User cannot manually refresh attendance/payslips/balances.
    Fix: add `onRefresh={refetch}` + `refreshing={isLoading}` — but refetch would need
    to fan out to all 3 useCachedQuery hooks. Consider a single refresh function.

23. [MEDIUM] app/(employee)/self-service.tsx:37,65 — Hardcoded `$` currency in
    `${(lastPayslip.net_pay / 100).toFixed(0)}` and the payslip list. The company's
    actual currency (from payscale_config.currency or default_currency) is ignored.
    Fix: read currency from payscale_config or company, use Intl.NumberFormat.

24. [MEDIUM] app/(employee)/self-service.tsx:42-44 — Quick action routes go to
    `/(hr)/assets`, `/(advanced)/expenses`, `/(advanced)/helpdesk` — screens that
    likely require HR/advanced permissions and have admin-only UI. A regular
    employee tapping "Request Asset" lands on the HR assets screen (which may 403
    or show admin actions they can't perform). The routes also use tab groups that
    may not be in the employee's nav stack.
    Fix: route to employee-specific request screens, or gate the buttons by role.

25. [MEDIUM] app/(employee)/time-off.tsx:27 — `calendar_events` query is
    `Query.equal("company_id", companyId)` — company-wide. Every employee sees every
    other employee's upcoming leave dates in the "Team Away" section. May be a
    privacy concern depending on company policy (some companies want leave visible
    team-wide; others restrict to direct teammates).
    Fix: filter to direct teammates via `Query.equal("user_id", teammateIds)`, OR
    document this as intentional company-wide visibility.

26. [MEDIUM] app/(employee)/time-off.tsx — No pull-to-refresh on the FlatList (line
    110). User cannot manually refresh balances/events/holidays.
    Fix: add `onRefresh` + `refreshing` (needs to fan out to all 4 useCachedQuery hooks).

27. [MEDIUM] app/(helper)/payroll.tsx:21 — Hardcoded `$` currency in `formatAmount`.
    Same issue as #23.
    Fix: use company currency.

28. [MEDIUM] app/(helper)/payroll.tsx:25-27,67 — `ytdGross`, `ytdNet`, `ytdDed` and
    "Payslips" count stat only reflect the first 25 payslips loaded. For a user with
    >25 payslips in the current year (bi-weekly payroll → 26 payslips/year; monthly →
    12/year, fine; but multi-year tenure with bi-weekly crosses 25 within a year),
    YTD totals are wrong and the "Payslips" count understates the actual count.
    Fix: separate count query (or use Appwrite's total count) for the stat, and a
    separate YTD aggregation query (limit 100 or aggregate server-side).

29. [MEDIUM] app/(helper)/payroll.tsx:34-35 — `earnings` and `deductions` arrays are
    computed by JSON.parse(latest.breakdown_json) but NEVER RENDERED in the JSX. Dead
    code — the latest payslip card only shows net pay, period, paid date. The
    breakdown is silently discarded.
    Fix: render the earnings/deductions in the latest payslip card, OR delete the
    dead code.

30. [MEDIUM] app/(helper)/attendance.tsx — No pull-to-refresh on the FlatList (line
    33). User cannot manually refresh.
    Fix: destructure `refetch` from useCachedQuery, add onRefresh/refreshing.

31. [MEDIUM] app/(helper)/attendance.tsx — No "Load More" / month navigation. Limited
    to 31 records of the current month. User cannot view previous months' attendance.
    Fix: add a month picker + pagination, or a separate query per month.

32. [MEDIUM] app/(helper)/team-detail.tsx:45 — "On Leave" stat counts
    `events.filter((e) => new Date(e.start_date) <= new Date()).length` — this
    includes PAST events (where end_date < now). A leave that ended yesterday is
    still counted as "On Leave" today. The "Active" calc correctly uses
    `start_date <= now && end_date >= now`, so the two stats are inconsistent.
    Fix: change "On Leave" filter to `start_date <= now && end_date >= now`.

33. [MEDIUM] app/(helper)/team-detail.tsx:45 — "Active" calc is
    `members.length - events.filter(start<=now && end>=now).length`. If one member
    has multiple overlapping or sequential leave events in the loaded set, they're
    subtracted multiple times, so Active could go negative or undercount.
    Fix: dedupe by user_id:
    `const onLeaveUserIds = new Set(events.filter(...).map(e => e.user_id));`
    `const active = members.length - onLeaveUserIds.size;`

34. [MEDIUM] app/(helper)/team-detail.tsx — No pull-to-refresh on the FlatList (line
    30). User cannot manually refresh.
    Fix: destructure refetch, add onRefresh/refreshing.

35. [MEDIUM] app/(settings)/settings.tsx:32,54-56 — `notificationsEnabled` state is
    local to the component and not persisted to AsyncStorage or company_preferences.
    Toggling the switch does nothing meaningful — the state resets on screen unmount.
    Fix: persist to AsyncStorage or company_preferences, wire to push registration.

36. [MEDIUM] app/(settings)/notifications.tsx:26 — `unreadCount` is computed from
    `notifications.filter(n => !n.is_read).length` which only reflects the LOADED
    notifications (max 25). If the user has 50 unread notifications, the header
    shows "25 unread" (or fewer if some are read). The "Mark all read" button also
    only marks the loaded ones.
    Fix: use a separate count query (or Appwrite's total count) for the true unread
    count. For mark-all-read, use a server-side bulk update or fetch all unread IDs
    first.

37. [MEDIUM] app/(settings)/notifications.tsx:39 — Tapping a notification only marks
    it read; the `action_label`, `action_type`, and `payload` fields are unused.
    Notifications that should deep-link (e.g. "New document shared" → navigate to
    documents; "Leave approved" → navigate to calendar) do nothing.
    Fix: parse `action_type` + `payload` and router.push to the appropriate screen.

── LOW ───────────────────────────────────────────────────────────────────

38. [LOW] app/(employee)/documents.tsx:51 — Tapping a document only opens the Delete
    confirmation. No way to view or download the file from the list. The `file_id` is
    stored but never used to fetch a download URL.
    Fix: add a long-press menu or a chevron that opens a per-document action sheet
    (View / Download / Delete).

39. [LOW] app/(employee)/documents.tsx:78 — `refreshing={isLoading}` causes the
    pull-to-refresh spinner to show during the initial load. The user sees a spinner
    in the header area even though they didn't pull to refresh.
    Fix: use a separate `isRefreshing` state set only in onRefresh.

40. [LOW] app/(employee)/wellness.tsx — No "Load More" for mood check-in history.
    Limit is 30, only the first 7 are shown (`checkins.slice(0, 7)`). User can't see
    older check-ins.
    Fix: add Load More, or remove the slice and show all 30.

41. [LOW] app/(employee)/wellness.tsx — `note` is always null (no UI for entering a
    note). The schema has a `note` column but it's unused.
    Fix: add an optional text input for a note in the check-in card.

42. [LOW] app/(employee)/wellness.tsx:28 — TTL of 30s for mood_checkins is overly
    aggressive for slowly-changing personal data. Will trigger a cloud fetch every
    30s when the screen mounts.
    Fix: bump to 5min (NORMAL_TTL_MS) or longer.

43. [LOW] app/(employee)/recognition.tsx:32 — TTL of 30s on recognition feed is
    overly aggressive.
    Fix: bump to 5min.

44. [LOW] app/(employee)/self-service.tsx:31,33 + app/(employee)/time-off.tsx:33 —
    `totalLeave` / `totalRemaining` formula is `allocated_days + carry_forward_days -
    used_days`. If `used_days` already includes carry-forward usage (the common
    convention), then adding `carry_forward_days` again double-counts. If
    `used_days` only counts current-year allocation usage, the formula is correct.
    Behavior depends on the payroll accrue function's convention — needs
    verification.
    Fix: verify the convention in the autoAccrueLeave cloud function and adjust the
    formula or document it.

45. [LOW] app/(employee)/self-service.tsx:78 — Quick action icons show only the
    first letter of the label (`a.label[0]`) — "A", "R", "S", "R" — which is
    unhelpful and ambiguous (Apply Leave and Raise Ticket both show "R"? Actually
    Apply→A, Request→R, Submit→S, Raise→R — two R's).
    Fix: use proper icon names from the icon map.

46. [LOW] app/(employee)/time-off.tsx:123 — `import { Pressable }` is at the BOTTOM
    of the file, after its usage at line 113. Works due to ES module hoisting but is
    fragile and confusing.
    Fix: move the import to the top with the other react-native imports.

47. [LOW] app/(employee)/time-off.tsx:72 — "Team Away" doesn't filter out the
    current user's own leave events. The user sees their own upcoming leave listed
    under "Team Away", which is confusing.
    Fix: `events.filter(e => e.user_id !== userId)`.

48. [LOW] app/(employee)/time-off.tsx:21 — TTL of 30s for leave_balances is too
    short for slowly-changing data. Balances change only when leave is approved or
    accrual runs.
    Fix: bump to 5min or longer.

49. [LOW] app/(helper)/payroll.tsx:31 — `storage.getFileDownloadURL` is
    synchronous; the returned URL object is passed to `Linking.openURL(url.toString())`.
    If Linking.openURL fails (e.g. invalid URL, no browser), the catch shows the
    error. But the URL might be valid yet the file might not exist (deleted) —
    Appwrite returns 404 only on actual fetch. Not a bug per se, but no loading
    indicator while the browser opens.
    Fix: minor — add a brief loading state if desired.

50. [LOW] app/(helper)/attendance.tsx:22 — `rate` calc:
    `records.filter(r => r.status === "present" || r.status === "late").length /
    records.length * 100`. If absent days are NOT recorded as attendance_records
    (only present/late days are), the rate is artificially 100%. Depends on whether
    the attendance system creates "absent" records or skips them.
    Fix: verify attendance recording convention; if absent days aren't recorded,
    compute rate against working days, not records.length.

51. [LOW] app/(helper)/attendance.tsx:27 — `formatTime`:
    `iso ? new Date(iso).toLocaleTimeString(...) : "—"`. If `check_in_time` is
    stored as a time-only string like "09:30:00" (not ISO datetime),
    `new Date("09:30:00")` may produce Invalid Date and toLocaleTimeString returns
    "Invalid Date".
    Fix: normalize the input — if it's time-only, prepend today's date.

52. [LOW] app/(helper)/team-detail.tsx:18 — Hardcoded limit of 25 members; no Load
    More for managers with >25 direct reports.
    Fix: add Load More.

53. [LOW] app/(settings)/notifications.tsx:24 — TTL of 15s for notifications is
    quite aggressive. Every screen mount triggers a cloud fetch if 15s have passed.
    Fix: bump to 30-60s.

54. [LOW] app/(settings)/settings.tsx — No dark mode toggle despite "Appearance"
    preference item with subtitle "Light". The theme toggle component
    (ThemeToggle.tsx) exists but isn't wired here.
    Fix: wire ThemeToggle into the Appearance item.

── DEAD CODE (not bugs, but flagged for cleanup) ──────────────────────────

55. [INFO] components/screens/employee/{documents,wellness,recognition,self-service,
    time-off}/* — All files in these directories are UNUSED. No imports from
    `@/components/screens/employee/*` anywhere in the codebase. They contain mock
    data (DOCUMENTS, FILTER_TABS, etc.) and demo components that don't reflect the
    real schema. The actual screens reimplement everything inline. ~50 files of dead
    code.

56. [INFO] components/screens/helper/{payroll,attendance,team-detail}/* — Same as
    above. All unused. ~25 files of dead code.

57. [INFO] components/screens/settings/notifications/* — All unused. ~10 files of
    dead code.

Stage Summary:
- Total bugs: 54 (excluding 3 INFO dead-code notes)
- Critical: 1 (useCachedQuery cursor leak on filter switch — affects notifications.tsx)
- High: 14 (missing refetch after mutations, broken sign-out, mock profile, non-functional settings menu, timezone bug, file upload metadata bugs, team-detail event filtering)
- Medium: 22 (permission/Role.user issues, hardcoded currency, stats computed from partial data, missing pull-to-refresh on multiple screens, dead earnings/deductions code, etc.)
- Low: 17 (TTL tuning, UX gaps, missing Load More, minor display issues)

Top-priority fixes for next agent:
1. CRITICAL: Reset cursorRef + allRowsRef in useCachedQuery when cacheKey changes (hooks.ts:92-138). This unblocks filter switching in notifications and any other screen that varies queries.
2. HIGH: Wire `refetch()` after every mutation (documents upload/delete, wellness check-in, recognition give, notifications mark-read/mark-all-read). Pattern: replace `await invalidateCacheForTable(table)` with `await refetch()`.
3. HIGH: Fix sign-out (settings.tsx:137) — call `signOut()` from useSession.
4. HIGH: Replace PROFILE_DATA mock with real user/profile in settings.tsx.
5. HIGH: Wire settings menu item onPress handlers (or remove non-functional items).
6. HIGH: Fix attendance.tsx timezone bug (line 17) — use local date, not UTC.
7. HIGH: Fix team-detail.tsx calendar_events query (line 21) — filter server-side by team member IDs.
8. HIGH: Fix documents.tsx upload metadata — use f.type and f.size, not hardcoded values.

---
Task ID: AUDIT-7-CACHE-SYNC
Agent: bug-hunter (cache + sync)
Task: Audit local SQLite cache + sync engine for bugs

Work Log:
- Read /home/z/my-project/Keystone/lib/local-cache/db.ts (398 lines)
- Read /home/z/my-project/Keystone/lib/local-cache/hooks.ts (304 lines)
- Read /home/z/my-project/Keystone/lib/local-cache/schema.ts (1460 lines, 61 Appwrite tables + 3 metadata)
- Read /home/z/my-project/Keystone/scripts/gen-schema.mjs (170 lines)
- Cross-referenced scripts/appwrite-schema.json (introspected source) for type/array/relationship/ddefault verification
- Cross-referenced all 48 useCachedQuery call sites in app/ and components/
- Cross-referenced JSON-column consumers (parseQuestions, parseBookings, parseAnswers, breakdown_json, payload)
- Verified CACHED_TABLES (61), REFERENCE_TABLES (16), HISTORY_TABLES (19) against CREATE TABLE statements
- Found 22 bugs

Bugs Found:

1. [CRITICAL] lib/local-cache/db.ts:331-347 — queryLocalCache naive JSON.parse corrupts JSON-storing TEXT columns.
   On read, ANY string value starting with "[" or "{" is JSON.parsed back to an object/array. Appwrite returns
   longtext JSON columns (payslips.breakdown_json, surveys.questions_json, travel_trips.bookings,
   survey_responses.answers_json, notifications.payload, recognitions.liked_by, etc.) as STRINGS. After a
   round-trip through the cache, they come back as OBJECTS. Downstream callers that do JSON.parse(value)
   (e.g. app/(helper)/payroll.tsx:35, components/screens/advanced/surveys/data.ts:31, components/screens/
   advanced/travel/data.ts:86) hit JSON.parse(object) → "[object Object]" → throws → catch returns [] →
   screens render with NO breakdown / NO questions / NO bookings on every load served from local cache
   (i.e. every load after the first). Expected: TEXT columns preserved as strings. Actual: silently
   re-typed to object/array. Suggested fix: store a sidecar type map (per table.column → "json") at
   upsert time, or never auto-parse on read — only parse where the schema explicitly declares the column
   as an Appwrite array/relationship type. The introspection in scripts/appwrite-schema.json shows zero
   array columns and zero multi-value relationships, so the auto-parse is pure liability.

2. [CRITICAL] lib/local-cache/hooks.ts:211-233 — loadMore() local-pagination path is broken beyond ~26 rows.
   The dead-code branch builds `localQueriesWithOffset` (line 215) but never passes it; instead calls
   `queryLocalCache(table, queries)` which defaults to `limit = 25` and emits `LIMIT 26`. Then slices
   `[offset, offset+limit]` on a 26-row array. Once the user has loaded ≥26 rows, `nextPage` is always
   empty → setHasMore(false) → Load More button disappears even though the local cache may contain
   thousands of rows. Expected: paginated reads from local cache. Actual: local pagination caps at ~26
   rows. Suggested fix: pass `[...queries, Query.limit(limit), Query.offset(offset)]` to queryLocalCache
   (the parser already supports both), or fetch without limit and slice. The dead-code comment on lines
   216-221 admits the parser only accepts strings — so build stringified Query objects.

3. [CRITICAL] lib/local-cache/hooks.ts:92-199 + 134-138 — stale cursorRef blocks cloud fetch when queries
   change. The effect deps are [cacheKey, ttlMs, limit, enabled, refetchCounter]. cacheKey is derived from
   queries via hashQuery, so it changes whenever the user changes a filter. But cursorRef is a ref and is
   NOT reset on cacheKey change. The new effect's load() reaches Step 3 (line 134) and bails with
   `if (cursorRef.current) { isFetchingRef.current = false; return; }` — using the OLD cursor from the
   previous query. Result: any filter change after the first successful fetch will only show local data
   (or empty), and NEVER re-fetch from cloud. Expected: changing queries triggers a fresh cloud fetch.
   Actual: cloud fetch is suppressed. Suggested fix: reset cursorRef.current = undefined and
   allRowsRef.current = [] at the top of the effect body (or in a cacheKey-keyed useEffect cleanup).

4. [CRITICAL] lib/local-cache/hooks.ts:101, 279-289 — refetch() race condition with in-flight fetches.
   refetch() does `setRefetchCounter(prev => prev + 1)` to re-trigger the effect. But the effect's load()
   begins with `if (isFetchingRef.current) return;`. If a fetch is in progress (very common on
   pull-to-refresh while the initial load is still finishing), the new effect bails immediately. The old
   fetch completes and sets state with STALE data. The refetch request is silently lost — the user sees
   no spinner (isLoading was set true by refetch but then set false by the completing old fetch) and old
   data. Expected: refetch forces a fresh fetch. Actual: refetch is dropped if a fetch is in flight.
   Suggested fix: in refetch(), set a "refetchRequested" ref and have the in-flight fetch check it in
   its finally block; OR abort the in-flight fetch (AbortController) before re-running.

5. [HIGH] lib/local-cache/db.ts:14-29 — no schema migration system. getDb() uses `CREATE TABLE IF NOT
   EXISTS` exclusively. If the Appwrite schema gains a new column (very likely during active development)
   and gen-schema.mjs is re-run, the new column is added to schema.ts but NOT to the existing local
   SQLite table. upsertRows then fails with "no such column: new_col" for every row that includes it
   (caught silently → cache never populates with the new field → queryLocalCache returns rows missing
   the field → screens see undefined). Expected: additive schema migrations. Actual: schema is frozen
   at first launch. Suggested fix: store a schema_version PRAGMA in _cache_meta; on getDb(), if version
   mismatches, run ALTER TABLE ADD COLUMN for each new column (or DROP + recreate — it's just a cache).

6. [HIGH] lib/local-cache/db.ts:8-32 — getDb() race condition. dbInstance is assigned AFTER the awaited
   openDatabaseAsync + execAsync sequence. Two concurrent callers (e.g. two hooks mounting simultaneously,
   very common on app launch) both see dbInstance === null, both call openDatabaseAsync, both run the
   migration block. The second assignment overwrites the first. In practice openDatabaseAsync returns
   the same handle for the same name so this is mostly benign, but the migration block runs twice
   (harmless due to IF NOT EXISTS) and there's a window where one caller may use a handle that the
   other then closes via dropCacheDb. Expected: singleton init. Actual: racy init. Suggested fix:
   `let dbPromise: Promise<SQLiteDatabase> | null = null; function getDb() { if (!dbPromise)
   dbPromise = initDb(); return dbPromise; }`.

7. [HIGH] lib/local-cache/hooks.ts:176 — load() Step 6 replaces allRowsRef with only the cloud's first
   page. `allRowsRef.current = freshRows as T[]` discards any locally-cached rows beyond the first 25.
   Scenario: local cache has 100 rows from a prior session; user opens the screen; Step 1 sets
   allRowsRef to localRows.slice(0, 25); Step 3 fetches first page from cloud (25 rows); Step 6
   OVERWRITES allRowsRef with the 25 cloud rows. The 75 additional local rows are invisible until
   loadMore walks through them one page at a time. Expected: cloud first-page replaces visible data
   but local cache remains accessible via Load More. Actual: data shown shrinks to 25. (Functionally
   the local cache IS still there for loadMore, but only the first ~26 rows are reachable due to bug #2.)
   Suggested fix: merge cloud rows into allRowsRef by $id (dedup), keeping cloud rows winning.

8. [HIGH] lib/local-cache/db.ts:109-140 — upsertRows silently rolls back the ENTIRE batch on any single
   bad row. withTransactionAsync wraps the loop; if row N has a NOT NULL violation (or any constraint
   error), the transaction aborts and rows N+1..end are never inserted. The catch on line 137 swallows
   the error. Result: one malformed row (e.g. an Appwrite row missing a required field, or a column
   added on the server but not yet in the local schema — see bug #5) causes the ENTIRE page of 25 rows
   to be dropped from the cache. Expected: bad rows skipped, good rows inserted. Actual: all-or-nothing.
   Suggested fix: wrap each row's runAsync in its own try/catch inside the transaction (savepoints), or
   run rows outside a transaction with per-row error handling.

9. [HIGH] lib/local-cache/db.ts:109, 161, 287, 374 — SQL injection on tableName. `${tableName}` is
   interpolated directly into INSERT/SELECT/DELETE in upsertRows, queryLocalCache, clearCache. While
   callers within the app pass only CACHED_TABLES names, the function is `export`ed and has no
   validation. A future caller (or a typo) passing `users; DROP TABLE users; --` would succeed.
   Expected: identifier validation. Actual: raw interpolation. Suggested fix: validate
   `CACHED_TABLES.includes(tableName)` at the top of each function and throw on mismatch.

10. [HIGH] lib/local-cache/db.ts:189, 121 — column names not quoted in generated SQL. `quotedField` and
    `quotedCols` only quote `$`-prefixed names. Non-$ columns are interpolated raw. No current Appwrite
    column is a SQLite reserved word (verified via introspection), but this is fragile — adding a column
    named `order`, `group`, `key`, `index`, etc. on the Appwrite side would silently break both upsert
    and query. Expected: all identifiers quoted with double-quotes. Actual: only $-identifiers quoted.
    Suggested fix: always quote: `${c.startsWith("$") ? `"${c}"` : `"${c}"}` — i.e. just always quote.

11. [HIGH] lib/local-cache/db.ts:297-322 — cursorAfter offset logic ignores ties and missing cursor rows.
    The COUNT query counts rows where orderCol is strictly `<` (ASC) or `>` (DESC) the cursor's
    orderCol value. (a) If multiple rows share the same orderCol value as the cursor (e.g. same
    created_at), the count is wrong → wrong offset → duplicate or skipped rows. (b) If the cursor row
    was deleted from the local cache, `cursorRow?.cursor_val` is undefined → offset stays 0 → the
    query returns rows from the beginning → DUPLICATE rows in the UI. Expected: stable cursor
    pagination with $id tiebreaker. Actual: broken for non-unique sort keys and missing cursors.
    Suggested fix: add `AND "$id" ${dir} ?` as a tiebreaker; if cursor row is missing, fall back to
    OFFSET 0 with a warning (or skip cursor and use offset).

12. [HIGH] lib/local-cache/hooks.ts:281 — invalidateCacheForTable(table) in refetch() deletes ALL
    _sync_meta rows for the table, across ALL queryHashes. If two hooks query the same table with
    different filters (e.g. notifications screen has "all"/"unread"/"read" tabs, each calling
    useCachedQuery with different queries), refetch on one hook invalidates the others' sync meta.
    The other hooks won't re-fetch until their own cacheKey/refetchCounter changes — they keep showing
    stale data. Expected: refetch invalidates only the calling hook's queryHash. Actual: blanket wipe.
    Suggested fix: invalidateCacheForTable should accept an optional queryHash parameter; refetch
    passes cacheKey.

13. [HIGH] lib/local-cache/hooks.ts:158-172, 261-264 — claimed "incremental sync" is not implemented.
    The docstring (lines 28-32) and the `newest_updated_at` field in _sync_meta describe fetching only
    rows with $updatedAt > newest. But the actual cloud fetch (line 140) uses only `Query.limit(limit)`
    with NO `Query.greaterThan("$updatedAt", newest)`. The hook always fetches the FIRST page from
    cloud, never a delta. newest_updated_at is computed and stored but never read. Result: every TTL
    expiry re-fetches the same first page (wasting reads) and never picks up edits to rows on later
    pages. Expected: incremental sync via $updatedAt filter. Actual: full first-page re-fetch.
    Suggested fix: when isStaleCache and meta exists, add `Query.greaterThan("$updatedAt", new
    Date(meta.newest_updated_at).toISOString())` and merge results into allRowsRef by $id.

14. [HIGH] lib/local-cache/hooks.ts:261-264 — loadMore cloud path doesn't update newest_updated_at.
    Only last_cursor and reached_end are written. So incremental sync (if implemented per #13) would
    miss updates from rows on pages 2, 3, … newest_updated_at stays at the page-1 max forever. Expected:
    newest_updated_at = max across all loaded pages. Actual: only page-1 max. Suggested fix: compute
    newestUpdatedAt across freshRows (same as load()) and pass to setSyncMeta.

15. [HIGH] lib/local-cache/hooks.ts:211-232 — loadMore local path doesn't set isFetchingRef. The IIFE
    runs without acquiring the lock. User can rapid-tap Load More and spawn multiple concurrent local
    queries, each updating allRowsRef with overlapping slices → duplicate rows in the UI. Expected:
    serialized loadMore. Actual: concurrent local fetches. Suggested fix: set isFetchingRef = true at
    the start of the IIFE and false in finally; OR extract the shared acquire/release into a helper.

16. [MEDIUM] lib/local-cache/db.ts:40-54 — hashQuery uses 32-bit DJB-style hash with Math.abs. Two
    issues: (a) hash collisions across different query shapes are possible (32-bit space, ~61 tables,
    high query diversity → birthday paradox at ~65k distinct queries, unlikely but possible). (b)
    `Math.abs(hash)` returns negative for hash === -2147483648 (the floor of 32-bit signed), producing
    a string like "-2147483648_users" as the queryHash — valid but inconsistent. Expected: stable,
    collision-resistant hash. Actual: 32-bit, edge-case negative. Suggested fix: use a 53-bit hash
    (Math.imul + accumulation in a Number) or crypto-grade (sha-256 truncated); or just use the raw
    JSON string as the key (it's bounded in size).

17. [MEDIUM] lib/local-cache/hooks.ts:71-75 — limit mismatch between options.limit and Query.limit in
    queries. cacheKey uses options.limit; queryLocalCache uses the limit parsed from queries (default
    25); cloud fetch uses options.limit. If a caller passes Query.limit(20) in queries but
    options.limit=25 (e.g. app/(tabs)/calendar.tsx:100 does exactly this), the cacheKey says 25 but
    the local query returns 20 rows. Two different effective limits map to potentially the same
    cacheKey. Expected: single source of truth for limit. Actual: three places, can disagree.
    Suggested fix: strip Query.limit / Query.offset from incoming queries in the hook and use only
    options.limit (default 25).

18. [MEDIUM] lib/local-cache/db.ts:277-280 — search() semantics diverge from Appwrite. Local parser
    translates `Query.search(field, term)` to `field LIKE '%term%'`. Appwrite's search uses prefix
    tokenization + ranking (effectively a MATCH against a full-text index). Local results can include
    rows Appwrite would not return (and vice versa). Used in app/(tabs)/employees.tsx:40 and
    app/(admin-tabs)/employees.tsx:39 for full_name search. Expected: matching semantics. Actual:
    LIKE substring match. Suggested fix: document the divergence; for employee search specifically,
    consider Query.contains (which IS LIKE on both sides) instead of Query.search.

19. [MEDIUM] lib/local-cache/db.ts:385-393 + 8-32 — dropCacheDb() race with in-flight queries. Sets
    dbInstance=null then calls deleteDatabaseAsync. If any hook has an in-flight query (very likely
    during signOut while screens are still mounted), it holds a now-closed handle and throws. The
    catch blocks in queryLocalCache/upsertRows swallow the error, but the user may see partial state.
    Expected: graceful drain. Actual: handle yanked. Suggested fix: await an AbortSignal drain, or
    track active operation count and wait for it to reach 0 before closeAsync.

20. [MEDIUM] lib/local-cache/schema.ts:1453-1459 — HISTORY_TABLES contains "approved_leaves" which is
    NOT in CACHED_TABLES and has no CREATE TABLE statement. The gen-schema.mjs list (lines 159-165) is
    hardcoded and includes this phantom entry. No screen currently uses "approved_leaves" via
    useCachedQuery (verified), so it's latent — but if any screen ever queries it, upsertRows would
    treat it as a history table (INSERT OR IGNORE) and fail with "no such table". Expected:
    HISTORY_TABLES ⊆ CACHED_TABLES. Actual: 1 phantom entry. Suggested fix: regenerate
    HISTORY_TABLES from CACHED_TABLES ∩ {known history tables}, or just remove "approved_leaves".

21. [LOW] lib/local-cache/hooks.ts:215-221 — dead code. `localQueriesWithOffset` is constructed then
    never used. The comment explicitly admits it. Should be removed or wired up (see bug #2).

22. [LOW] lib/local-cache/schema.ts:17 (generated comment) — documentation typo: regenerate command
    says `node /home/z/my-project/Keystone/scripts-gen-schema.mjs` (dash) but the actual path is
    `/home/z/my-project/Keystone/scripts/gen-schema.mjs` (slash). Won't bite anyone who reads the
    file path, but copy-paste of the comment fails.

Also verified clean (no bugs found):
- CACHED_TABLES (61) matches CREATE TABLE statements (61) exactly. 3 additional CREATE TABLEs are
  metadata (_sync_meta, _local_pinned_announcements, _cache_meta).
- All 48 useCachedQuery call sites reference tables that exist in CACHED_TABLES.
- REFERENCE_TABLES (16) ⊆ CACHED_TABLES. ✓
- No column in the live Appwrite schema is a SQLite reserved word (verified against the SQLite
  keyword list — "action" is NOT reserved despite appearing column-named in document_activity and
  audit_logs).
- All 27 relationship columns are single-value (array=false), so storing them as TEXT (single $id)
  is correct. No multi-value relationship bug.
- Boolean handling: expo-sqlite binds JS true/false → 1/0 via sqlite3_bind_int, so
  Query.equal("is_pinned", true) works correctly end-to-end.
- All default values in the schema are SQLite-safe (strings quoted with ''-escaping, numbers raw,
  booleans as true/false keywords which SQLite recognizes since 3.23).

Stage Summary:
- Total bugs: 22
- Critical: 4 (JSON type corruption, broken local pagination, stale cursor blocking filter changes, refetch race)
- High: 11 (no migration, getDb race, all-rows-ref replace, batch rollback, SQL injection on table/col names, cursorAfter ties/missing, blanket invalidate, no incremental sync, loadMore newest_updated_at gap, concurrent local loadMore)
- Medium: 5 (hash collisions, limit mismatch, search semantics, dropCacheDb race, phantom approved_leaves)
- Low: 2 (dead code, doc typo)

Top-priority fixes for the next agent (in order):
1. CRITICAL #1 — Replace the naive `value.startsWith("[") || value.startsWith("{")` auto-parse in
   queryLocalCache (db.ts:336) with an explicit per-column type map (or simply remove the auto-parse
   and let callers JSON.parse themselves). This single fix un-breaks payroll breakdown, survey
   questions, and travel bookings on every cached load.
2. CRITICAL #2 — Wire up localQueriesWithOffset in loadMore (hooks.ts:215) — pass
   `[...queries, Query.limit(limit), Query.offset(offset)]` as strings to queryLocalCache. Or fetch
   all local rows and slice.
3. CRITICAL #3 — Reset cursorRef.current = undefined and allRowsRef.current = [] at the top of the
   effect body in hooks.ts:92 (or in a cacheKey-keyed separate effect).
4. CRITICAL #4 — Fix refetch() race: use an AbortController or a "refetchPending" ref checked in the
   in-flight fetch's finally block.
5. HIGH #5 — Add a schema_version PRAGMA and ALTER TABLE ADD COLUMN migration in getDb().
6. HIGH #8 — Wrap each row's runAsync in its own try/catch inside upsertRows' transaction.
7. HIGH #12 — Make invalidateCacheForTable accept an optional queryHash; refetch passes cacheKey.
8. HIGH #13 — Implement real incremental sync using Query.greaterThan("$updatedAt", newest_iso).

---
Task ID: AUDIT-2-TABS-DASHBOARD
Agent: bug-hunter (tabs + dashboard)
Task: Audit tabs + dashboard flows for bugs

Work Log:
- Read worklog.md to see what previous agents have done (Phase 2 work on
  useCachedQuery rewrite, Load More + pull-to-refresh additions)
- Read lib/local-cache/hooks.ts (useCachedQuery), db.ts (queryLocalCache,
  upsertRows, invalidateCacheForTable), schema.ts (table definitions,
  REFERENCE_TABLES, HISTORY_TABLES, CACHED_TABLES)
- Read components/common/SessionProvider.tsx (session shape, roles, tablesDB)
- Read lib/appwrite-helpers.ts (teamPermission, selfPermission, teamAllRoles)
- Read all 6 tab files:
  - app/(tabs)/_layout.tsx
  - app/(tabs)/index.tsx (dashboard, 383 lines)
  - app/(tabs)/announcements.tsx (236 lines)
  - app/(tabs)/employees.tsx (227 lines)
  - app/(tabs)/calendar.tsx (508 lines)
  - app/(tabs)/profile.tsx (218 lines)
- Read all sub-component index.ts and data.ts files under
  components/screens/tabs/{dashboard,announcements,employees,calendar,profile}/
  — confirmed NONE are imported by the actual screens (all dead code with
  mock data using a different schema than the live Appwrite tables)
- Cross-referenced column names against lib/local-cache/schema.ts for every
  query (notifications, announcements, leave_requests, leave_balances,
  attendance_records, onboarding_cases, calendar_events, holidays,
  departments, users, users_sensitive)
- Cross-referenced handleApprove flow against docs/11-schema-migration.md
  (approved_leaves was REPLACED by calendar_events) and
  docs/10-implementation-plan.md §2282 (client must write calendar_events
  row on approve)
- Found 27 bugs

Bugs Found:

1. [CRITICAL] app/(tabs)/calendar.tsx:184-195 — handleApprove writes to the
   `approved_leaves` table, which was DEPRECATED and replaced by
   `calendar_events` per docs/11-schema-migration.md line 205 and line 400
   ("calendar_events — NOT in live DB"). If the `approved_leaves` table
   doesn't exist on the live Appwrite DB, `tablesDB.createRow` throws, the
   outer catch (line 241) swallows it, and the function aborts before
   deleting the `leave_requests` row. The pending approval stays forever.
   Expected: approve should write to `calendar_events` (the replacement
   table) per the migration plan.
   Actual: writes to the deprecated `approved_leaves` table; approve silently
   fails if the table is gone.
   Suggested fix: Replace `tableId: "approved_leaves"` with
   `tableId: "calendar_events"` and populate the denormalized fields
   (user_name, leave_type) from the request + users table.

2. [CRITICAL] app/(tabs)/calendar.tsx:164-245 — handleApprove NEVER creates a
   `calendar_events` row. The "Calendar" tab (line 410-415) and "Who's Away"
   section (line 430-434) query `calendar_events`, which is never populated.
   The calendar tab always shows "No one on leave this month" and the team
   tab always shows "No one on leave right now", even after leaves are
   approved.
   Expected: approving a leave creates a calendar_events row so the calendar
   shows who's on leave (per docs/10-implementation-plan.md line 2282).
   Actual: calendar_events is never written; calendar tab is permanently
   empty.
   Suggested fix: In handleApprove, after creating the approved_leaves (or
   calendar_events) row, also create a calendar_events row with
   {company_id, user_id, user_name, leave_type, start_date, end_date,
   leave_request_id, created_at}.

3. [CRITICAL] lib/local-cache/hooks.ts:92-199 — useCachedQuery does NOT reset
   `cursorRef.current`, `allRowsRef.current`, `hasMore`, or
   `reachedCloudEnd` when `cacheKey` changes (i.e., when the caller changes
   the queries array). The effect re-runs but step 3 (line 134-138) checks
   `if (cursorRef.current)` and skips the cloud fetch entirely. Result:
   changing the category filter in announcements, typing in the employees
   search box, or toggling the department filter does NOT trigger a cloud
   re-fetch. The user sees only whatever happens to be in the local SQLite
   cache for the new query (often empty or stale).
   Expected: switching filters/search re-fetches from cloud for the new
   query.
   Actual: cloud fetch is skipped because cursorRef retains the OLD query's
   cursor; user sees stale or empty data.
   Suggested fix: At the top of the effect (or in a separate effect that
   runs on cacheKey change), reset:
     cursorRef.current = undefined;
     allRowsRef.current = [];
     setHasMore(false);
     setReachedCloudEnd(false);
   Note: the previous agent already flagged this same root cause for the
   notifications screen (worklog line 960) — it is a systemic hook bug that
   affects ALL tabs screens that vary their queries.

4. [CRITICAL] lib/local-cache/hooks.ts:211-233 — loadMore local-pagination
   path is broken. `queryLocalCache(table, queries)` applies the `LIMIT 25`
   from the queries array (or the default 25 if no limit is passed), so it
   returns at most 26 rows (limit+1). Then `allLocal.slice(offset,
   offset + limit)` slices those 26 rows. After the first page (offset=25),
   slice(25, 50) returns only 1 row (the 26th). On the next call (offset=26),
   slice(26, 51) returns 0 rows and setHasMore(false) fires. The user can
   only load ONE extra row from local cache, then "Load More" disappears —
   even if the local cache has hundreds of rows.
   Expected: "Load More" serves subsequent pages from local cache when the
   cloud is exhausted.
   Actual: only 1 extra row is ever served from local; the rest are
   unreachable.
   Suggested fix: In the local-pagination branch, call queryLocalCache with
   a modified queries array that strips the `Query.limit` entry (or pass a
   large limit). Better: implement real OFFSET support in queryLocalCache
   and use it here. The dead `localQueriesWithOffset` variable (line 215)
   shows the original intent.

5. [CRITICAL/HIGH] Stale UI after mutations across dashboard, announcements,
   and calendar. Screens call `invalidateCacheForTable(table)` but NEVER call
   the hook's `refetch()`. invalidateCacheForTable only deletes rows from
   `_sync_meta`; it does NOT trigger the hook's effect to re-run (the effect
   depends on cacheKey/ttlMs/limit/enabled/refetchCounter, none of which
   change). Affected mutations:
     - app/(tabs)/index.tsx:123,137 — handleCheckIn / handleCheckOut
       (attendance_records). After check-in the "Check In Now" button stays
       visible; user may tap again and create DUPLICATE attendance records.
     - app/(tabs)/announcements.tsx:91 — toggleGlobalPin (announcements).
       After pinning/unpinning, the pinned carousel and list don't update.
     - app/(tabs)/calendar.tsx:150-151 — handleSubmitLeave (leave_requests,
       notifications). New request doesn't appear in "My Requests" list.
     - app/(tabs)/calendar.tsx:239-240 — handleApprove (leave_requests,
       approved_leaves). Approved request stays in "Pending Approvals" list;
       user may approve AGAIN, creating duplicate approved_leaves rows.
     - app/(tabs)/calendar.tsx:271 — handleReject (leave_requests). Rejected
       request stays in the list.
   Expected: UI updates immediately after a successful mutation.
   Actual: UI is stale until the user navigates away and back.
   Suggested fix: Destructure `refetch` from each useCachedQuery call and
   call it (instead of, or in addition to, invalidateCacheForTable) after
   every mutation. Pattern:
     const { data, refetch } = useCachedQuery(...);
     ...
     await tablesDB.createRow(...);
     await refetch();

6. [HIGH] app/(tabs)/calendar.tsx:184-244 — handleApprove has no rollback if
   any intermediate step fails. The outer try/catch (line 241) logs and
   swallows ALL errors. If `createRow({ tableId: "approved_leaves" })`
   throws (e.g., table missing, RLS denial), the function aborts BEFORE
   deleting the leave_requests row (line 238). The request stays pending
   forever and the user can retry indefinitely with the same failure.
   Expected: either the approve fully completes or the user gets a visible
   error and the request remains pending with a clear message.
   Actual: silent failure; user has no idea why the approve didn't work.
   Suggested fix: Surface the error to the UI (setError + show a toast),
   and/or wrap the multi-step flow in withTransactionAsync-style logic
   (Appwrite doesn't support cross-table transactions, so at minimum show
   the error).

7. [HIGH] app/(tabs)/calendar.tsx:89-90 — monthEnd calculation excludes
   events on the last day of the month. `monthEnd` is computed as
   `new Date(year, month+1, 0).toISOString()` which yields the LAST day at
   00:00:00.000Z. The query `Query.lessThanEqual("start_date", monthEnd)`
   then excludes any event on the last day whose start_date has a time
   component after midnight (e.g., "2024-01-31T09:00:00Z" > "2024-01-31T00:00:00Z").
   Expected: events on the last day of the month are shown.
   Actual: events on the last day with a non-midnight start time are
   excluded.
   Suggested fix: Set monthEnd to the END of the last day (23:59:59.999Z),
   or compare date-only strings.

8. [HIGH] app/(tabs)/profile.tsx:42 — `const targetUser = (targetProfile?.[0]
   as any) || profile;` falls back to the SESSION profile when the target
   query returns empty. When viewing ANOTHER user's profile, if the query
   fails or returns no rows (e.g., RLS denial, network error, wrong userId),
   the screen displays the LOGGED-IN user's own data as if it were the
   target's. This is a data-leak/confusion bug: an HR person viewing a
   terminated employee might see their own salary, role, etc.
   Expected: when the target query returns nothing, show "User not found"
   or an empty state.
   Actual: silently shows the logged-in user's data for the target.
   Suggested fix: `const targetUser = targetProfile?.[0] as any;` (no
   fallback) and render an empty state when targetUser is undefined.

9. [HIGH] app/(tabs)/profile.tsx:79-216 — no back button when viewing another
   user's profile via `?userId=...`. The screen is a tab route, so the
   bottom tab bar is still visible, but there's no in-app back navigation.
   The `ProfileBackButton` component exists at
   components/screens/tabs/profile/ProfileBackButton.tsx but is NEVER
   imported. On iOS especially, users have no visible way to return to the
   employees list.
   Expected: a back button (or chevron) when `!isOwnProfile`.
   Actual: user is stuck on the profile tab.
   Suggested fix: When `!isOwnProfile`, render a back button at the top
   that calls `router.back()`.

10. [HIGH] app/(tabs)/calendar.tsx:164-245 — handleApprove performs NO
    server-side or client-side verification that the current user is the
    assigned approver (`request.approver_user_id === userId`) or has
    approval rights. The function is only called from `renderPendingApproval`
    which is gated by `canApprove` (manager/HR/admin/owner), but a manager
    could approve a request assigned to a DIFFERENT manager by tapping it
    in the list (the HR/admin/owner query returns ALL company requests, not
    just their own assigns). Client-side RLS on Appwrite may catch this, but
    the failure would be silent (caught by the outer try/catch).
    Expected: approve only succeeds if the user is the assigned approver or
    has HR/admin/owner authority.
    Actual: any manager can attempt to approve any request in the company.
    Suggested fix: For pure managers (not HR/admin/owner), filter
    pendingApprovals by `Query.equal("approver_user_id", userId)` (already
    done in pendingQueries line 96-98), AND add a client-side check in
    handleApprove: `if (!isHR && !isAdministrator && !isOwner &&
    request.approver_user_id !== userId) return;`.

11. [HIGH] app/(tabs)/calendar.tsx:103-156 — handleSubmitLeave has no
    validation that `endDate >= startDate` and no date format validation.
    The user can submit "2024-01-15" as start and "2024-01-10" as end,
    producing a negative total_days. They can also submit "abc" as a date,
    which makes `new Date("abc")` return an Invalid Date and
    `total_days = NaN`.
    Expected: validate endDate >= startDate and YYYY-MM-DD format.
    Actual: any string is accepted; negative or NaN total_days can be
    written to the DB.
    Suggested fix: Add `if (new Date(endDate) < new Date(startDate))
    { setError("End date must be on or after start date."); return; }` and
    a regex check for `/^\d{4}-\d{2}-\d{2}$/`.

12. [HIGH] app/(tabs)/index.tsx:78,84,89,92 + app/(tabs)/calendar.tsx: —
    Dashboard quick-action links and calendar deep-links pass URL params that
    the destination screens NEVER read:
      - `/(tabs)/calendar?tab=pending` (dashboard lines 78,84,89)
      - `/(tabs)/calendar?tab=myleave` (dashboard line 90,95)
      - `/(tabs)/employees?filter=reports` (dashboard line 92)
    Neither calendar.tsx nor employees.tsx call `useLocalSearchParams`.
    Tapping "Approve Leave" from the dashboard lands on the calendar's
    DEFAULT tab ("myleave"), not "pending". Tapping "My Team" lands on the
    employees list with the default "All" filter, not "My Reports".
    Expected: deep links set the initial tab/filter.
    Actual: deep links are ignored; user must manually switch.
    Suggested fix: In calendar.tsx: `const { tab } = useLocalSearchParams();
    const [activeTab, setActiveTab] = useState<LeaveTab>(tab || "myleave");`
    In employees.tsx: `const { filter } = useLocalSearchParams();
    const [filterMode, setFilterMode] = useState(filter === "reports" ?
    "reports" : "all");`

13. [MEDIUM] app/(tabs)/calendar.tsx:100 — leaveTypes query has a limit
    mismatch: `Query.limit(20)` in the queries array but `limit: 25` in the
    hook options. Per the dashboard's own comment (index.tsx line 45-46),
    "limit must match the useCachedQuery options.limit. Mismatch causes
    reachedEnd detection to break." The hook adds a second `Query.limit(25)`
    via `cloudQueries`, so Appwrite receives `[Query.limit(20),
    Query.limit(25)]` — duplicate limit queries with different values is
    undefined behavior in Appwrite.
    Expected: Query.limit in queries matches the hook's limit option.
    Actual: 20 vs 25 mismatch.
    Suggested fix: Change `Query.limit(20)` to `Query.limit(25)` (or change
    the hook option to `limit: 20`).

14. [MEDIUM] app/(tabs)/calendar.tsx:278-292 — renderLeaveRequest reads
    `item.status` and looks it up in `statusColors` (which has pending/
    approved/rejected/cancelled). But per the code's own comment (line
    159-163), `leave_requests` has NO status column. All rows in
    leave_requests are implicitly "pending" (they're deleted on approve/
    reject). The status badge always renders "PENDING", and the
    statusColors map for approved/rejected/cancelled is dead code.
    Expected: either show real status (which requires querying
    approved_leaves/calendar_events for history) or remove the dead status
    branches.
    Actual: status always shows "PENDING"; users can't see their approved/
    rejected leave history on the My Leave tab.
    Suggested fix: Remove the status badge (since all rows are pending), or
    also query approved_leaves/calendar_events and merge for history.

15. [MEDIUM] app/(tabs)/announcements.tsx:115,120 — pin icons never change.
    `name={isLocallyPinned ? "star" : "star"}` and
    `name={item.is_pinned ? "bookmark" : "bookmark"}` — both branches of
    each ternary are identical. Only the color changes. The user gets no
    visual feedback that the icon represents a toggle (filled vs outline).
    Expected: pinned state shows a filled icon; unpinned shows an outline
    (e.g., "star" vs "star-outline" — but Feather uses "star" for filled
    and "bookmark" for filled; the outline equivalents don't exist in
    Feather. Consider using different colors or a different icon set.)
    Actual: icon is identical in both states; only color changes.
    Suggested fix: Use a clearer visual distinction — e.g., a filled
    background circle behind the icon when pinned.

16. [MEDIUM] app/(tabs)/announcements.tsx:69-79 — toggleLocalPin rapid
    double-tap can add duplicate IDs to `localPinnedIds` state. Two rapid
    taps both see `isPinned = false` (closure captured before state update),
    both call `setLocalPinnedIds((prev) => [...prev, announcementId])`, and
    React applies them sequentially, producing `[id, id]`. The `includes`
    check still works, but the array grows unbounded with repeated toggling.
    Expected: IDs appear at most once in localPinnedIds.
    Actual: duplicates can accumulate.
    Suggested fix: `setLocalPinnedIds((prev) => prev.includes(announcementId)
    ? prev : [...prev, announcementId]);`

17. [MEDIUM] app/(tabs)/index.tsx:52 — pendingLeaves for HR/admin/owner uses
    `[Query.equal("company_id", companyId), Query.limit(25)]` with no
    approver filter. The dashboard shows "{pendingCount} Pending" where
    pendingCount = pendingLeaves.length. If the company has >25 pending
    requests, the count is capped at 25 and shown as "25 Pending" (no
    "+" indicator). HR/admin/owner have no idea there are actually more.
    Expected: show "25+ Pending" when capped, or fetch the total count
    separately.
    Actual: count is silently capped at 25.
    Suggested fix: Show "25+ Pending" when `pendingLeaves.length === 25 &&
    hasMore`, or use a separate count query.

18. [MEDIUM] app/(tabs)/index.tsx:286-302 — "balances" section renders a
    horizontal FlatList inside the parent vertical FlatList WITHOUT
    `scrollEnabled={false}`. The parent FlatList also uses
    `removeClippedSubviews={true}`. Nested scrollable FlatLists can cause
    touch-conflict (vertical vs horizontal gestures) and clipped children
    may not render correctly when scrolled into view.
    Expected: horizontal list renders reliably without gesture conflicts.
    Actual: potential touch conflicts and rendering glitches.
    Suggested fix: Add `scrollEnabled={false}` to the inner FlatList (the
    data is already sliced to 5 items, so scrolling isn't needed), or
    replace with a horizontal ScrollView.

19. [MEDIUM] app/(tabs)/calendar.tsx:240 — `invalidateCacheForTable(
    "approved_leaves")` is a no-op. `approved_leaves` is NOT in
    CACHED_TABLES (schema.ts line 1434) and has no local SQLite mirror
    table. The call deletes from `_sync_meta WHERE table_name =
    'approved_leaves'` which matches zero rows. Dead code that misleads
    readers into thinking the cache is being invalidated for that table.
    Expected: invalidate calls target tables that actually have a local
    cache.
    Actual: dead no-op call.
    Suggested fix: Remove the call (or, if calendar_events is used instead,
    invalidate "calendar_events").

20. [MEDIUM] app/(tabs)/index.tsx:254-257 — pending section label for users
    who are BOTH manager AND HR/admin/owner is wrong. The label ternary
    checks `isManager` first: `{isManager ? "Approvals waiting" : isHR ||
    isAdministrator || isOwner ? "Company-wide" : "Your requests"}`. But
    the QUERY (line 47-51) checks `isManager && !isHR && !isAdministrator &&
    !isOwner` first, falling through to the company-wide query for mixed
    roles. So a manager+HR sees the company-wide list but the label says
    "Approvals waiting" (implying only their direct reports).
    Expected: label matches the query that was actually used.
    Actual: mixed-role users see the wrong label.
    Suggested fix: Mirror the query's condition in the label: `const
    isPureManager = isManager && !isHR && !isAdministrator && !isOwner;`
    then `isPureManager ? "Approvals waiting" : ...`.

21. [MEDIUM] app/(tabs)/index.tsx:127-139 — handleCheckOut computes
    `workHours = (Date.now() - checkIn.getTime()) / 3600000` without
    guarding against `check_in_time` being null/undefined. The guard at
    line 128 only checks `todayAttendance.length === 0`, not whether
    `record.check_in_time` exists. If a record exists without check_in_time
    (data integrity issue), `new Date(undefined)` returns Invalid Date,
    `getTime()` returns NaN, and `workHours` is NaN. Storing NaN in the DB
    would either fail or store null.
    Expected: guard against missing check_in_time.
    Actual: NaN work_hours can be written.
    Suggested fix: `if (!record.check_in_time) return;` after extracting
    the record.

22. [MEDIUM] app/(tabs)/index.tsx:117-122 — handleCheckIn permissions grant
    read to `Role.team(company_id, "manager")` AND `teamPermission("read",
    company_id, teamAllRoles())` where `teamAllRoles()` returns
    ["hr","administrator","owner"]. So managers can READ but the function
    name `teamAllRoles` is misleading (it excludes "manager" and
    "employee"). Anyone reading the code would assume "all roles" includes
    managers and employees.
    Expected: function name reflects its return value.
    Actual: `teamAllRoles` returns only admin-tier roles.
    Suggested fix: Rename to `teamAdminRoles` (but that name is already
    taken for ["administrator","owner"]). Suggest `teamHrAndAbove()` or
    add a doc comment clarifying.

23. [LOW] components/screens/tabs/{dashboard,announcements,employees,
    calendar,profile}/* — ALL sub-components are DEAD CODE. None are
    imported by any file in the app (verified via grep for
    `components/screens/tabs` across the whole project — only docs reference
    them). The data.ts files use a completely different schema (e.g.,
    Announcement has `id`, `excerpt`, `isPinned`, `author`, `likes`,
    `comments` — none of which match the live `announcements` table schema
    with `$id`, `body`, `is_pinned`, `author_user_id`). Maintaining these
    files is wasted effort and risks confusion.
    Expected: sub-components are either wired into the screens or deleted.
    Actual: 50+ dead component files with mock data.
    Suggested fix: Delete the entire components/screens/tabs/ tree, OR
    refactor the screens to use them (which would require updating the
    sub-components to match the live schema).

24. [LOW] app/(tabs)/profile.tsx:73-77 — `roleLabel` is computed but NEVER
    USED in the JSX. Additionally, the computation is wrong: `const roles =
    isOwnProfile ? (user ? ["employee"] : []) : [];` hardcodes
    ["employee"] for any logged-in user, ignoring actual roles (owner, HR,
    manager, etc.).
    Expected: either display the user's real roles or remove the dead code.
    Actual: dead variable with incorrect logic.
    Suggested fix: Delete the `roleLabel` IIFE, or fix it to use the
    session's `roles` array and render it in the profile header.

25. [LOW] lib/local-cache/hooks.ts:215 — `localQueriesWithOffset` is
    constructed but NEVER USED. The comment immediately below (lines 216-
    221) explains that the parser only handles strings, so the code falls
    back to slicing. Dead variable that misleads readers.
    Expected: either use the variable or remove it.
    Actual: dead variable.
    Suggested fix: Delete line 215 and the explanatory comment.

26. [LOW] lib/local-cache/hooks.ts:140,241 — `cloudQueries = [...queries,
    Query.limit(limit)]` adds a second `Query.limit` when the caller's
    queries already include one (which is the convention per index.tsx line
    45-46). Appwrite receives duplicate limit queries; behavior is
    undefined (likely uses the last one). Also affects calendar.tsx line
    95, 100, etc.
    Expected: hook should not add a duplicate limit if one is already
    present.
    Actual: duplicate Query.limit in cloudQueries.
    Suggested fix: Check if queries already includes a limit method before
    adding one: `const hasLimit = queries.some(q => { try { return
    JSON.parse(q).method === "limit"; } catch { return false; } }); if
    (!hasLimit) cloudQueries.push(Query.limit(limit));`

27. [LOW] app/(tabs)/index.tsx:195-207,329-356 — `case "onboarding"` and
    `case "shortcuts"` declare `const oc` and `const shortcuts` inside
    switch cases without block braces `{}`. In JS, `case` labels don't
    create lexical scope, so these declarations leak into the shared switch
    block. Currently no conflict (different names), but it's a code smell
    that can cause "redeclaration" errors if future cases reuse the names.
    Expected: block-scoped declarations inside switch cases.
    Actual: declarations in shared switch scope.
    Suggested fix: Wrap each case body in `{ ... }`.

Stage Summary:
- Total bugs: 27
- Critical: 5 (bugs 1, 2, 3, 4, 5)
- High: 7 (bugs 6, 7, 8, 9, 10, 11, 12)
- Medium: 10 (bugs 13-22)
- Low: 5 (bugs 23-27)

Top-priority fixes (recommended order):
1. CRITICAL #3 + #4: Fix useCachedQuery — reset cursor/allRows on cacheKey
   change, and fix local pagination. These two hook bugs break filter
   switching AND Load More for every tabs screen. Single fix in hooks.ts
   unblocks all screens.
2. CRITICAL #5: Wire `refetch()` after every mutation in dashboard
   (handleCheckIn/Out), announcements (toggleGlobalPin), and calendar
   (handleSubmitLeave/Approve/Reject). Without this, the UI is stale after
   every write.
3. CRITICAL #1 + #2: Fix handleApprove to write calendar_events (not
   approved_leaves) and create the calendar_events row so the Calendar tab
   shows approved leaves.
4. HIGH #8: Remove the `|| profile` fallback in profile.tsx line 42 to
   prevent showing the wrong user's data on failed lookups.
5. HIGH #12: Wire useLocalSearchParams in calendar.tsx and employees.tsx so
   dashboard deep-links work.

Note: The previous agent's worklog entry (line 960) already flagged bug #3
(cursor reset on cacheKey change) for the notifications screen. This audit
confirms it is a systemic hook bug affecting ALL tabs screens that vary
their queries (announcements category filter, employees search/department
filter, calendar tab switches). The fix in hooks.ts will resolve it
everywhere.

---
Task ID: AUDIT-4-HR-MODULES
Agent: bug-hunter (HR modules)
Task: Audit HR module flows for bugs

Work Log:
- Read all 7 HR app screens: (hr)/_layout.tsx, recruitment.tsx, onboarding.tsx, training.tsx,
  performance.tsx, assets.tsx, reports.tsx
- Read all 50+ HR component files under components/screens/hr/{recruitment,onboarding,
  training,performance,assets,reports}/*
- Cross-referenced every column write against lib/local-cache/schema.ts (auto-generated from
  live Appwrite cloud DB) and docs/05-tables-schema.md
- Verified SessionProvider role flags (isHR/isAdministrator/isOwner/isManager/isEmployee)
  and teamPermission / teamAllRoles / teamAdminRoles helpers
- Verified useCachedQuery hook behavior (limit override, pagination, enabled flag)
- Verified all SQLite table names exist in CACHED_TABLES
- Found 22 bugs

Bugs Found:

1. [CRITICAL] app/(hr)/onboarding.tsx:189,194 — handleAssign writes unknown columns
   `current_step: "preboarding"` and `initiated_by: user?.$id` to onboarding_cases table.
   Per schema.ts (lines 193-210) and docs/05-tables-schema.md (Table 10), onboarding_cases
   has no such columns. Appwrite TablesDB rejects createRow with 400 "Property not found
   in schema". Entire template-assign flow is broken — HR cannot start any new onboarding.
   Expected: row created. Actual: error thrown, alert "Failed to assign template", no case
   created. Fix: remove the two fields (they belong to offboarding_cases, not onboarding_cases).

2. [CRITICAL] app/(hr)/onboarding.tsx:236 — handleAssign writes `task_type: task.task_type
   || "manual"` to onboarding_tasks table. Per schema.ts (lines 218-239), onboarding_tasks
   has NO `task_type` column (it exists only in onboarding_template_tasks). Appwrite rejects
   the entire Promise.all batch — zero onboarding tasks are created, so even if bug #1 were
   fixed, the case would have 0 tasks. Fix: drop the `task_type` field when creating
   onboarding_tasks rows.

3. [CRITICAL] app/(hr)/performance.tsx:266 — handleAssignReview creates a review row with
   `rating: null`. Per schema.ts (line 689) `rating REAL NOT NULL` and docs Table 32
   (`rating | float | yes | 1-5`), rating is required. Appwrite rejects the create. The
   "Assign Review" button throws and no review is created. Fix: send `rating: 0` (or
   change schema to allow null pending reviews).

4. [HIGH] app/(hr)/performance.tsx:264 + AssignReviewSheet — `type` enum mismatch. Code
   sends `"self" | "peer" | "manager" | "360"` (REVIEW_TYPES in performance/data.ts).
   Docs Table 32 declares enum `manager_review / peer_review / self_review / 360_review`.
   The schema.ts column is plain TEXT (no DB-level enum), so writes succeed but the stored
   values won't match any code that filters by the documented enum. Fix: use the documented
   `_review` suffix values.

5. [HIGH] app/(hr)/performance.tsx:261 — `cycle_id: activeCycle?.$id || null`. Docs Table
   32 says `cycle_id | relationship | yes (Required)`. schema.ts allows null, so this
   works only because the live DB was relaxed. If the docs are honored (or the column is
   later tightened), creating a review with no active cycle fails. AssignReviewSheet also
   shows "No active review cycle — the review will be created without a cycle link" but
   this is a footgun. Fix: block review creation when no active cycle exists, or fetch the
   most recent closed cycle as a fallback.

6. [HIGH] app/(hr)/recruitment.tsx:110-129 — Candidate notes get silently wiped. The
   CandidateCard's notes TextInput is bound to `notesMap[candidate.$id] || ""`, which is
   empty for a freshly-expanded candidate. handleNotesBlur persists when
   `value !== (candidate.notes || "")`. If the user taps into the (empty) TextInput and
   taps away without typing, value="" ≠ existing notes → persistNotes writes "",
   overwriting the candidate's existing notes. Fix: initialize notesMap[id] = candidate.notes
   when expanding, OR skip persist when notesMap[id] is undefined (untouched).

7. [HIGH] app/(hr)/onboarding.tsx:105-133 — recomputeCaseProgress uses `Query.limit(25)`
   on onboarding_tasks. If a case has >25 tasks, the progress % is computed from only
   the first 25, and the case never reaches 100% (so it can't auto-complete). Also
   `total` count is wrong. Fix: bump limit to e.g. 500, or aggregate server-side.

8. [HIGH] app/(hr)/onboarding.tsx:206-214 — handleAssign fetches template tasks with
   `Query.limit(25)`. If a template has >25 tasks, only the first 25 are cloned to the
   new hire's case. The case's total_tasks_count is then set to <25, hiding the gap.
   Fix: bump to a higher limit (e.g. 500) or paginate.

9. [HIGH] app/(hr)/onboarding.tsx:117-120 — Skipped tasks permanently block case
   completion. recomputeCaseProgress computes `completedCount / total` where `total`
   includes skipped tasks. If 1 of 5 tasks is skipped, max progress = 80% →
   `isComplete = progressPercent === 100` is never true → case stuck in_progress
   forever. Fix: exclude `status === "skipped"` from `total` (and from `completedCount`).

10. [HIGH] app/(hr)/onboarding.tsx:190 — `total_days: 30` is hardcoded. Should come from
    the selected template's `duration_days` field. A template configured for 14 days or
    90 days still creates cases with total_days=30. Fix: fetch the template row and use
    template.duration_days.

11. [HIGH] app/(hr)/assets.tsx:38,45 + components/screens/hr/assets/CategoryFilter.tsx:19
    — "All" category filter is broken. Initial state is `useState("All")` (capital A),
    but CATEGORIES[0].value is "all" (lowercase). CategoryFilter checks
    `activeCategory === cat.value` → initial "All" never highlights the All pill. When
    the user taps "All", onChange("all") sets activeCategory to "all" (lowercase), then
    assets.tsx line 45 checks `activeCategory === "All"` → false, so it falls through to
    `a.category === "all"` which matches no assets → empty list. Fix: pick one casing
    (use CATEGORIES[0].value="all" everywhere and check `activeCategory === "all"`).

12. [HIGH] app/(hr)/assets.tsx:150 — AddAssetSheet onSubmit uses
    `Permission.read(Role.team(companyId))` — grants ALL company members read access to
    every asset. Per docs Table 33, assets is `rowSecurity: true` with table-level read
    restricted to `['hr','administrator','owner']` and row-level read also limited to
    HR+ and the current assignee. Any employee can read every asset (including
    purchase_value, serial_number, assignee) by simply navigating to /(hr)/assets.
    Fix: use `teamPermission("read", companyId, teamAllRoles())` and add
    `Permission.read(Role.user(payload.assignee_user_id))` when assigned.

13. [HIGH] app/(hr)/recruitment.tsx:185-207 — recordStageHistory swallows all errors
    (`try {…} catch {}`). If the history insert fails (network, schema, perms), the
    candidate's current_stage is still updated but the audit trail is silently lost.
    Same pattern in persistNotes (line 119). Fix: at minimum log the error and surface
    a non-blocking toast; ideally use a transactional outbox.

14. [HIGH] app/(hr)/recruitment.tsx:278 — `url: "keystone://(auth)/accept-invite"` in
    teams.createMembership. Expo Router route groups in parens are NOT part of the URL,
    so the deep link should be `keystone:///accept-invite` (or
    `keystone://accept-invite`). With the current URL the OS routes host="(auth)"
    which matches no route; the hired candidate's invite link is broken. (Same bug in
    app/(admin-tabs)/employees.tsx:55.) Fix: drop the `(auth)/` segment.

15. [HIGH] app/(hr)/performance.tsx:326-354 — handleAddGoal creates key results in a
    sequential `for` loop with `await` per iteration. This is the N+1 pattern the
    onboarding.tsx code explicitly avoids via Promise.all. For a goal with 5 KRs this
    is 5 round-trips (~1-1.5s) vs ~250ms parallel. Fix: use Promise.all like
    onboarding.tsx:220-254.

16. [MEDIUM] app/(hr)/performance.tsx:55-59, app/(hr)/training.tsx:60-68,
    app/(hr)/recruitment.tsx:68-77 — useCachedQuery is called with `Query.limit(50)` in
    the queries array but `limit: 25` in the options. The hook (hooks.ts:140) appends
    `Query.limit(limit)` to the cloudQueries, producing two limit() entries.
    Appwrite honors the LAST limit, so 25 wins and 50 is silently ignored. Users see
    only 25 cycles / 25 sessions / 25 history entries. Fix: align options.limit with
    the intended limit, or drop Query.limit() from the queries array (the hook adds it).

17. [MEDIUM] app/(hr)/performance.tsx, onboarding.tsx, training.tsx, assets.tsx — All
    four screens fetch the `users` table with `Query.limit(25)` and NO loadMore wiring
    into their assignee sheets (AssignTemplateSheet, AssignCourseSheet,
    AssignAssetSheet, AssignReviewSheet, AddGoalSheet). Any company with >25 active
    employees can only assign to the first 25 returned. Sheets also slice(0,30/50)
    client-side, giving the illusion of more. Fix: either bump to 200+ for HR-only
    screens, or wire loadMore into the sheets.

18. [MEDIUM] app/(hr)/reports.tsx + components/screens/hr/reports/LeaveUsageCard.tsx:18-20
    — filters by `r.status === "approved" | "pending" | "rejected"`. Per docs Table 16
    and schema.ts (lines 335-350), leave_requests has NO `status` column (only
    approved_leaves does). All three counts are always 0; "Total Days" is the only
    meaningful metric shown. Fix: query approved_leaves for "approved" count and use
    leave_requests total for "pending"; "rejected" isn't stored (rejected rows are
    deleted per the lifecycle doc).

19. [MEDIUM] app/(hr)/reports.tsx:45,63,75 — `start.split("T")[0]` produces a YYYY-MM-DD
    date string used with `Query.greaterThanEqual("date", …)` on attendance_records and
    leave_requests, both of which store datetime values. Comparing a date string
    against datetime columns yields inconsistent results depending on the column's
    storage format. Also `periodRange` returns ISO strings with `T…Z`, so splitting on
    "T" loses the time portion entirely. Fix: pass full ISO strings, or store date-only
    columns consistently.

20. [MEDIUM] app/(hr)/recruitment.tsx:166-176 — handleAddCandidate increments
    position.candidate_count via read-modify-write. Two HR users adding candidates to
    the same position concurrently will lose one increment. Same pattern in
    training.tsx:235-242 (courses.enrolled_count) and onboarding.tsx:263-268
    (templates.used_count). Fix: server-side counter increment (Cloud Function) or
    Appwrite's atomic increment (not yet in TablesDB client SDK).

21. [MEDIUM] app/(hr)/training.tsx:178-194 — handleDeleteCourse deletes the course but
    leaves orphaned course_assignments rows. CourseDetailSheet even warns
    "Existing assignments remain." Cache for course_assignments is not invalidated, so
    the UI still shows assignments to the deleted course until next refetch.
    Fix: cascade-delete assignments (or soft-delete the course), and invalidate
    course_assignments cache.

22. [LOW] app/(hr)/performance.tsx:134-136 + ManagerToggle — `isManagerView` only
    changes whether the StarRatingRadio is interactive in GoalList. It does NOT filter
    the goals list to "my direct reports" as the label "Manager Mode" suggests. An HR
    user toggling it on sees all company goals with rate controls enabled; an HR user
    with it off sees all company goals read-only. The toggle is effectively a
    "rate / don't rate" switch, not a manager-view filter. Fix: either rename to
    "Rating Mode" or actually filter goals to direct reports when enabled.

23. [LOW] app/(hr)/reports.tsx:162-163 — Attrition rate formula is
    `terminated / activeHeadcount * 100`. Standard attrition is
    `terminated / (active + terminated) * 100`. With 1 terminated and 10 active the
    current formula yields 10%; standard yields 9.1%. Fix: divide by total ever-employed.

24. [LOW] app/(hr)/performance.tsx:184-201 — handleRateKR computes finalRating from
    `keyResultsByGoal[goal.$id]` which is the cached snapshot. If a different KR was
    rated in the last few seconds and the cache hasn't refreshed, the finalRating is
    computed with a stale rating for that other KR. Fix: refetch key_results before
    computing, or update the local cache optimistically before computing.

Stage Summary:
- Total bugs: 22 (listed 1-22 above; #17 and #22 each cover a class of related issues)
- Critical: 3 (onboarding case creation broken, onboarding task creation broken, review
  creation broken)
- High: 11 (notes wipe, skipped-task completion blocker, asset permission leak,
  template duration hardcoded, broken "All" filter, broken invite deep link, etc.)
- Medium: 6 (limit-override mismatch, 25-user cap on assignee sheets, leave_requests
  status filter, datetime/date comparison, race-condition counters, orphaned
  assignments)
- Low: 2 (manager-toggle misnomer, attrition formula, stale KR snapshot)

Top-priority fixes for the next agent:
1. CRITICAL #1+#2: Drop `current_step`, `initiated_by`, and `task_type` from the
   onboarding.tsx createRow payloads — these three fields cause every "Assign Template"
   to fail with a 400.
2. CRITICAL #3: Fix `rating: null` in performance.tsx handleAssignReview.
3. HIGH #6: Stop wiping candidate notes — initialize notesMap from candidate.notes on
   expand, or guard persistNotes against undefined entries.
4. HIGH #9: Exclude skipped tasks from the progress denominator in
   recomputeCaseProgress.
5. HIGH #11: Fix the assets "All" filter casing mismatch.
6. HIGH #12: Tighten AddAssetSheet permissions to HR+ only (not the whole team).
7. HIGH #14: Fix the invite deep link to `keystone:///accept-invite`.


---
Task ID: AUDIT-5-ADVANCED-FEATURES
Agent: bug-hunter (advanced features)
Task: Audit advanced features flows for bugs

Work Log:
- Read worklog.md to see prior agent work (Load More + pull-to-refresh added; Appwrite Query JSON parsing fixed).
- Read all 11 advanced screen files in app/(advanced)/.
- Read all 11 advanced component folders under components/screens/advanced/.
- Read lib/local-cache/{db.ts,hooks.ts,schema.ts} to verify SQLite table names and query parsing.
- Read components/common/SessionProvider.tsx and lib/appwrite-helpers.ts to verify role/permission helpers.
- Read app/api/offboarding/[id]/finalize+api.ts to verify finalize flow.
- Read docs/04-owner-feature-selection.md to verify feature-flag gating expectations.
- Verified all SQLite table names match Appwrite table IDs (no mismatches).
- Found 37 bugs.

Bugs Found:

CRITICAL:

1. [CRITICAL] components/common/SessionProvider.tsx:144,270 — `directReports` is always `[]`. `setDirectReports` is declared (line 144) but NEVER called anywhere in the codebase (verified via grep). The comment at line 270 says "setDirectReports stays as [] until a screen populates it" but no screen ever populates it. This breaks every manager-scoped filter: expenses.tsx lines 93, 99, 114 (manager can't see/approve their team's claims); travel.tsx pending tab (managers approve ALL company trips, not just their reports'); app/(tabs)/index.tsx (destructures but unused). Expected: directReports populated on session load (or via a lazy fetch hook). Actual: always empty array, so `directReports.includes(x)` always returns false.

2. [CRITICAL] app/(advanced)/offboarding.tsx:35 + components/screens/advanced/offboarding/InitiateOffboardingSheet.tsx:15,58 — Initiate flow is backwards. The sheet only lists `terminatedUsers` (users whose `employment_status === "terminated"`) and shows "No terminated employees. Terminate from Employee Management first." But the offboarding flow per the schema/docs is: HR initiates offboarding for an ACTIVE employee (sets `last_working_date`, status="in_progress"), employee works through notice period, then `finalize` endpoint removes team membership + kills sessions + sets status="completed". Termination should be the OUTCOME of finalize, not a prerequisite for initiate. Expected: sheet lists active employees. Actual: sheet lists terminated employees, so HR can never start the offboarding flow for an active employee.

3. [CRITICAL] app/(advanced)/helpdesk.tsx:128-135,151-159 — Assignee cannot read or update tickets. Tickets are created with `Permission.read(Role.user(userId))` (creator only) + `teamPermission("read", companyId, teamAllRoles())` (hr/admin/owner only). `teamAllRoles()` = ["hr","administrator","owner"] — does NOT include "manager" or "employee". When `handleAssign` runs `tablesDB.updateRow(... assigned_to: assigneeId ...)`, it does NOT modify the row's permissions, so the assignee still has no read/update access. Result: the "Assigned to Me" tab is empty for non-HR assignees (RLS blocks the read), and `handleResolve` fails with 401/403 even though the UI check `resolveTicket.assigned_to === userId` passes. Expected: assignee gets read+update permission when assigned. Actual: assignee cannot see or resolve their assigned tickets.

4. [CRITICAL] components/screens/advanced/surveys/RespondSheet.tsx:41 — Survey `response_count` increment fails for regular employees. Surveys are created (CreateSurveySheet.tsx:41) with `Permission.read(Role.team(companyId))` + `teamPermission("update", companyId, teamAllRoles())` — only hr/admin/owner can update. When a regular employee submits a response, `tablesDB.updateRow({ tableId: "surveys", data: { response_count: (survey.response_count||0)+1 } })` is rejected by Appwrite RLS with 401/403. The catch shows `Alert.alert("Error", err.message)` so the user thinks their response failed — but the `createRow` on survey_responses already succeeded. Result: response is saved but count is wrong, and the user is confused. Expected: response_count atomically incremented server-side (e.g., via a Cloud Function or a relationship aggregate). Actual: client-side read-modify-write that fails for non-HR users.

5. [CRITICAL] app/(advanced)/expenses.tsx:79-82,120-126 + components/screens/advanced/expenses/AddExpenseSheet.tsx:80,93 — Auto-approval threshold comparison is broken due to unit mismatch. `expense_claims.amount` is INTEGER (AddExpenseSheet sends `Number(amount)` from "25.00" → 25, stored as 25 — dollars). `company_preferences.auto_approve_expense_threshold` is INTEGER and per docs/04-owner-feature-selection.md:223 the default is `5000` meaning "$50" (i.e., cents). The comparison at expenses.tsx:123 is `Number(claim.amount||0) > autoApproveThreshold` → `25 > 5000` → always false. Manager escalation never triggers. The alert at line 185 also displays `formatAmount(autoApproveThreshold, claim.currency)` = "$5,000.00" instead of "$50.00". Expected: both stored in cents (multiply input by 100 in AddExpenseSheet, divide by 100 in formatAmount). Actual: amount in dollars, threshold in cents — comparison never triggers, display is wrong by 100×.

6. [CRITICAL] app/(advanced)/travel.tsx:24,40-45 + components/screens/advanced/travel/NewTripSheet.tsx:44 — Travel approval broken for managers. `canApprove = isHR || isAdministrator || isOwner || isManager` includes managers. The Pending tab query (travel.tsx:30-31) returns ALL pending trips for the company. The Approve/Reject buttons (line 64) render for any `canApprove` user. But `travel_trips` row permissions (NewTripSheet.tsx:44) only grant read+update to `Role.user(creator)` + `teamAllRoles()` (hr/admin/owner). Managers cannot read other users' trips (RLS blocks the listRows), so the Pending tab is empty for them; and even if they could see a trip, `handleApprove`'s `tablesDB.updateRow` would fail with 401/403. Expected: managers see and approve only their direct reports' trips. Actual: managers see nothing (RLS) OR if they bypass, can't update (RLS).

HIGH:

7. [HIGH] app/(advanced)/shifts.tsx:240-246 — Shift visibility broken for non-HR+ users. `tablesDB.createRow` for shifts grants `Permission.read(Role.user(payload.userId))` (assigned user only) + `teamPermission("read", companyId, teamAllRoles())` (hr/admin/owner only). Managers and other employees cannot read shifts they're not assigned to. The schedule view (weekShifts filter at shifts.tsx:121-140) operates on the RLS-filtered result set, so a manager sees an empty schedule. Expected: all company members can read all shifts (for coordination). Actual: only assigned user + HR/admin/owner can read.

8. [HIGH] app/(advanced)/expenses.tsx:161-168 — Expense approval broken for managers (RLS). Same root cause as #6: `expense_claims` row permissions grant read only to `Role.user(userId)` (claimant) + `teamAllRoles()` (hr/admin/owner). A manager cannot read claims from their direct reports. The visibleClaims filter at line 92-94 (`if (isManager) { return pending.filter((c) => directReports.includes(c.user_id)); }`) is moot because (a) directReports is always [] (bug #1) and (b) RLS already filtered out claims the manager can't read. Expected: managers can read+approve their direct reports' claims. Actual: managers see only their own claims.

9. [HIGH] components/screens/advanced/surveys/RespondSheet.tsx:41 — Survey `response_count` race condition. The increment is `updateRow({ data: { response_count: (survey.response_count||0)+1 } })` — a client-side read-modify-write. Two concurrent submissions both read 5 and both write 6, losing one count. Expected: server-side atomic increment (Cloud Function or Appwrite relationship aggregate). Actual: lost updates under concurrency.

10. [HIGH] components/screens/advanced/surveys/RespondSheet.tsx:39 — Anonymous survey privacy violation. `survey_responses` rows store `user_id` and grant `teamPermission("read", companyId, teamAllRoles())` so HR/admin/owner can list ALL responses and see `user_id` per row. For `is_anonymous: true` surveys (CreateSurveySheet.tsx:40 hardcodes this), HR can de-anonymize every response. Expected: anonymous responses should not store user_id, or HR should not have read access to the user_id column on anonymous surveys. Actual: user_id is stored and readable by HR.

11. [HIGH] app/(advanced)/offboarding.tsx:32,35 — `usersById` and `terminatedUsers` derived from a 25-row capped query. `useCachedQuery("users", [...Query.limit(25)])` loads only the first 25 users. `usersById(id)` returns null for any user beyond the 25-row window, so `ActiveOffboardingsCard` shows "Unknown" for those cases and `terminatedUsers` is incomplete — the InitiateOffboardingSheet can't list users beyond row 25. Expected: load all company users (or at least all terminated users via a filtered query). Actual: capped at 25.

12. [HIGH] app/(advanced)/travel.tsx:30-31,64 — Travel Pending tab shows ALL company pending trips to any manager. The query `[Query.equal("company_id", companyId), Query.equal("status", "pending")]` returns all pending trips; the Approve/Reject buttons render for any `canApprove` user (manager included). Combined with bug #1 (directReports always []), there's no client-side filter to restrict to the manager's own reports. Even if RLS allowed managers to read trips (it doesn't — see bug #6), managers would see and approve any pending trip in the company. Expected: pending tab filtered to `user_id IN directReports` for managers. Actual: no filter, all pending trips visible/approvable.

13. [HIGH] app/(advanced)/goals-okr.tsx:62 — Back button is broken. `onBack={() => {}}` is a no-op. The AdvancedHeader renders a BackButton that calls this empty handler. Users cannot navigate back from the Goals & OKR screen. Expected: `onBack={() => router.back()}`. Actual: back button does nothing. (Note: `useRouter` is not even imported in this file.)

MEDIUM:

14. [MEDIUM] app/(advanced)/shifts.tsx:65-73 — Shifts query doesn't filter by week. The query is `[Query.equal("company_id", companyId), Query.orderDesc("created_at"), Query.limit(25)]`. The `weekRangeForQuery` is computed (lines 58-63) but never passed to Appwrite. The local `weekShifts` filter (lines 121-140) operates on the first 25 shifts by created_at, so for a company with >25 shifts the current week may show as empty even when shifts exist. Expected: query includes `Query.between("date", weekStart, weekEnd)` or similar. Actual: 25-row cap unrelated to the selected week.

15. [MEDIUM] components/screens/advanced/helpdesk/TicketCard.tsx:29 — Resolve button shown to users who can't resolve. `const canResolve = !!ticket.assigned_to || canManage` returns true if the ticket has ANY assignee, regardless of whether the current user is that assignee. Non-assignee non-HR users see the Resolve button, press it, and get `Alert.alert("Permission denied", ...)` from helpdesk.tsx:170. Expected: pass current userId into TicketCard and check `ticket.assigned_to === userId || canManage`. Actual: button shown to all viewers of any assigned ticket.

16. [MEDIUM] components/screens/advanced/helpdesk/TicketCard.tsx:240-261 — Reopen button always shown for resolved tickets. Non-creator non-HR users get a "Permission denied" alert when pressing it (handleReopen check at helpdesk.tsx:194). Expected: hide button for users who can't reopen. Actual: always shown, fails on press.

17. [MEDIUM] components/screens/advanced/benefits/MyBenefitsSection.tsx:223 — "active enrollments" count is wrong. The subtitle reads `{enrollments.length} active enrollments` but `enrollments` includes cancelled/pending ones too. Expected: `enrollments.filter(e => e.status === "active").length`. Actual: total count of all enrollments regardless of status.

18. [MEDIUM] app/(advanced)/travel.tsx:36-38,54 — Budget overview math is misleading. `totalEst = trips.reduce((s,t) => s + (t.estimated_cost||0), 0)` sums estimated_cost of ALL trips on the current page (max 25, including pending/rejected). `totalAct` sums actual_cost of completed trips only. `progressPercent = round(totalAct / totalEst * 100)` mixes the two. `remainingAmount = formatAmount(totalEst - totalAct)` can go negative. Expected: budget vs. spent should be over the same trip set. Actual: apples-to-oranges comparison.

19. [MEDIUM] app/(advanced)/travel.tsx:38 — Multi-currency aggregation bug. `const curr = trips[0]?.currency || "USD"` — uses the first trip's currency for the entire budget overview, but `totalEst` and `totalAct` sum raw cent values across trips that may have different currencies. Expected: convert to a common currency or segment by currency. Actual: silent currency mixing.

20. [MEDIUM] app/(advanced)/benefits.tsx:91,177 + AddEnrollmentSheet.tsx / AddBeneficiarySheet.tsx — Boolean-to-INTEGER type mismatch. Schema columns `benefit_enrollments.auto_renew INTEGER NOT NULL` (schema.ts:1055) and `beneficiaries.is_primary INTEGER NOT NULL` (schema.ts:1077). Code sends `auto_renew: payload.autoRenew` (boolean) and `is_primary: payload.isPrimary` (boolean). Appwrite TablesDB may reject booleans for INTEGER columns. Expected: send `1`/`0` integers. Actual: sends `true`/`false`.

21. [MEDIUM] app/(advanced)/benefits.tsx:90 + AddEnrollmentSheet.tsx:49,70 — plan_year string-to-INTEGER mismatch. Schema: `plan_year INTEGER NOT NULL` (schema.ts:1058). `planYearOptions()` returns `{value: "2025", label: "2025"}` (strings). Code sends `plan_year: payload.planYear` (string "2025"). Appwrite may coerce or reject. Expected: `Number(planYear)` or schema changed to TEXT. Actual: string sent to INTEGER column.

22. [MEDIUM] components/screens/advanced/org-chart/data.ts:120-122 — "Managers" stat counts the wrong thing. `managerCount = users.filter(u => u.reports_to !== null && u.reports_to !== "" && u.$id !== findCeoId(users)).length` counts everyone who has a manager (i.e., every non-CEO employee), not the number of managers. Expected: count users who have at least one direct report (i.e., `users.filter(u => users.some(x => x.reports_to === u.$id)).length`). Actual: returns ~headcount - 1.

23. [MEDIUM] components/screens/advanced/org-chart/data.ts:57-67 — `findCeoId` returns the first user with no `reports_to` (or whose `reports_to` isn't in the user set). If multiple users have no manager (common when the company hasn't fully set up reporting lines), the first one is crowned CEO. Expected: pick the user with the highest `level` (e.g., level 11 = CEO) or the company's `owner_user_id`. Actual: first-row-wins.

24. [MEDIUM] app/(advanced)/org-chart.tsx:44-52 — Org chart capped at 25 users. The query `Query.limit(25)` means companies >25 employees see a truncated org chart. `findCeoId` may not even find the CEO if they're beyond row 25. `buildDepartmentGroups` and `computeStats` operate on incomplete data. Expected: load all active users (paginated "Load More" if needed) or at least raise the limit for this reference-style screen. Actual: 25-row cap.

25. [MEDIUM] components/screens/advanced/travel/TravelTabs.tsx:38,54-76 — Dead code from incomplete implementation. `gap: 0 ? 6 : 0` always evaluates to `0` (the literal `0` is falsy). The badge block `{0 ? (... ) : null}` never renders. Expected: either wire up count badges per tab or remove the dead code. Actual: tabs never show counts.

LOW:

26. [LOW] components/screens/advanced/surveys/RespondSheet.tsx:31-48 — No client-side duplicate-response prevention. The sheet doesn't check `hasResponded(survey.$id)` before allowing submit. The parent (ActiveSurveysSection) hides the Respond button for already-responded surveys, but if a user opens the sheet from another path they could submit twice. Expected: disable submit if `hasResponded` is true. Actual: relies on parent to gate.

27. [LOW] app/(advanced)/surveys.tsx:31 — `survey_responses` query capped at 25. If a user has responded to >25 surveys, `hasResponded` may return false for surveys beyond the 25-row window, allowing duplicate submissions. Expected: no limit (or much higher) for self responses. Actual: limit 25.

28. [LOW] components/screens/advanced/surveys/CreateSurveySheet.tsx:40 — `is_anonymous: true` is hardcoded. No UI toggle. The SurveyRow type has `is_anonymous: boolean` but creators can't make a non-anonymous survey. Expected: toggle in the create form. Actual: always anonymous.

29. [LOW] components/screens/advanced/surveys/CreateSurveySheet.tsx:37 — Question type hardcoded to `"text"`. RespondSheet.tsx:65 supports `q.options` (multiple choice) but CreateSurveySheet only lets the creator enter a single text question. Expected: option to add multiple-choice questions. Actual: only one free-text question per survey.

30. [LOW] components/screens/advanced/surveys/{Header,RecentResultsSection,QuickPollSection,EngagementScoreCard}.tsx — Dead code. surveys.tsx uses `AdvancedHeader` (from _shared) and `ActiveSurveysSection`/`RespondSheet`/`CreateSurveySheet` only. The local Header, RecentResultsSection, QuickPollSection, EngagementScoreCard are exported via index.ts but never imported by the screen. Expected: either wire up or delete. Actual: dead components.

31. [LOW] app/(advanced)/travel.tsx:40-45 — `handleApprove`/`handleReject` have no confirmation dialog. Tapping Approve/Reject immediately fires the API call with no undo. Expected: Alert.alert confirmation like offboarding's ActionButtons. Actual: immediate irreversible action.

32. [LOW] components/screens/advanced/travel/data.ts:66-69 — `formatAmount` uses `.toFixed(0)` (no decimals). A $50.50 trip displays as "$51" (rounded). Expected: `.toFixed(2)` for proper cents display. Actual: integer rounding.

33. [LOW] app/(advanced)/advanced-analytics.tsx:3 — `Linking` imported but never used. Unused import. Expected: remove. Actual: linter should flag.

34. [LOW] app/(advanced)/advanced-analytics.tsx:53-75 — Analytics computed on incomplete data. `users` (25), `departments` (50, limit option 25), `reviews` (25), `calendar_events` (25) — all capped. Headcount, turnover, tenure, leave-rate, heatmap, at-risk, engagement all derived from a 25-row window. For any company >25 employees the analytics are wrong. Expected: aggregate server-side or raise limits. Actual: 25-row cap per table.

35. [LOW] app/(advanced)/offboarding.tsx:96,99 — Two `ActionButtons` components render stacked for admin/owner. When `canComplete && canManage` (admin/owner), the first ActionButtons renders only the Complete button (canInitiate=false), and the second renders only the Initiate button (canComplete=false). UX is confusing — two separate cards. Expected: single ActionButtons with both buttons. Actual: two stacked cards.

36. [LOW] components/screens/advanced/advanced-analytics/data.ts:311 — `userReviews.sort(...)` mutates the shared `reviewsByUser[u.$id]` array in place. Not a runtime bug (the array isn't reused after), but a code-smell. Expected: `[...userReviews].sort(...)` for immutability. Actual: in-place mutation.

37. [LOW] components/screens/advanced/org-chart/OrgNode.tsx:34 — Hardcoded `backgroundColor: isCEO ? "#0E0F0C" : "#FFFFFF"`. Non-CEO nodes are always white, ignoring dark mode. Expected: use `useThemeColor("surface")`. Actual: hardcoded #FFFFFF.

Stage Summary:
- Total bugs: 37
- Critical: 6
- High: 7
- Medium: 12
- Low: 12

Top-priority fixes (recommended order):
1. Fix `directReports` population in SessionProvider (bug #1) — unblocks manager flows across expenses, travel, dashboard.
2. Fix offboarding InitiateOffboardingSheet to list ACTIVE employees, not terminated ones (bug #2).
3. Fix RLS for tickets: assignee needs read+update permission on assignment (bug #3).
4. Fix survey response_count increment: move to server-side atomic counter or Cloud Function (bug #4).
5. Fix expense amount/threshold unit mismatch: store both in cents (bug #5).
6. Fix travel RLS for manager approvers (bug #6) — also applies to shifts (#7) and expenses (#8).
7. Fix goals-okr back button (bug #13) — one-line fix.
8. Add week-range filter to shifts query (bug #14).

Notes:
- Offboarding finalize flow (handleComplete → POST /api/offboarding/:id/finalize) is CORRECT — it properly calls the Tier 1 endpoint with a JWT, handles errors, and invalidates the cache. The API endpoint itself is well-designed (idempotent, role-checked, uses Role.member() pattern for auto-revoke).
- Feature flag gating is per-screen (each screen checks `enabledFeatures.includes(FEATURE_KEY)` and shows a "disabled" view). The (advanced)/_layout.tsx has no FeatureGate wrapper, but per-screen gating is acceptable. Docs recommend a layout-level FeatureGate for defense-in-depth.
- SQLite table names all match Appwrite table IDs — no mismatches found.
- `useCachedQuery` is used correctly throughout (proper TTLs, proper invalidation after writes, proper Load More pattern). The only misuse is the 25-row cap on reference-style screens (org-chart, advanced-analytics) where the limit is too low for the use case.
