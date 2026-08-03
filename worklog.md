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
