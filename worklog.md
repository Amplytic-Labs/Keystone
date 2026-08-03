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
