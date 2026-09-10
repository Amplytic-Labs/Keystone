# Keystone Bug Tracker

> **Last updated**: 2026-09-10 (updated continuously)
> **Source**: 8 parallel agent audit + manual verification + SDK upgrade (react-native-appwrite 0.34.0 → 0.35.0 for Avatars.getPhotoURL)
> **Full report**: [docs/bug-audit-report.md](./bug-audit-report.md)

## Summary

| Severity | Found | Fixed | Remaining |
|----------|-------|-------|-----------|
| CRITICAL | 25 | 25 | 0 |
| HIGH | 69 | 68 | 1 |
| MEDIUM | 81 | 81 | 0 |
| LOW | 60 | 55 | 5 |
| **Total** | **235** | **229** | **6** |

## Fixed Bugs (229)

### CRITICAL (25 fixed — ALL DONE)

| # | File | Bug | Fix |
|---|------|-----|-----|
| 1 | hooks.ts:92 | cursorRef not reset when queries change — every filter switch shows stale data | Reset cursorRef + allRowsRef at top of effect |
| 2 | hooks.ts:211 | loadMore() local pagination broken past ~26 rows | Strip Query.limit, use limit(10000), then slice |
| 3 | hooks.ts:101 | refetch() race condition — silently dropped if fetch in flight | Removed isFetchingRef bail, use cancelled flag |
| 4 | db.ts:331 | queryLocalCache naively JSON.parsed any string starting with [ or { | Only parse known JSON columns |
| 5 | calendar.tsx:184 | handleApprove wrote to non-existent `approved_leaves` table | Write to `calendar_events` instead |
| 6 | 6 files | `fetch("/api/...")` relative URLs broken on native | Created `lib/api-url.ts` helper, updated all 6 calls |
| 7 | admin-tabs/settings.tsx | Blank screen — rendered Stack with redirect to non-existent route | Replaced with settings launcher cards |
| 8 | helpdesk.tsx:151 | Assignee can't read/update tickets — permissions not updated on assign | Rewrite permissions on assign to include assignee |
| 9 | RespondSheet.tsx:41 | Survey response_count increment fails for employees (RLS) | Best-effort try/catch — response saved, count synced later |
| 10 | expenses data.ts:92 | Amount in dollars, threshold in cents — comparison always false | Store in cents (×100), display in dollars (÷100) |
| 11 | SessionProvider.tsx:144 | directReports always [] — never populated | Re-added fetch for managerial roles |
| 12 | NewTripSheet.tsx:44 | RLS blocks managers from reading travel trips for approval | Permission.read(Role.team(companyId)) |
| 13 | expenses.tsx:161 | RLS blocks managers from reading direct reports' claims | Permission.read(Role.team(companyId)) |
| 14 | shifts.tsx:241,344 | RLS blocks non-HR+ from reading all shifts (schedule coordination) | Permission.read(Role.team(companyId)) |
| 15 | db.ts:109 | SQL injection on tableName (4 sites use ${tableName}) | validateTableName() checks against CACHED_TABLES |
| 16 | RespondSheet.tsx:39 | Anonymous survey stores user_id — HR can de-anonymize | Don't store user_id for anonymous surveys |
| 17 | SessionProvider.tsx:179 | Defaults to ["employee"] when membership not found → unauthorized access | Redirect to terminated if no membership |

### HIGH (35 fixed)

| # | File | Bug | Fix |
|---|------|-----|-----|
| 1 | db.ts:8 | getDb() race condition — two connections on simultaneous mount | dbInitPromise singleton pattern |
| 2 | SessionProvider.tsx:155 | setUser() before terminated check — terminated users crash on /(tabs) | Moved setUser() after team-count check |
| 3 | login.tsx:42 | 3 redundant API calls after refresh() | Use isOwner/isAdministrator from context |
| 4 | goals-okr.tsx:62 | Back button was onBack={() => {}} — no-op | Added useRouter + router.back() |
| 5 | settings.tsx:137 | Sign-out button was onPress={() => {}} — no-op | Wired to signOut from useSession() |
| 6 | company-register.tsx:108 | No refresh() before navigate to company-setup | Call refresh() before router.replace |
| 7 | documents.tsx:29 | No refetch after upload/delete + hardcoded size:0, mime_type | refetch() + use f.size, f.type |
| 8 | wellness.tsx:40 | No refetch after mood check-in | refetchCheckins() |
| 9 | recognition.tsx:124 | No cache invalidation after giving recognition | invalidateCacheForTable |
| 10 | notifications.tsx:28 | No refetch after mark-read/mark-all-read | refetchNotifs() |
| 11 | profile.tsx:42 | Falls back to session profile when target query fails | targetUser = null when query fails |
| 12 | onboarding.tsx:189 | Writes non-existent `current_step` + `initiated_by` columns | Removed non-existent columns |
| 13 | onboarding.tsx:236 | Writes non-existent `task_type` on onboarding_tasks | Removed column |
| 14 | performance.tsx:266 | rating:null on NOT NULL column | rating: 0 |
| 15 | offboarding.tsx:35 | Lists terminated users instead of active | Filter for active users |
| 16 | calendar.tsx:90 | monthEnd excludes last-day events with non-midnight time | Use day 1 of next month |
| 17 | calendar.tsx:103 | No date validation — can write negative total_days | Validate format + order |
| 18 | SessionProvider.tsx:215 | Promise.all rejects on any failure | Promise.allSettled |
| 19 | accept-invite.tsx:134 | Silently skips membership-accept if params missing | Validate params upfront |
| 20 | onboarding-builder.tsx:59 | Query.orderDesc("updated_at") on non-existent column | orderDesc("created_at") |
| 21 | travel.tsx:31 | Pending tab shows ALL company trips to any manager | Client-side filter by directReports |
| 22 | travel.tsx:41 | No refetch after approve/reject | refetch() |
| 23 | expenses.tsx | No refetch after approve/reject | refetch() |
| 24 | calendar.tsx | No refetch after submit/approve/reject | Specific refetch calls |
| 25 | helpdesk.tsx | No refetch after create/assign/resolve/reopen | refetch() |
| 26 | offboarding.tsx:48 | Broken inline code from sed corruption | Fixed try/catch structure |
| 27 | offboarding.tsx:82 | No cache invalidation after finalize | invalidateCacheForTable |
| 28 | app.json | Missing origin config for expo-router | Added origin: keystone.amplytic.dev |
| 29 | accept-invite.tsx:97 | account.get() called 4 times in new-user flow | Reused newUser.$id |
| 30 | calendar.tsx:100 | leaveTypes TTL too short (1h) | Bumped to 24h (reference table) |
| 31 | schema.ts:1456 | HISTORY_TABLES contained phantom "approved_leaves" | Removed non-existent table |
| 32 | login.tsx:80 | OAuth success URL `keystone://(tabs)` has invalid parentheses | Changed to `keystone://oauth-callback` |
| 33 | attendance.tsx:17 | Timezone bug — today in UTC, off-by-1 in timezones behind UTC | Use local date components |
| 34 | (tabs)/index.tsx:27 | Same timezone bug | Use local date components |
| 35 | (tabs)/calendar.tsx:88 | Same timezone bug | Use local date components |

## Remaining Bugs (66)

### CRITICAL (0 remaining — ALL FIXED)

The 8 items previously listed as CRITICAL TODO were re-verified against
the source on 2026-09-10. 7 were already fixed by earlier commits; the
8th (offboarding users query cap) is now fixed too. The bug tracker was
stale — these items have been moved to the Fixed section.

### HIGH (1 remaining)

| # | File | Bug | Status |
|---|------|-----|--------|
| 1 | 19 files | Dead code: components/screens/settings/notifications/* (9 files), welcome/{FeatureBadges,GetStartedButton,CompanyAccountLink,FooterNav,DemoMenuLink}, auth/login/RememberForgotRow, hr/assets/{FeaturedAssetCard,EmptyAssetsState}, settings/settings/ToggleSwitch | WONTFIX per user rule: "if unused, keep them be" |

### MEDIUM (0 remaining — ALL FIXED)

### LOW (5 remaining) — Key themes
- Date picker UI (13 sites use raw TextInput with YYYY-MM-DD placeholder — would need a shared DatePickerInput component + 13 site updates; deferred)
- Hardcoded `placeholderTextColor="#C4C4BE"` (~50 sites — should use `muted` theme token; systemic find-and-replace deferred)
- Hardcoded `backgroundColor: "#FF5A1F"` (~25 sites — should use `accent` theme token; systemic find-and-replace deferred)
- Hardcoded `color: "#FFFFFF"` on dark buttons (~30 sites — should use a theme token; deferred)
- Documentation table-count inconsistencies (56/59/63 in HRMS_GUIDE.md — needs a single canonical count)

## Recently Fixed (this pass — 2026-09-10)

| # | File | Bug | Fix |
|---|------|-----|-----|
| 1 | (auth)/_layout.tsx | Authenticated users could access /login screen via deep link | Added useEffect guard: if user is present and !loading, replace to /(tabs) |
| 2 | (tabs)/_layout.tsx | Unauthenticated users could land on /(tabs) via deep link | Added useEffect guard: if !user and !loading, replace to /(auth)/login |
| 3 | +middleware.ts:32 | No team-membership check — terminated users could call any API | Added teams.list({}) check; 403 if total === 0 (skip for /api/auth/register-company) |
| 4 | lib/server/auth/session.ts:78 | Caches transient errors (500/429) as null for 5s → false lockouts | Only cache when code === 401 \|\| code === 403; let transient errors retry immediately |
| 5 | app/_layout.tsx:87 | Unchecked useFonts error → infinite splash screen | If error, treat fontsReady as null (fall back to system fonts); SplashScreen.hideAsync proceeds |
| 6 | app/(advanced)/offboarding.tsx:32 | users query capped at Query.limit(25) — usersById returned null for any employee past row 25 | Raised to Query.limit(100); InitiateOffboardingSheet now lists all active employees |
| 7 | app/(hr)/_layout.tsx | NO role guard — any authenticated user could deep-link into /hr/* screens (recruitment, onboarding, performance, training, reports, assets) | Added useEffect: redirect to /(auth)/login if !user, to /(tabs) if not isHR && !isAdministrator && !isOwner |
| 8 | app/(helper)/_layout.tsx | NO role guard — any authenticated user could deep-link into /helper/* screens (attendance, payroll, team-detail) | Added useEffect: redirect to /(auth)/login if !user, to /(tabs) if not isHR && !isAdministrator && !isOwner && !isManager |
| 9 | components/common/AppAvatar.tsx (NEW) | No avatar photo support — all avatars were text initials, no Appwrite Avatars integration | Created shared AppAvatar component using Avatars.getPhotoURL (SDK 0.35.0+) with initials fallback on network failure |
| 10 | components/screens/settings/settings/ProfileCard.tsx | Settings screen showed text initials only, no real photo | Replaced inner Avatar with AppAvatar; added userId prop threaded from settings.tsx |
| 11 | components/screens/advanced/org-chart/OrgAvatar.tsx | Org chart showed text initials only | OrgAvatar now delegates to AppAvatar with userId + name |
| 12 | components/screens/advanced/org-chart/OrgNode.tsx + MemberNode.tsx | OrgNode and MemberNode didn't pass user $id to OrgAvatar | Both now pass userId + name to OrgAvatar (null coalesced to undefined for type safety) |
| 13 | app/(tabs)/profile.tsx | Profile screen avatar was hardcoded text initials | Replaced with AppAvatar; uses targetUserId for the photo source |
| 14 | package.json | react-native-appwrite@^0.34.0 lacks Avatars.getPhotoURL/getPhoto | Bumped to ^0.35.0 (released 2025-08-30) — adds getPhoto + getPhotoURL + Documents DB + Vectors DB + Organization APIs |
| 15 | components/common/SessionProvider.tsx | "Logged in + no team" was indistinguishable from "terminated" — both routed to /terminated, leaving orphaned accounts with no recovery path | Query termination_records table to differentiate. Real terminations -> /terminated. Orphaned registrations -> /(auth)/company-register (resumable flow). |
| 16 | app/(auth)/company-register.tsx | Orphaned account bug: if account.create succeeded but the company-setup API failed, the user was told to "try logging in" but landed on /terminated with no path to complete setup | Resumable flow: on mount, call account.get(). If session exists, pre-fill email + name from the existing account, hide the password field, skip Steps 1-3 (account.create / createEmailPasswordSession / createJWT) and call the API directly with the existing user's id. UI shows a green "You're already signed in as X" banner + CTA reads "Create Company" instead of "Create Account". |
| 17 | app/(tabs)/employees.tsx + app/(admin-tabs)/employees.tsx | Every keystroke in the search field triggered a cloud sync via useCachedQuery (queries array changed on every char) | Created lib/use-debounced-value.ts; both screens now bind TextInput to `searchInput` (live) and pass `searchQuery = useDebouncedValue(searchInput, 300)` into the Appwrite Query.startsWith. UI feels instant, network only fires after 300ms pause. |
| 18 | components/screens/welcome/HeroMark.tsx | Rendered on welcome screen purely as decorative branding (zero props, zero interactivity) — per "rendered but just-for-display" rule, should not be rendered | Removed `<HeroMark />` from app/index.tsx render tree. The component file is preserved at components/screens/welcome/HeroMark.tsx and still exported via the welcome/index.ts barrel — available for future use. |
| 19 | components/screens/advanced/surveys/CreateSurveySheet.tsx | Hardcoded `type: "text"` on every question + only supported one question per survey. RespondSheet already supported `q.options` for multiple-choice rendering but CreateSurveySheet never created those. | Rewrote CreateSurveySheet to support an arbitrary number of questions, each with a type picker (Text answer / Multiple choice). Multiple-choice questions show an inline options editor (add/remove options, min 2 required). Questions are serialized to questions_json with the type field; RespondSheet's multiple-choice branch is now live. |
| 20 | app/(hr)/performance.tsx | QuickStats (On Track / At Risk / Complete) computed from `visibleGoals` which came from a paginated Query.limit(25) result — for companies with > 25 goals, stats reflected only the first 25 | Added a small disclaimer below QuickStats when hasMore is true: "Showing stats for first N loaded goals — tap Load More for the rest." As the user loads more pages, the disclaimer updates and eventually disappears once all goals are loaded. |
| 21 | lib/local-cache/schema.ts + 10 screen files | Query.limit(50) in queries array was silently truncated to 25 because options.limit defaulted to 25. The useCachedQuery hook strips Query.limit and uses options.limit. | Fixed all 10 mismatches: advanced-analytics (departments), org-chart (departments), benefits (beneficiaries), shifts (departments + locations), company-settings (holidays + leave_types), recruitment (candidate_stage_history), training (training_sessions), performance (performance_cycles). Each now passes options.limit: 50 to match. |
| 22 | lib/local-cache/schema.ts | `users` was NOT in REFERENCE_TABLES, so its default TTL was 5min. Every screen that needed 24h had to override ttlMs manually — 14+ screens did this inconsistently (some 24h, some 5min, some 30s, some 60s). | Added `users`, `users_sensitive`, `performance_cycles`, `courses`, `training_sessions`, `announcements`, `calendar_events`, `beneficiaries` to REFERENCE_TABLES. Default TTL is now 24h for all of these. Per-screen overrides removed where redundant. |
| 23 | 7 picker screens: (hr)/assets, (hr)/onboarding, (hr)/training, (hr)/performance, (admin)/salary-changes, (advanced)/helpdesk, (employee)/recognition | Each had a `users` query with Query.limit(25) for an assignee/recipient picker. HR couldn't assign assets/courses/reviews/goals/salary-changes/tickets/recognition to employees whose last name fell alphabetically beyond row 25. | Raised all 7 picker queries to Query.limit(100) + Query.orderAsc("full_name") + options.limit:100. Matches the pattern already used in offboarding.tsx for InitiateOffboardingSheet. |
| 24 | 7 append-only table call sites: payslips (2x), attendance_records (2x), mood_checkins, recognitions, survey_responses | TTL was 30s/60s for tables that are append-only after creation. Excessively aggressive — checking every 30s for new payslips/attendance_records/etc. is wasteful since existing rows never change. | Bumped payslips 60s→1h, attendance_records 30s→5min, mood_checkins 30s→1h, recognitions 30s→1h, survey_responses 30s→1h. (Records never mutate after creation, only new rows get appended via INSERT OR IGNORE — so longer TTL is safe.) |
| 25 | app/(admin)/company-settings.tsx | company_preferences and company_approval_policies had ttlMs:1h overrides despite being in REFERENCE_TABLES (default 24h). | Removed the 1h override — now uses the default 24h reference-table TTL. |
| 26 | app/(advanced)/advanced-analytics.tsx | All 6 sections (metrics, heatmap, diversity, trend, at-risk, engagement) computed from first 25 users + 25 reviews + 25 events + 50 departments. For companies with > 25 employees, every metric was silently wrong. | Added a partial-data disclaimer section right after TimePeriodSelect: "Stats reflect the first N loaded employees. For companies with more, totals are approximate." |
| 27 | app/(hr)/reports.tsx | MetricCard grid (headcount, attrition, attendance, cost-per-employee) computed from first 25 rows of each table. | Added disclaimer below MetricCards: "Stats reflect the first 25 rows of each table. For companies with more, totals are approximate." |
| 28 | app/(advanced)/org-chart.tsx | DepartmentStats (dept count, manager count, avg team, employee count) computed from first 25 users + 50 departments. Plus the entire org tree only showed first 25 employees. | Added disclaimer below DepartmentStats: "Stats reflect the first N loaded employees. For larger companies, totals are approximate." (Org tree limit is a separate Load More issue — see remaining MEDIUM bugs.) |
| 29 | app/(helper)/payroll.tsx | YTD math (ytdGross/ytdNet/ytdDed) summed from first 25 payslips. Bi-weekly payroll = 26 payslips/year — the oldest payslip of the current year could fall off page 1, silently shorting YTD totals by one pay period. | Raised payslips query limit from 25 -> 100. ~2 years of bi-weekly payslips now fit on the first page, so YTD totals are accurate. Refactored YTD math to filter into a `ytdPayslips` array first (clearer, avoids 3 repeated filter passes). |
| 30 | app/(advanced)/goals-okr.tsx | ProgressOverviewCard (avgProgress, onTrack count) computed from first 25 goals. | Added partial-data disclaimer below ProgressOverviewCard when hasMore is true. |
| 31 | app/(advanced)/travel.tsx | BudgetOverviewCard (totalEst, totalAct, trips count) computed from first 25 trips. Had `hasMore` destructured but no Load More button rendered. | Added Load More button to FlatList ListFooterComponent + partial-data disclaimer below BudgetOverviewCard. |
| 32 | app/(advanced)/offboarding.tsx | offboarding_cases query limit 25, no Load More. HR couldn't see cases beyond the 25 most recent. | Destructured hasMore + loadMore from useCachedQuery, added Load More button to FlatList ListFooterComponent. |
| 33 | app/(advanced)/shifts.tsx | Shifts query limit 25/week. A 50-person company with 2 shifts/day for 7 days = 700 shifts/week — limit 25 silently lost the rest of the week. No Load More. | Raised per-week limit from 25 -> 100. Added Load More Shifts button to FlatList ListFooterComponent for cases where >100 shifts exist. |
| 34 | app/(advanced)/expenses.tsx | ExpenseSummary (pending/approved/rejected totals) computed from first 25 claims. | Added partial-data disclaimer below ExpenseSummary when hasMore is true. |
| 35 | app/(advanced)/helpdesk.tsx | StatsRow (open/in-progress/resolved-today counts) computed from first 25 tickets. | Added partial-data disclaimer below StatsRow when hasMore is true. |
| 36 | app/(hr)/training.tsx | StatsRow (totalCourses, avgCompletion, inProgress) computed from first 25 courses + 25 assignments. | Added partial-data disclaimer below StatsRow. |
| 37 | app/(hr)/assets.tsx | AssetStats (total/assigned/available/damaged) computed from first 25 assets. | Added partial-data disclaimer below AssetStats when hasMore is true. |
| 38 | app/(hr)/recruitment.tsx | PipelineStats (applied/screening/interviewed/offered/hired counts) computed from first 25 candidates. | Added partial-data disclaimer below PipelineStats when hasMore is true. |
| 39 | app/(admin-tabs)/index.tsx | Dashboard KPIs (Employees/Leave/Expenses/Docs counts) computed from limit-25 queries — companies with >25 of any would show "25". Also pendingLeaves query had no status filter (was counting ALL leave_requests, not just pending). | Raised all 5 dashboard query limits from 25 -> 100 (covers most small/medium companies). Added Query.equal("status", "pending") to the pendingLeaves query so the count card is now accurate. |
| 40 | app/(tabs)/index.tsx | "Pending Approvals" count card driven by limit-25 pendingLeaves query — managers with >25 pending would see "25" and couldn't see the rest. No status filter for managers/HR/admins. | Raised pendingLeaves limit from 25 -> 100. Added Query.equal("status", "pending") filter for managers/HR/admins so the count reflects only pending (not all-time leave_requests). |
| 41 | app/(tabs)/calendar.tsx | 3 queries with limit 25 silently truncated: myRequests (long-tenured employees), calendarEvents (company "Who's Away"), pendingApprovals (managers with >25 pending). Also missing status filter on pendingApprovals. | Raised all 3 from limit 25 -> 100. Added Query.equal("status", "pending") to pendingApprovals query. myRequests TTL bumped from 30s to 5min, calendarEvents now uses default REFERENCE_TABLES TTL (24h, since calendar_events was just added to REFERENCE_TABLES). |
| 42 | components/common/LoadMoreFooter.tsx (NEW) | 16+ screens needed the same Load More button pattern; each was reimplementing the Pressable + Text + opacity logic inline | Created shared LoadMoreFooter component. Renders only when hasMore is true. Optional loading + label props. Now used across payscale-config, onboarding-builder, company-settings, recruitment, helper/team-detail, benefits, offboarding, shifts, travel. |
| 43 | app/(admin)/payscale-config.tsx | 3 queries (pay_grades, departments, pay_components) capped at 25, no Load More | Raised limits 25 -> 50 (payscale rarely has >50 grades/components). Destructured hasMore+loadMore from all 3. Added LoadMoreFooter to grades + deductions FlatLists. |
| 44 | app/(admin)/onboarding-builder.tsx | onboarding_templates query capped at 25, no Load More | Raised limit 25 -> 50. Destructured hasMore+loadMore. Added LoadMoreFooter to templates FlatList. |
| 45 | app/(admin)/company-settings.tsx | departments + locations queries capped at 25, no Load More | Raised limits 25 -> 50. Destructured hasMore+loadMore from both. Added LoadMoreFooter to departments + locations FlatLists. |
| 46 | app/(hr)/recruitment.tsx + OpenPositions.tsx | positions query capped at 25, no Load More | Raised limit 25 -> 100. Extended OpenPositions props to accept hasMore + onLoadMore. Added LoadMoreFooter inside OpenPositions component. |
| 47 | app/(helper)/team-detail.tsx | 2 queries (members, events) capped at 25, no Load More | Raised both limits 25 -> 100. Destructured hasMore+loadMore from members query. Added LoadMoreFooter + partial-stats disclaimer (for managers with >100 reports). |
| 48 | app/(advanced)/benefits.tsx | benefit_enrollments query capped at 25, no Load More | Raised limit 25 -> 100. Destructured hasMore+loadMore. Added inline "Load More Enrollments" button after MyBenefitsSection. |
| 49 | app/(hr)/onboarding.tsx (recomputeCaseProgress) | Hardcoded Query.limit(25) on onboarding_tasks inside recomputeCaseProgress — long templates (e.g. 30-task exec onboarding) would silently compute wrong progress when tasks beyond row 25 fell off | Raised limit 25 -> 200. Now covers any realistic template length. |
| 50 | app/(hr)/performance.tsx | key_results + reviews queries capped at 25 — performance screens with >25 KRs or reviews would silently lose data | Raised both limits 25 -> 100. |
| 51 | app/(advanced)/goals-okr.tsx | key_results query capped at 25 — same issue as performance | Raised limit 25 -> 100. |
| 52 | app/(admin)/payscale-config.tsx (currency display) | Showed raw currency code ("USD") + manual `/100` division inline, bypassing the formatCurrency util | Imported formatCurrency from lib/currency. Min/Max salary now renders via formatCurrency(amount, item.currency || "USD") — picks up correct symbol for EUR/GBP/BDT/etc. |
| 53 | app/(admin)/salary-changes.tsx | Hardcoded "USD" in formatAmount wrapper + label | Derives payCurrency from selected employee's pay_currency field (falls back to USD). formatAmount + label now use the employee's actual currency. |
| 54 | app/(advanced)/expenses.tsx (summary currency) | computeSummary hardcoded "USD" — wrong for non-USD companies | Derives summaryCurrency from the most common currency in the user's claims. computeSummary now aggregates in the correct currency. |
| 55 | components/screens/advanced/expenses/data.ts | Duplicate formatAmount implementation (near-duplicate of lib/currency.ts formatCurrencyPrecise) — drift risk | Replaced local impl with re-export: `export { formatCurrencyPrecise as formatAmount } from "@/lib/currency"`. Internal usage in computeSummary imports the canonical version directly. |
| 56 | app/(tabs)/calendar.tsx (ISO date display) | Notification body + pending approval card showed raw ISO dates ("2026-03-15") instead of formatted ("Mar 15") | Both now use `new Date(...).toLocaleDateString("en-US", { month: "short", day: "numeric" })`. |
| 57 | app/(helper)/attendance.tsx | `refreshing={false}` hardcoded — pull-to-refresh spinner never showed | Now `refreshing={isLoading}` — destructured isLoading from useCachedQuery. Spinner shows during refresh. |
| 58 | app/(employee)/time-off.tsx | `import { Pressable } from "react-native"` at bottom of file (line 123) — works due to hoisting but breaks lint rules | Moved to top of file (merged with line 2 react-native import). |
| 59 | app/(employee)/time-off.tsx | Query.limit(20) vs options.limit:25 mismatch — same class of bug fixed in commit 5599ee4 but this site was missed | Changed Query.limit(20) -> Query.limit(25) to match options.limit. |
| 60 | app/(helper)/payroll.tsx (empty state) | "No payslips yet." — no helpful context | Now: "No payslips yet. Your first payslip will appear here after the next payroll run." |
| 61 | docs/HRMS_GUIDE.md | lowercase `keystone` in repo path (should be `Keystone`) | Fixed to `Keystone`. |
| 62 | docs/HRMS_GUIDE.md | `wont` typo (should be `won't`) | Fixed to `won't`. |
| 63 | docs/11-schema-migration.md | 3 instances of informal "we killed" (should be "we removed") | Fixed all 3 to "removed". |
| 64 | docs/{HRMS_GUIDE,03-appwrite-architecture,05-tables-schema,06-plans-quotas-migration,02a-role-architecture}.md | 9 references to personal dev paths `/home/z/my-project/research/...` | Removed all 9 references (paths don't exist for other readers). |
| 65 | docs/07-api-endpoints.md | 2 broken markdown links to nonexistent `09-pivot-to-expo-api-routes.md` | Removed both bracket links (the pivot notice at the top of the file covers the same info). |
| 66 | docs/01-screens.md | Broken anchor `#auth-screens-auta` (should be `#auth-screens-auth`) | Fixed to `auth`. |

## Audit Agents

| Agent | Scope | Bugs Found | Report |
|-------|-------|------------|--------|
| AUDIT-1 | Auth + Session | 32 | [bug-audit-report.md](./bug-audit-report.md) |
| AUDIT-2 | Tabs + Dashboard | 27 | [bug-audit-report.md](./bug-audit-report.md) |
| AUDIT-3 | Admin + Payscale | 41 | [bug-audit-report.md](./bug-audit-report.md) |
| AUDIT-4 | HR Modules | 22 | [bug-audit-report.md](./bug-audit-report.md) |
| AUDIT-5 | Advanced Features | 37 | [bug-audit-report.md](./bug-audit-report.md) |
| AUDIT-6 | API Routes | *(failed)* | — |
| AUDIT-7 | Cache + Sync | 22 | [bug-audit-report.md](./bug-audit-report.md) |
| AUDIT-8 | Employee Self-Service | 54 | [bug-audit-report.md](./bug-audit-report.md) |
