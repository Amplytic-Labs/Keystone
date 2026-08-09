# HRMS Expo App — Worklog

## Phase 1: Foundation & Screen 1-2

### Setup
- Created `rules.md` with all constraints
- Created `constants/emerald.js` with Emerald Organic design tokens (light + dark)
- Created `lib/color-utils.js` with `hexToRgba` helper
- Updated `tailwind.config.js` with all Emerald color tokens
- Updated `app/_layout.jsx` background colors to match design (#f8f9f9 / #191c1c)
- Installed `@rn-primitives/table`, `@rn-primitives/avatar`, `@rn-primitives/separator`, `@rn-primitives/progress`
- Copied `progress.jsx`, `avatar.jsx`, `separator.jsx`, `table.jsx` from Appwrite-Native repo

### Reusable Components (11 total)
- `TopAppBar` — Sticky header with menu, title, notifications, avatar
- `StatCard` — Quick stat widget (label + icon + value + subtitle)
- `QuickActionButton` — Icon + label action card
- `UpcomingEventCard` — Left-border accent card with event info
- `AnnouncementCard` — Primary-container announcement CTA
- `BottomNavBar` — Mobile bottom navigation
- `PayslipTable` — Simple payslip data table
- `ClockInOut` — Interactive clock in/out toggle
- `GlanceWidget` — Horizontal scroll stat widget
- `ProfileHeader` — Profile avatar + name + role + status
- `InfoCard` — Card with title + edit link + key-value rows

### Screens Implemented (12 total)
1. `app/employee/portal.jsx` — Employee Portal Dashboard (Leave Balance, Quick Actions, Payslips, Upcoming, Announcement)
2. `app/dashboard.jsx` — HRMS Dashboard (Clock In/Out, Apply Leave/Appraisal, At a Glance, Up Next)
3. `app/employee/profile.jsx` — Employee Profile 1 (ProfileHeader, Tabs, Contact Info, Assets)
4. `app/employee/profile2.jsx` — Employee Profile 2 (ProfileHeader, Quick Status, Personal Info, Employment, Documents)
5. `app/leave/index.jsx` — Leave Management (SVG Ring Charts, Balances, Applications)
6. `app/leave/apply.jsx` — Apply for Leave (Form with Leave Type, Dates, Half Day Toggle, Reason, Submit)
7. `app/appraisal/index.jsx` — Performance Appraisal (Goals, Ratings, Weighted Calculation, Comments)
8. `app/appraisal/history.jsx` — Appraisal History (Search, Featured Card, Past Cycles, Stats)
9. `app/org-chart.jsx` — Organizational Chart (Search, Segmented Control, Breadcrumbs, Hierarchy, Direct Reports)
10. `app/payroll/index.jsx` — Payroll Run (Period Selector, Summary, Draft Payroll Cards, Run Button)
11. `app/assets/index.jsx` — Asset Management (Stats, Search, Asset Cards, FAB)
12. `app/leave/submitted.jsx` — Request Submitted (Success State, Summary Card, Action Buttons)

## Phase 2: Navigation & Polish Fixes

### Expo UI & Native Tabs Research
- Researched `expo-router/unstable-native-tabs` (NativeTabs API) from official Expo docs
- Researched `expo-router/ui` (Custom Tabs) for fully styled tab layouts
- Researched `@expo/ui` universal components (Host, Column, Row, Button, BottomSheet, Picker, etc.)
- Installed `@expo/ui` ~57.0.8

### Font: Almarai replaces Geist
- Downloaded Almarai font family (4 weights: Light 300, Regular 400, Bold 700, ExtraBold 800)
- Updated `app/_layout.jsx` to load Almarai instead of Geist
- Updated `tailwind.config.js` fontFamily to map Almarai variants

### Route Structure Fix
- Removed incorrect `Stack.Screen` entries from `app/_layout.jsx` that caused route warnings
- Only `Stack.Screen name="(tabs)"` is needed — nested routes resolve automatically

### SafeAreaView
- `TopAppBar` now wrapped in `<SafeAreaView edges={['top']}>` for proper status bar handling
- Removed duplicate `paddingTop: insets.top` from all 11 screen ScrollViews

### Floating Tab Bar (Custom Tabs from expo-router/ui)
- Replaced NativeTabs with custom `<Tabs>` / `<TabList>` / `<TabTrigger>` / `<TabSlot>` from `expo-router/ui`
- Floating positioned at bottom with 98% screen width
- Rounded corners (borderRadius: 20)
- Shadow + subtle border for depth
- Active tab uses `primaryContainer` bg + `onPrimaryContainer` text
- Inactive tab uses transparent bg + `onSurfaceVariant` text
- Lucide icons: LayoutDashboard, CalendarDays, UserRoundPlus, UserCircle

### Badge Text Color Fixes (Proper contrast)
- `leave.jsx` status badges: Changed text+icon from `primary`/`tertiary` to `onPrimaryContainer`/`onTertiaryContainer`
- `leave/submitted.jsx` "PENDING" badge: Changed from `hexToRgba(tertiary, 0.12)` + `tertiary` to `tertiaryContainer` + `onTertiaryContainer`
- `leave/apply.jsx` "FY 2024-25" badge: Changed from `hexToRgba(primary, 0.12)` + `primary` to `primaryContainer` + `onPrimaryContainer`
- `payroll/index.jsx` status badges: Changed READY from `hexToRgba(primary, 0.12)` + `primary` to `primaryContainer` + `onPrimaryContainer`, default to `surfaceContainerHigh`

### Navigation
- Added `useRouter` to dashboard index.jsx
- Quick Actions now navigate: Request Leave → /leave/apply, Payslip → /payroll, Assets → /assets, Profile → /profile
- FAB navigates to /leave/apply
- "View All" payslips navigates to /payroll
- Added "Navigate" section with shortcut buttons to all 12 screens

## Phase 3: Precision HR Migration + HeroUI Native Integration

### Design System Migration (Emerald Organic → Precision HR)
- Created `constants/precision.js` with the Precision HR palette (Action Blue + Soft Grays +
  Status-Driven accents) sourced from `precision_hr/DESIGN.md`.
- Light tokens: primary `#004ac6`, primaryContainer `#2563eb`, background `#f7f9fb`,
  surfaceContainerLowest `#ffffff`, textPrimary `#0F172A`, statusSuccess `#10B981`,
  statusWarning `#F59E0B`, statusDanger `#EF4444`, statusInfo `#3B82F6`.
- Dark tokens: deep twilight navy backgrounds (`#0f1419`), bright azure accent `#5b8def`.
- `constants/emerald.js` now re-exports `PrecisionLight`/`PrecisionDark` as
  `EmeraldLight`/`EmeraldDark` for backward compatibility — existing screens keep
  working without rewriting imports.

### HeroUI Native Theme Wiring
- Rewrote `global.css` to map every shadcn/HSL CSS variable (--background, --primary,
  --accent, --surface, --overlay, --default, --muted, --border, --radius, …) for both
  `@variant light` and `@variant dark` using the Precision HR palette.
- Added Material-style surface-container tokens (--surface-container-lowest through
  --surface-container-highest) so HeroUI Card + Material surface classes resolve to
  the same palette as inline `colors.surfaceContainer*` references.
- Added HeroUI shadow tokens (--surface-shadow, --overlay-shadow, --field-shadow) so
  HeroUI primitives get the subtle Precision-HR-style elevation.
- Updated `app/_layout.jsx` background colors to `#0f1419` / `#f7f9fb`.

### Reusable ScreenHeader (replaces TopAppBar)
- Deleted the old `TopAppBar` component — every screen used it differently, with
  hand-passed `onMenuPress` callbacks and inconsistent `SafeAreaView` wrapping.
- New `components/blocks/ScreenHeader.jsx` is the ONE header used by every screen:
  - `variant="root"` → hamburger icon that opens the Sidebar (auto-wired via useSidebar),
    optional notification bell with red dot, optional title (defaults to "Loomis HRMS"),
    optional rightSlot. Also renders the Sidebar + SidebarOverlay internally so root
    screens don't have to wire those up themselves.
  - `variant="stack"` → back arrow that calls `router.back()` (auto-wired via useRouter),
    requires a `title`, optional notification bell, optional rightSlot.
  - Internally handles `useSafeAreaInsets({ edges: ['top'] })` so screens don't need
    to wrap themselves in SafeAreaView anymore.
- All 11 screens now start with either `<ScreenHeader variant="root" />` (5 root tab
  screens) or `<ScreenHeader variant="stack" title="..." />` (7 stack screens).

### HeroUI Card Adoption (no wrapper layer)
- Replaced every hand-rolled `<View className="border rounded-xl bg-surface-container-lowest
  border-outline-variant ...">` card container with HeroUI's `<Card>` primitive directly.
- The card surfaces now share the same border, radius, and elevation behaviour as
  HeroUI's own example app, instead of each screen re-implementing the look.
- Block components refactored to use HeroUI Card:
  - `StatCard.jsx`       → HeroUI Card with the label/icon header row + value/unit row
  - `GlanceWidget.jsx`   → HeroUI Card sized for horizontal scroll widgets
  - `ClockInOut.jsx`     → HeroUI Card with a colored primaryContainer / statusSuccess
                           background + soft 10px ambient shadow
  - `QuickActionButton.jsx` → HeroUI Card with icon + label centered
  - `UpcomingEventCard.jsx` → HeroUI Card with the left-border accent preserved
  - `AnnouncementCard.jsx`  → HeroUI Card on a primaryContainer background
  - `PayslipTable.jsx`     → HeroUI Card wrapping the table header + rows
  - `InfoCard.jsx`         → HeroUI Card with title + edit link + key-value rows
  - `ProfileHeader.jsx`    → Uses HeroUI `<Avatar>` + `<Avatar.Fallback>` for the
                              avatar instead of a hand-rolled View circle
- All screens refactored to use HeroUI Card / Avatar / Button / Switch / TextField
  directly:
  - `(tabs)/index.jsx`     — Dashboard: HeroUI Card for "Up Next" event + Apply Leave /
                             Appraisal quick-action tiles; HeroUI Avatar for greeting.
  - `(tabs)/leave.jsx`     — HeroUI Card for ring-chart balance cards, earned-leave
                             card, and per-application cards.
  - `(tabs)/profile.jsx`   — HeroUI Card for the "Assigned Assets" preview block.
  - `(tabs)/org-chart.jsx` — HeroUI Card + Avatar for reporting-to / current-user /
                             direct-reports cards.
  - `leave-apply.jsx`      — HeroUI Card for the balance grid + Leave Details form card;
                             HeroUI Switch + TextField + Button (primary) for submit.
  - `leave-submitted.jsx`  — HeroUI Card for summary; HeroUI Button (primary + outline)
                             for the action row.
  - `appraisal.jsx`        — HeroUI Card + Avatar for overall rating, per-goal,
                             weighted-calc, and comment cards.
  - `appraisal-history.jsx`— HeroUI Card for the featured most-recent card, past cycles,
                             and stats overview.
  - `assets.jsx`           — HeroUI Card for stats, search/filter shell, and per-asset cards.
  - `payroll.jsx`          — HeroUI Card + Avatar for the period selector, summary, and
                             draft-payroll cards; HeroUI Button for the Run Payroll CTA.
  - `employee-profile.jsx` — HeroUI Card + Avatar + Button throughout.

### Missing Screen: Recruit → Recruitment Pipeline (NEW)
- `app/(tabs)/recruit.jsx` was a placeholder. Replaced with the full recruitment
  pipeline screen from `stitch_minimalist_hrms_design/recruitment_pipeline/code.html`:
  - Sticky search input
  - Horizontal-scroll status tabs (Screening 12 / Applied 45 / Interviewed 8 / Offered 3)
  - Candidate cards with right-edge accent stripe (info/warning/success),
    HeroUI Avatar with Avatar.Fallback initials, name + role + source,
    status pill (R1 TECHNICAL / HR SCREEN / ON HOLD / OFFERED),
    APPLIED + EXP. info grid,
    HeroUI Button row (Email / Call / More)
  - Filtering by stage + search-by-name works against mock data
- ScreenHeader (root variant) provides the menu + sidebar automatically.

### Sidebar Fix
- Fixed broken `/dashboard` route reference → now `/ (tabs)/index`.
- Added missing `Recruit` entry pointing at `/(tabs)/recruit`.
- Fixed `/org-chart` → `/(tabs)/org-chart` (it's a hidden tab screen, not a stack screen).

### Build Verification
- Installed missing `@rn-primitives/portal` dep (was referenced by `app/_layout.jsx`
  but not declared in package.json).
- `npx expo export --platform android` succeeds → 2633 modules bundled, 6MB HBC.

### What Was NOT Done (kept modular, not consolidated)
- Did NOT introduce a `PremiumCard`/`PrimaryButton`/`StatusPill` wrapper layer on top
  of HeroUI — the user explicitly asked to keep things modular. Every screen uses
  `Card`, `Button`, `Avatar`, `Switch`, `TextField` directly from `heroui-native`,
  with the Precision HR tokens applied inline via `colors.*` from `@/constants/precision`.
- The only opinionated wrapper is `ScreenHeader` because every screen needs a header
  with the same 6 concerns (safe-area + left button + title + notification + optional
  right slot + optional sidebar wiring), and consolidating those into one component
  removes ~30 lines of duplicated setup per screen.

---
Task ID: 7
Agent: main
Task: Kill auth-screen dark-mode forcing for good. Make all auth labels/icons/colors theme-compatible (use theme tokens), and remove every mechanism by which any screen could force the global theme. ThemeToggle must be the only theme decider.

Work Log:
- Read current state of `lib/theme-context.js`, `app/(auth)/_layout.jsx`, `app/(auth)/login.jsx`, `app/(auth)/register.jsx`. Found the offender: `(auth)/_layout.jsx` was still calling `forceDarkScope()` on mount (a function defined in `theme-context.js` that did `Uniwind.setTheme('dark')` + `setThemeState('dark')` and restored on unmount). That was the "forcing dark mode" the user was angry about.
- Removed `forceDarkScope` entirely from `lib/theme-context.js`. Also stripped the doc block that justified it. Cleaned up the theme-discipline comment to state the new rule explicitly: NO screen/layout/component is allowed to override the runtime theme — not even "temporarily". Screens MUST use theme tokens so they follow the global theme instead of forcing it.
- Rewrote `app/(auth)/_layout.jsx` to be a pure layout: just `<StatusBar style="light" />` + `<Stack>` with `headerShown: false` and the existing contentStyle. No `useTheme`, no `useEffect`, no `forceDarkScope`, no theme manipulation of any kind. The auth screens now follow whatever theme the ThemeToggle set.
- Rewrote `app/(auth)/login.jsx` and `app/(auth)/register.jsx` to use theme tokens for every color:
  • Added `useThemeColor` to the heroui-native imports.
  • Added four token lookups at the top of each screen: `useThemeColor('foreground')`, `useThemeColor('accent')`, `useThemeColor('field-placeholder')`, `useThemeColor('separator')`.
  • Replaced hardcoded `text-white` (logo, remember me, SSO labels, input text) → `text-foreground`.
  • Replaced hardcoded `text-white/60` / `text-white/50` / `text-white/70` / `text-white/40` (labels, descriptions, footer, legal links, "Or continue with", dot separators) → `text-muted-foreground`.
  • Replaced input className `bg-black/40 border border-white/10 text-white` → `bg-surface-secondary border border-border text-foreground` so the input bg/border/text all follow the theme.
  • Replaced `bg-white/15` on the Separator → `bg-separator`.
  • Replaced `placeholderTextColor={PLACEHOLDER}` (`'rgba(255,255,255,0.4)'`) → `placeholderTextColor={placeholderColor}` (`useThemeColor('field-placeholder')`).
  • Replaced SSO icon `color="#ffffff"` → `color={foreground}` (passed as prop to SsoButton).
  • Replaced link color `style={{ color: ACCENT }}` (`'#10b981'`) → `style={{ color: accent }}` (`useThemeColor('accent')`) on Forgot password, Create one, Sign in, Terms of Service, Privacy Policy.
  • Replaced strength-meter inactive bar bg `'rgba(255,255,255,0.12)'` → `separatorColor` (themed).
  • Removed the local `PLACEHOLDER` and `ACCENT` constants entirely.
  • Logo text → `text-foreground` + shadow (was `text-white` + shadow).
  • Updated all the THEME DISCIPLINE doc blocks to state the new rule: no theme forcing, use tokens, screen follows the global theme.
- The ONLY hardcoded colors that remain (intentionally, per prior user decisions):
  • Headline (`text-gray-900`) + subtext (`text-gray-700`) — sit over the bright part of the paywall image, user explicitly approved.
  • Primary green button labels (`text-white`) — white on the GREEN brand gradient is the intentional brand treatment.
  • Strength-meter active-bar palette (red→green hex) — intentional semantic colors for password strength.
  • Brand gradient `['#10b981', '#047857']` — the brand green, not a theme token.
- Verified no other consumer references `forceDarkScope` / `setRuntimeTheme` / `restoreSavedTheme` (only intentional doc comments remain).
- Verified the only `Uniwind.setTheme` / `setTheme(` callers in the entire app are: `lib/theme-context.js` (module-scope default, AsyncStorage load effect, and the user-facing `setTheme` function) and `components/ThemeToggle.jsx` (the switch). ThemeToggle is now provably the ONLY thing that decides the theme.
- Syntax-checked all 4 modified files via `@babel/core` + `babel-preset-expo` → all 4 parse OK.

Stage Summary:
- Auth screens no longer force dark mode. The `forceDarkScope` mechanism is deleted from the codebase; `(auth)/_layout.jsx` is a pure layout that does not touch the theme.
- Every text/icon/accent color on login + register screens now uses theme tokens (`text-foreground`, `text-muted-foreground`, `text-accent` via `useThemeColor('accent')`, `bg-surface-secondary`, `border-border`, `bg-separator`, `useThemeColor('field-placeholder')`, `useThemeColor('separator')`). Light theme → light-themed auth screen. Dark theme → dark-themed auth screen. Flexible, not forced.
- ThemeToggle is provably the only theme decider. Verified by grep: no `setTheme`/`Uniwind.setTheme` calls exist outside `theme-context.js` + `ThemeToggle.jsx`.
- Headline + subtext + green button labels + strength-meter semantic palette remain hardcoded by user-approved design choice.
