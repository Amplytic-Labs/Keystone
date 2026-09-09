# Keystone Bug Tracker

> **Last updated**: 2026-09-10
> **Source**: 8 parallel agent audit + manual verification
> **Full report**: [docs/bug-audit-report.md](./bug-audit-report.md)

## Summary

| Severity | Found | Fixed | Remaining |
|----------|-------|-------|-----------|
| CRITICAL | 25 | 11 | 14 |
| HIGH | 69 | 31 | 38 |
| MEDIUM | 81 | 0 | 81 |
| LOW | 60 | 0 | 60 |
| **Total** | **235** | **42** | **193** |

## Fixed Bugs (42)

### CRITICAL (11 fixed)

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

### HIGH (31 fixed)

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

## Remaining Bugs (193)

### CRITICAL (14 remaining)

| # | File | Bug | Status |
|---|------|-----|--------|
| 1 | travel.tsx:44 | NewTripSheet grants read only to creator + HR/admin/owner — managers can't read trips for approval | TODO |
| 2 | expenses.tsx:92 | RLS blocks managers from reading direct reports' claims | TODO |
| 3 | shifts.tsx:241 | Shifts RLS blocks non-HR+ from reading all shifts (schedule coordination) | TODO |
| 4 | RespondSheet.tsx:39 | Anonymous survey privacy violation — user_id stored + readable by HR | TODO |
| 5 | offboarding.tsx:32 | users query capped at 25 — usersById returns null beyond row 25 | TODO |
| 6 | (auth)/_layout.tsx | No auth guard — authenticated users can access login screen | TODO |
| 7 | (tabs)/_layout.tsx | No auth guard — unauthenticated users can land on /(tabs) via deep link | TODO |
| 8 | +middleware.ts:32 | No team-membership check — terminated users can call any API | TODO |
| 9 | company-register.tsx:69 | No rollback on partial failure — orphaned Appwrite account if API fails | TODO |
| 10 | login.tsx:80 | OAuth success URL `keystone://(tabs)` has parentheses (invalid URI) | TODO |
| 11 | session.ts:78 | Caches transient errors (500/429) as null for 5s → false lockouts | TODO |
| 12 | SessionProvider.tsx:175 | Defaults to ["employee"] when membership not found → unauthorized access | TODO |
| 13 | _layout.tsx:87 | Unchecked useFonts error → infinite splash screen | TODO |
| 14 | db.ts:109 | SQL injection on tableName (4 sites use `${tableName}` in SQL) | TODO |

### HIGH (38 remaining) — Top priorities

| # | File | Bug | Status |
|---|------|-----|--------|
| 1 | 33 files | `catch {}` silently swallows ALL errors — users never see why mutations fail | TODO |
| 2 | 14 screens | `Role.user(userId)` instead of `Role.member(membershipId)` — offboarding auto-revoke broken | TODO |
| 3 | attendance.tsx:17 | Timezone bug — `today` computed in UTC, compared against local dates | TODO |
| 4 | settings.tsx:99 | ProfileCard uses hardcoded mock data instead of session profile | TODO |
| 5 | settings.tsx:58 | All SettingsMenuItem instances get onPress={() => {}} — non-functional | TODO |
| 6 | team-detail.tsx:21 | calendar_events fetched with limit 10 — incomplete team away list | TODO |
| 7 | recruitment.tsx:110 | Candidate notes silently wiped when user taps empty TextInput and blurs | TODO |
| 8 | onboarding.tsx:117 | Skipped tasks permanently block case completion — progress capped at 80% | TODO |
| 9 | onboarding.tsx:190 | total_days hardcoded 30 — should come from template's duration_days | TODO |
| 10 | assets.tsx:38 | "All" vs "all" casing mismatch — category filter broken | TODO |
| 11 | assets.tsx:150 | Permission.read(Role.team(companyId)) leaks all assets to all employees | TODO |
| 12 | recruitment.tsx:278 | Invite deep link `keystone://(auth)/accept-invite` is malformed | TODO |
| 13 | performance.tsx:326 | Key results created in sequential loop (not Promise.all) | TODO |
| 14 | company-setup.tsx:196 | savePayscaleConfig writes both default_currency + currency | TODO |
| 15 | company-setup.tsx:220 | saveCompanyPreferences missing required updated_at column | TODO |
| 16 | company-settings.tsx:60 | saveCompany has catch {} that swallows ALL errors | TODO |
| 17 | payscale-config.tsx:51 | gradeCode varchar(5) overflow for long grade names | TODO |
| 18 | admin-tabs/employees.tsx:39 | Query.search without full-text index — may return no results | TODO |
| 19 | admin-tabs/employees.tsx:73 | teams.listMemberships for each terminate — N+1 pattern | TODO |
| 20 | db.ts:109 | upsertRows rolls back entire batch on single bad row | TODO |

### MEDIUM (81 remaining) — Key themes
- Missing pull-to-refresh on 5 screens
- Hardcoded `$` currency symbol
- Stats computed from partial page data
- Missing Load More on some screens
- TTL tuning
- Dead code (50+ unused component files)

### LOW (60 remaining) — Key themes
- Minor UX gaps
- Missing debounce on search
- UUID shown instead of name
- Documentation typos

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
