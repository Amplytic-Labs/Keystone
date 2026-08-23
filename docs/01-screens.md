# Phase 1 — Screen-by-Screen Feature Documentation

> **Scope**: Every `.tsx` in `app/` and every subcomponent in `components/screens/` was read end-to-end. This document is the authoritative feature inventory.
> **Count**: 47 screens + 9 route-group layouts documented.
> **Roles**: `admin` · `hr` · `employee` (from `components/common/RoleContext.tsx`). A `manager` role is mentioned locally in `/(tabs)/calendar.tsx` but is NOT part of the global `RoleContext`.

## Table of Contents

1. [App architecture & navigation map](#app-architecture--navigation-map)
2. [Route groups](#route-groups)
3. [Auth screens (`/(auth)/`)](#auth-screens-auta)
4. [Tab screens (`/(tabs)/`)](#tab-screens-tabs)
5. [Admin screens (`/(admin)/`)](#admin-screens-admin)
6. [Admin-tabs screens (`/(admin-tabs)/`)](#admin-tabs-screens-admin-tabs)
7. [Helper screens (`/(helper)/`)](#helper-screens-helper)
8. [HR screens (`/(hr)/`)](#hr-screens-hr)
9. [Employee screens (`/(employee)/`)](#employee-screens-employee)
10. [Advanced screens (`/(advanced)/`)](#advanced-screens-advanced)
11. [Settings screens (`/(settings)/`)](#settings-screens-settings)
12. [Standalone screens](#standalone-screens)
13. [Cross-screen findings](#cross-screen-findings)

---

## App architecture & navigation map

### Stack root (`app/_layout.tsx`)

The app boots into a `Stack` navigator with `headerShown: false` for every group. Global providers wrap the stack:

```
ThemeProvider → GestureHandlerRootView → SafeAreaProvider → RoleProvider → HeroUINativeProvider → ThemeAwareRoot → RootStack
```

- **ThemeProvider** (`lib/theme-context.tsx`): manages `light` / `dark` theme. Background is `#F4F2EC` in light, `#1a1b18` in dark.
- **RoleProvider** (`components/common/RoleContext.tsx`): holds the current simulated role (`admin | hr | employee`). Defaults to `employee`. Exposes `useRole()` with `isAdmin()`, `isHR()`, `isEmployee()`, `canAccessHRFeatures()` (admin OR hr), `canAccessAdminFeatures()` (admin only).
- **HeroUINativeProvider**: provides `useThemeColor()` hook used everywhere for theming.

Fonts loaded at root: `Inter-{Regular,Medium,SemiBold,Bold}`, `SpaceGrotesk-{Regular,Medium,SemiBold,Bold}`, `Almarai-{Light,Regular,Bold,ExtraBold}`.

The Stack registers these route groups in order:

```
index                       → Welcome screen (root)
demo                        → Demo menu + RolePicker (navigation hub)
(auth)                      → Pre-auth flow
(tabs)                      → Post-login main bottom-tab shell
(admin-tabs)                → Admin bottom-tab shell (admin variants of dashboard/employees/settings/payscale)
(helper)                    → Attendance / Payroll / Team-detail
(hr)                        → Recruitment / Onboarding / Training / Performance / Assets / Reports
(employee)                  → Documents / Wellness / Recognition / Time-off / Self-service
(settings)                  → Settings / Notifications
(advanced)                  → Org-chart / Expenses / Shifts / Goals-OKR / Helpdesk / Travel / Offboarding / Surveys / Benefits / Skills-marketplace / Advanced-analytics
(admin)                     → Standalone admin: Dashboard / Company-setup / Company-settings / Employee-mgmt / Payscale-config / Data-import / Onboarding-builder
```

### Demo menu (`app/demo.tsx`) — the navigation hub

The demo screen is the in-app catalog of every screen, grouped into 9 sections. A floating `RolePicker` (top-right) lets you switch the simulated role on the fly, which is critical because `useRole()` gates some screens' content. Every screen is reachable from this menu, making it the canonical entry point for QA.

| Demo section | Routes |
|--------------|--------|
| Auth | Login · Forgot Password · Company Register · Employee Register |
| Tabs | Dashboard (Index) · Announcements · Employees · Calendar · Profile |
| Admin Tabs | Admin Overview · Admin People · Admin Settings · Admin Reports |
| Helper | Team Detail · Attendance · Payroll |
| HR Only | Recruitment · Onboarding · Training · Performance · Assets · Reports |
| Employee Self-Service | Documents · Wellness · Recognition · Time Off · Self-Service |
| Settings | Notifications · Settings |
| Advanced HR | Org Chart · Expenses · Shifts · Goals & OKR · Helpdesk · Travel · Offboarding · Surveys · Benefits · Skills Marketplace · Advanced Analytics |
| Admin & Setup | Admin Dashboard · Company Setup · Company Settings · Employee Management · Payscale Config · Data Import · Onboarding Builder |

### Roles

| Role | Access |
|------|--------|
| `admin` | Everything — full system access (owner-level). |
| `hr` | HR-side screens (recruitment, onboarding, training, performance, assets, reports) + all employee screens. Cannot access admin-only setup screens (company-setup, payscale-config, data-import, onboarding-builder). |
| `employee` | Self-service screens only (documents, wellness, recognition, time-off, self-service) + tabs (dashboard, announcements, employees, calendar, profile) + settings/notifications. |

**Note**: The `RoleContext` only models 3 roles, but `/(tabs)/calendar.tsx` locally declares `USER_ROLE: UserRole = "manager" as UserRole` and treats managers as approval-capable. This inconsistency must be resolved in Phase 3.

---

## Route groups

| Group | Screens | Layout |
|-------|---------|--------|
| `(auth)` | 4 | Stack, `headerShown: false` |
| `(tabs)` | 5 + `_layout` (bottom tab bar) | Tabs with custom floating pill bar |
| `(admin)` | 7 | Stack, `headerShown: false` |
| `(admin-tabs)` | 4 + `_layout` (bottom tab bar) | Tabs with custom floating black bar |
| `(helper)` | 3 | Stack, `headerShown: false` |
| `(hr)` | 6 | Stack, `headerShown: false` |
| `(employee)` | 5 | Stack, `headerShown: false` |
| `(advanced)` | 11 | Stack, `headerShown: false` |
| `(settings)` | 2 | Stack, `headerShown: false` |

---

## Auth screens (`/(auth)/`)

### `/(auth)/_layout`

- **Module**: Auth
- **Purpose**: Stack navigator wrapper that hides headers for the four pre-auth screens.
- **Accessed by**: Unauthenticated users.
- **UI elements**: `Stack` navigator with `screenOptions={{ headerShown: false }}`. No bottom tab bar, no status-bar customization. Each child screen owns its own `StatusBar` + safe-area insets.
- **Notable code patterns**: Minimal layout; no theme hooks; no role context. Child screens manage their own `useSafeAreaInsets` and `StatusBar`.

### `/(auth)/login`

- **Module**: Auth
- **Purpose**: Primary sign-in screen — collect email + password, offer SSO alternatives, route into the app or to registration flows.
- **Accessed by**: Unauthenticated users; also reached from `/(auth)/forgot-password` and `/(auth)/company-register` back-actions, and from `app/demo.tsx`.
- **UI elements**:
  - `StatusBar` + two decorative orange-tinted background circles (top-right, bottom-left, `pointerEvents="none"`)
  - `KeystoneLogo` (size 48) at top
  - Heading "Welcome back" with "back" in accent color
  - Subheading "Sign in to continue to Keystone"
  - `EmailField` — `TextInput` with `mail` icon, placeholder "you@company.com", `keyboardType="email-address"`, `autoCapitalize="none"`, `inputMode="email"`, focus-driven accent border
  - `PasswordField` — `TextInput` with `lock` icon, `secureTextEntry` toggle, placeholder "••••••••", eye/eye-off toggle button
  - `RememberForgotRow` — `ControlField` + `Checkbox` + "Remember me" label (left) + `Pressable` "Forgot password?" link (right, accent color)
  - "Sign In" `Pressable` button (h-14, bg-foreground, `arrow-right` icon) → `router.replace("/(tabs)")`
  - Horizontal "or continue with" divider
  - Two SSO buttons: `GoogleButton` (Google SVG logo) → `router.replace("/(tabs)")`; `MicrosoftButton` (Microsoft SVG logo) → `router.replace("/(tabs)")`
  - `RegisterCompanyCta` card — muted text + full-width "Register Company" button (`briefcase` icon, bg-foreground) → `router.push("/(auth)/company-register")`
  - Footer link "Are you an employee? Join your team" → `router.push("/(auth)/employee-register")`
- **Data shown**: None (form state local).
- **Actions possible**: Type email/password · toggle password visibility · toggle "Remember me" · tap "Forgot password?" · tap "Sign In" · tap SSO button · tap "Register Company" · tap "Join your team".
- **Input fields**:
  - Email — text — `keyboardType="email-address"`, `inputMode="email"`, `autoCapitalize="none"`, `autoCorrect={false}`; no regex validation visible.
  - Password — secure text — `autoCapitalize="none"`, `autoCorrect={false}`; no length/complexity validation visible.
- **Modals/dialogs/bottom sheets**: None.
- **Empty/error states**: None (no inline validation messages; Sign In button always enabled).
- **Navigation entry points**: `app/index.tsx` (`SignInButton`, `CompanyAccountLink`); `app/demo.tsx` (Auth → Login); `/(auth)/forgot-password` ("Back to Login"); `/(auth)/company-register` ("Sign in" link).
- **Navigation exit points**: `/(tabs)`, `/(auth)/forgot-password`, `/(auth)/company-register`, `/(auth)/employee-register`.
- **Notable code patterns**: `useThemeColor(["accent","background","border","foreground","muted"])`. Local state: `email`, `password`, `showPassword`, `rememberMe`, `emailFocused`, `passwordFocused`. Shared auth utilities (`OtpBottomSheet`, `CreatingAccountToast`, `FrostedCard`, `AuthBackground`) are NOT used by this screen.

### `/(auth)/forgot-password`

- **Module**: Auth
- **Purpose**: Collect a work email and "send" a reset code, then show a confirmation state.
- **Accessed by**: Unauthenticated users (link from login screen).
- **UI elements**:
  - `StatusBar` + `BackButton` → `router.back()`
  - Centered icon container (72×72, rounded 24, `rgba(255,90,31,0.1)` bg) with `mail` icon (`#FF5A1F`)
  - Heading "Forgot Password?" + description
  - **Pre-send state**: Label "Work Email" + `TextInput` row (h-54, surface bg, rounded 16, focus-driven accent border, `mail` icon, placeholder "you@company.com", email-address keyboard) + "Send Reset Code" `Pressable` button (h-56, bg `#0E0F0C`, white text, `arrow-right` icon) — `onPress` calls `handleSend` which flips `sent` to `true` if `email.trim()` is truthy
  - **Post-send state**: Green check circle (64×64, bg `#22C55E`, white check icon) + "Check Your Email" heading + body "We've sent a password reset code to {email}" + "Back to Login" `Pressable` button (h-48, bg `#0E0F0C`, white text) → `router.back()`
- **Data shown**: Echoed email in the confirmation state.
- **Actions possible**: Type work email · tap "Send Reset Code" → flip to confirmation state · tap "Back to Login" → `router.back()` · tap `BackButton` → `router.back()`.
- **Input fields**:
  - Work Email — text — `keyboardType="email-address"`, `autoCapitalize="none"`, `autoCorrect={false}`, `inputMode="email"`; validation only checks `email.trim()` truthiness (no regex).
- **Modals/dialogs/bottom sheets**: None.
- **Empty/error states**: None (no inline error messaging for invalid email format).
- **Navigation entry points**: `/(auth)/login` ("Forgot password?" link); `app/demo.tsx` (Auth → Forgot Password).
- **Navigation exit points**: `/(auth)/login` via `BackButton` or "Back to Login".
- **Notable code patterns**: Two-state UI via `{!sent ? (...) : (...)}`. `handleSend` is a pure local state flip — no actual API call.

### `/(auth)/company-register`

- **Module**: Auth (Company onboarding step 1 of 2)
- **Purpose**: First step of company registration wizard — collect company name, industry, size, country before pushing to the admin company-setup wizard.
- **Accessed by**: Unauthenticated company admins (link from login screen's `RegisterCompanyCta`).
- **UI elements**:
  - `StatusBar` + `BackButton` → `router.back()`
  - "Step 1 of 2" label (uppercase, muted)
  - Heading "Set up your company" (SpaceGrotesk-Bold, 30pt)
  - Subtitle "Tell us about your organization"
  - **Company Name** field — `TextInput` row (h-52, surface bg, rounded 16) with `briefcase` icon, placeholder "Acme Inc.", accent border when non-empty
  - **Industry** field — `IndustryDropdown` (heroui-native `Select` with `Portal` + `Overlay` + popover `Content`) — 8 options: Technology, Healthcare, Finance, Education, Retail, Manufacturing, Consulting, Other
  - **Company Size** field — `CompanySizeSelector` (4 horizontal pill buttons): `1-10`, `11-50`, `51-200`, `200+`. Selected pill uses bg `#0E0F0C` white text.
  - **Country / Region** field — `TextInput` row with `globe` icon, placeholder "United States"
  - "Continue" `Pressable` button (h-14, bg-foreground, rounded 28) → `router.push("/(admin)/company-setup")`
  - Footer link "Already have an account? Sign in" → `router.push("/(auth)/login")`
- **Data shown**: None (form fields only).
- **Actions possible**: Type company name / country · pick an industry from the dropdown popover · pick a company-size pill · tap "Continue" → push `/(admin)/company-setup` · tap "Sign in" → push `/(auth)/login` · tap `BackButton` → `router.back()`.
- **Input fields**:
  - Company Name — text — no validation
  - Industry — single-select dropdown — 8 fixed options
  - Company Size — single-select pill group — 4 fixed options
  - Country / Region — text — no validation
- **Modals/dialogs/bottom sheets**: `IndustryDropdown` opens a heroui-native `Select.Portal` popover (bottom placement, 240px wide) listing the 8 industries.
- **Empty/error states**: None (Continue button is always enabled regardless of field completion).
- **Navigation entry points**: `/(auth)/login` (via `RegisterCompanyCta`); `app/demo.tsx`.
- **Navigation exit points**: `/(admin)/company-setup` (Continue button), `/(auth)/login` ("Sign in" link).
- **Notable code patterns**: Shared style constants `LABEL_CLASS` and `FIELD_WRAPPER_CLASS`. `CompanySizeSelector` is a flex-row of 4 `Pressable` pills with `pointerEvents="box-none"` on the outer. No backend call.

### `/(auth)/employee-register`

- **Module**: Auth (Employee self-registration)
- **Purpose**: Collect a work email, "send" a 6-digit OTP, verify it (or skip via SSO), and route the user into the app.
- **Accessed by**: Unauthenticated employees (link from login screen's "Join your team" CTA).
- **UI elements**:
  - `StatusBar` + `BackButton` → `router.back()`
  - Heading "Join your team" + subtitle "Enter your work email to get started"
  - **Work Email** field — `TextInput` row (h-52, surface bg) with `mail` icon, placeholder "you@company.com", email keyboard; becomes non-editable (`editable={!otpSent}`) and visually dimmed once OTP is sent
  - Helper text "We'll send a verification code to this email"
  - **Pre-send**: "Send Verification Code" `Pressable` button (h-14, bg-foreground, `arrow-right` icon) — `onPress` flips `otpSent` to true (if email non-empty) and sets countdown to 45
  - **Post-send**: `shield` icon + "Enter the 6-digit code sent to your email" label + `OtpInput` component (6 separate `TextInput` boxes, w-12 h-12, numeric keyboard, maxLength 1, accent border on active box, auto-advance to next box on input, backspace returns to previous box) + countdown text "Resend code in 0:45" while `countdown > 0`, otherwise "Resend code" `Pressable` (accent color) + "Verify & Continue" `Pressable` button (disabled until 6 digits filled, accent `#FF5A1F` bg when enabled) → `router.replace("/(tabs)")`
  - Horizontal divider "OR"
  - "Continue with SSO" `Pressable` button (h-52, surface bg, border, `shield` icon) → `router.replace("/(tabs)")`
  - Footer legal text "By continuing, you agree to our Terms of Service and Privacy Policy"
- **Data shown**: Entered email + echoed OTP digits.
- **Actions possible**: Type work email · tap "Send Verification Code" · type 6 OTP digits (auto-advance) · backspace to navigate to previous OTP box · tap "Resend code" (after countdown expires) · tap "Verify & Continue" (enabled once 6 digits filled) · tap "Continue with SSO" · tap `BackButton`.
- **Input fields**:
  - Work Email — text — `keyboardType="email-address"`, `autoCapitalize="none"`, `autoCorrect={false}`; validation only checks `email.trim()` truthiness (no regex).
  - OTP — 6-digit numeric — each box `keyboardType="numeric"`, `maxLength={1}`; regex `/^\d*$/` rejects non-digits; `isOtpComplete` checks `every(d => d !== "")`.
- **Modals/dialogs/bottom sheets**: None (the OTP UI is inline, not a bottom sheet — the separate `OtpBottomSheet.tsx` component is a leftover from `oldhrms-trash/(auth)/admin-register.jsx`).
- **Empty/error states**: None (no inline error messaging for wrong code; the Verify button just stays disabled until 6 digits are entered).
- **Navigation entry points**: `/(auth)/login` (via "Are you an employee? Join your team" link); `app/demo.tsx`.
- **Navigation exit points**: `/(tabs)` (via Verify & Continue or Continue with SSO).
- **Notable code patterns**: `useEffect` countdown timer using `setInterval` with cleanup; `formatTime(seconds)` helper produces `M:SS`. `OtpInput` component manages a `refs` array of `TextInput` instances for focus control. Email field becomes read-only (`editable={!otpSent}`) once code is sent.

---

## Tab screens (`/(tabs)/`)

### `/(tabs)/_layout`

- **Module**: Tabs (bottom-tab navigator shell)
- **Purpose**: Floating rounded-pill bottom tab bar with 5 tabs that switches between the main post-login screens.
- **Accessed by**: Any authenticated user (after login / SSO / OTP verification all `router.replace("/(tabs)")`).
- **UI elements**:
  - `Tabs` (from `expo-router/ui`) wrapping a `View` for `TabSlot` content + absolutely-positioned floating tab bar
  - Floating tab bar container (rounded 24, 16px above safe-area bottom inset, 16px horizontal margins, shadow + elevation, themed bg `#1A1B18` dark / `#F4F2EC` light, border `#383936` dark / `#E3E0D7` light)
  - 5 `TabButton` triggers: `index` → icon `home` label "Home" · `announcements` → icon `bell` label "Updates" · `employees` → icon `users` label "Team" · `calendar` → icon `calendar` label "Calendar" · `profile` → icon `user` label "Profile"
  - Each `TabButton` shows a 22px Feather icon + 10pt label; active tab color is `accent` (`#FF5A1F`), inactive is `foreground`; opacity 1 vs 0.65
  - Hidden `TabList` (display:none) for declarative routing
- **Data shown**: None.
- **Actions possible**: Tap any of the 5 tabs to switch the active screen.
- **Notable code patterns**: Uses `useTheme()` from `@/lib/theme-context` for `isDark` boolean (NOT `useRole()` — no role gating at the tab level). `useSafeAreaInsets().bottom` to lift the bar above the home indicator. `TabButton` reads `isFocused` from `TabTriggerSlotProps` to style the active state.

### `/(tabs)/` — Dashboard

- **Module**: Dashboard
- **Purpose**: Personal landing hub aggregating today's metrics, quick actions, wellbeing/training/recognition/helpdesk previews, shortcut list, and recent activity.
- **Accessed by**: All authenticated roles (admin / hr / employee) — no role gating visible in code.
- **UI elements** (in scroll order):
  - `StatusBar`
  - `DashboardHeader`: 44×44 rounded avatar (bg-foreground) showing initials "AR" (Pressable, not wired) · greeting "Good Morning, Alex" + subtitle "Software Engineer · Engineering Team" · 40×40 round bell button (surface-secondary bg) with red unread dot (Pressable, not wired)
  - `MetricsRow` ("Overview" / "Today snapshot"): 3 `MetricCard`s, each with a 72px `ProgressRing` + label + subtitle: "Team" 18 / "17 active" / progress 94 · "Attendance" "95" / progress 95 / `showPercentage` → "95%" · "Pending" 2 / "Pending Items" / progress 10. Each card is a `Pressable` with translateY hover effect (not wired).
  - `CheckInCard` (dark `#0E0F0C` bg, rounded 28): "TODAY" label + 32×32 round clock icon button (not wired) · large time display (42pt Almarai-Bold accent color) · status label "Check-in" / "Checked-in" · connector line + "Check-out" label · "WORK HOURS" label + counter "0h 0m" (live updates via `Date.now() - checkInTime`) · "Check In" / "Check Out" `Pressable` button — toggles `isCheckedIn` and `checkInTime`.
  - `QuickActionsGrid` ("Quick Actions") — 2×2 grid of 4 `QuickActionCard`s: "Apply Leave" / `calendar` icon / accent bg / "12 days left" → `/(tabs)/calendar` · "View Payslip" / `credit-card` icon / "March 2025" → `/(helper)/payroll` · "Request Asset" / `package` icon / "2 pending" → `/(hr)/assets` · "Training" / `book-open` icon / "1 course" → `/(hr)/training`.
  - `WellbeingCard` (dark bg, Pressable → `/(employee)/wellness`): heart icon + "Wellbeing" + "Your mental health score" + 48px `ProgressRing` "78" + 2 stat tiles "STREAK 12 days" / "MOOD Good" (green `#22C55E`) + "View wellbeing hub" link.
  - `TrainingPreviewCard` (Pressable → `/(hr)/training`): book-open icon + "Training" + "1 active" badge + "React Native Advanced" + "65%" + `ProgressBar` (280×6, accent color) + "2 modules left · Continue →" footer.
  - `RecognitionPreviewCard` (Pressable → `/(employee)/recognition`): award icon + "Recognition" + "1,250 pts" pill + 3 stat tiles "3 Badges" / "12 Given" / "#5 Rank".
  - `HelpdeskPreviewCard` (Pressable → `/(advanced)/helpdesk`): help-circle icon + "Help & Support" + "5 open tickets · 2 resolved this week" + "5" badge.
  - `ShortcutLinks` ("Shortcuts" with "View all" → `/demo`): 10 `Pressable` rows, each with 36×36 icon container + label + subtitle + chevron-right: Attendance → `/(helper)/attendance` · Leave Management → `/(tabs)/calendar` · My Performance → `/(hr)/performance` · Benefits → `/(advanced)/benefits` · Help and Support → `/(advanced)/helpdesk` · My Documents → `/(employee)/documents` · Team Directory → `/(tabs)/employees` · Expenses → `/(advanced)/expenses` · Goals & OKR → `/(advanced)/goals-okr` · Org Chart → `/(advanced)/org-chart`.
  - `RecentActivityCard` ("Recent Activity" with "View all" not wired): 4 `ActivityItem` rows — "Leave request approved" / "2 hours ago" / "LV" / accent · "Payslip generated for March" / "1 day ago" / "PY" / surface · "New training assigned: React Native" / "3 days ago" / "TR" / accent · "Profile updated successfully" / "1 week ago" / "PR" / muted.
- **Data shown**: User profile (name/role/company/greeting/avatarInitials), 3 metrics, 4 quick-action values, wellbeing score 78 + streak 12 + mood "Good", training progress 65% (React Native Advanced, 2 modules left), recognition stats (1,250 pts, 3 badges, 12 given, #5 rank), helpdesk count (5 open, 2 resolved), 10 shortcut routes, 4 recent activity entries. All inline mock arrays in `app/(tabs)/index.tsx`.
- **Actions possible**: Tap avatar/bell (not wired) · tap any MetricCard (not wired) · check in/out (toggles local state, live work-hours counter) · tap any of 4 QuickActions → deep navigate · tap WellbeingCard/TrainingPreviewCard/RecognitionPreviewCard/HelpdeskPreviewCard → navigate · tap "View all" in Shortcuts → `/demo` · tap any shortcut row → deep navigate · tap "View all" in Recent Activity (not wired).
- **Input fields**: None.
- **Modals/dialogs/bottom sheets**: None.
- **Empty/error states**: None (mock data always present).
- **Navigation entry points**: All auth success paths (`/(auth)/login` Sign In / Google / Microsoft; `/(auth)/employee-register` Verify & Continue / Continue with SSO); bottom-tab "Home"; `app/demo.tsx` ("Dashboard (Index)").
- **Navigation exit points**: `/(tabs)/calendar`, `/(helper)/payroll`, `/(hr)/assets`, `/(hr)/training`, `/(employee)/wellness`, `/(employee)/recognition`, `/(advanced)/helpdesk`, `/(helper)/attendance`, `/(hr)/performance`, `/(advanced)/benefits`, `/(employee)/documents`, `/(tabs)/employees`, `/(advanced)/expenses`, `/(advanced)/goals-okr`, `/(advanced)/org-chart`, `/demo`.
- **Notable code patterns**: Inline mock arrays (`USER`, `ACTIVITIES`, `METRICS`, `QUICK_ACTIONS`) defined in the screen file itself — no `data.ts` for dashboard. `router.push(route as any)` cast for typed Expo Router. `CheckInCard` is fully self-contained (manages `isCheckedIn` / `checkInTime` / `currentTime` via `useState` + `useEffect` 60s interval + `Date.now() - checkInTime.getTime()` diff). `MetricCard` uses shared `ProgressRing` from `@/components/common/charts`. No `useRole()` usage — the dashboard is identical for all roles.

### `/(tabs)/announcements`

- **Module**: Announcements / Company News
- **Purpose**: Browse company news — featured (pinned) announcement, category filter pills, and a flat list of announcement cards with like/comment/bookmark interactions.
- **Accessed by**: All authenticated roles.
- **UI elements** (FlatList with header + footer):
  - `StatusBar`
  - **Header**: "Announcements" title + "Stay updated with company news" subtitle + 2× 42×42 round buttons — sliders/filter `Pressable` → opens heroui-native `Popover` titled "Filter by date" with 4 options (Today / This Week / This Month / All Time, each highlighted with `#0E0F0C` bg + `check` icon when active); bell `Pressable` (not wired) with red unread dot.
  - **FeaturedAnnouncementCard** (Pressable, dark bg-foreground, accent top bar): "Pinned" pill (accent-tinted bg, `speaker` icon, uppercase) + date · title (white, 18pt Inter-Bold) · excerpt (white/65%, 13pt) · like count + heart icon · comment count + message-circle icon · chevron-right (accent).
  - **CategoryFilters** (horizontally scrollable pills via `Tabs.ScrollView`): "All" / "Company" (12) / "HR" (8) / "Benefits" (4). Selected pill uses bg-foreground + surface text.
  - **AnnouncementCard** rows (per item in `LIST_ANNOUNCEMENTS`): `TypeBadge` (top-left, colored pill matching `announcement.type`: `company` → muted gray, `hr` → accent tint, `celebration` → green tint, `benefits` → indigo tint) · title · author + date · bookmark `Pressable` button (orange when `announcement.bookmarked`, gray otherwise) · excerpt · bottom row: like `Pressable` (heart + count) / comment `Pressable` (message-circle + count) / read-time label with clock icon. Pinned announcements get an `border-accent/30` border.
  - **LoadMoreButton** (footer, Pressable): "Load more announcements" accent text + chevron-right.
- **Data shown**: 1 featured announcement + 2 list announcements. 4 categories with counts. All from `components/screens/tabs/announcements/data.ts`.
- **Actions possible**: Tap featured card (not wired) · tap any filter date option in the popover · tap a category pill to filter · tap bookmark (no-op) · tap like/comment (no-op) · tap "Load more" (no-op) · tap bell (no-op).
- **Input fields**: None.
- **Modals/dialogs/bottom sheets**: `Popover` filter-by-date dropdown (240px wide, bottom placement, 4 options).
- **Empty/error states**: None (mock data always present; `activeCategory` state changes but doesn't actually filter the FlatList — purely visual).
- **Navigation entry points**: Bottom-tab "Updates"; `app/demo.tsx`.
- **Navigation exit points**: None (all `onPress` handlers are no-ops).
- **Notable code patterns**: `useState("all")` for `activeCategory` — selection shown but doesn't filter the rendered list. `useState("all")` for `activeDateFilter` inside `Header`. heroui-native `Popover` with `Popover.Portal` / `Popover.Overlay` / `Popover.Content presentation="popover"`. heroui-native `Tabs` (variant="secondary", `Tabs.ScrollView` for horizontal scroll). `TypeBadge` uses a `Record<AnnouncementType, {bg, color}>` config map with fallback to `company`. Mock data structure: `FEATURED_ANNOUNCEMENT = ANNOUNCEMENTS[0]`, `LIST_ANNOUNCEMENTS = ANNOUNCEMENTS.slice(1)`.

### `/(tabs)/employees`

- **Module**: Employee Directory
- **Purpose**: Searchable, department-filterable flat list of all employees in the company.
- **Accessed by**: All authenticated roles.
- **UI elements** (FlatList with header):
  - `StatusBar`
  - **EmployeeHeader**: "Employees" title + `SearchBar` (h-12, rounded 30, surface-secondary bg, with `search` icon + `TextInput` placeholder "Search employees...", selectionColor `#FF5A1F`, `autoCapitalize="none"`, `autoCorrect={false}`).
  - **DepartmentFilterPills** (horizontally scrollable via `Tabs.ScrollView`): 6 pills — All / Engineering / Design / Marketing / Sales / HR. Selected pill uses bg-foreground + background text.
  - **EmployeeCard** rows: 44×44 rounded avatar (22px radius) with employee-specific bg color + initials · name · role · department + status dot (active → green `#22C55E`, on-leave → accent `#FF5A1F`, inactive → gray `#8A8A82`) · chevron-right.
- **Data shown**: 8 mock employees (Sarah Kim, Marcus Chen, Emily Rodriguez, James Wilson, Priya Patel, David Kim, Lisa Thompson, Michael Brown). 6 departments. All from `data.ts`. `getStatusColor` helper maps status → color.
- **Actions possible**: Type a search query (filters by name / role / department, case-insensitive) · tap a department pill to filter · tap an employee card → `handleEmployeePress` (no-op stub).
- **Input fields**: Search — text — no validation.
- **Modals/dialogs/bottom sheets**: None.
- **Empty/error states**: None visible in code — if filters produce no matches the FlatList simply renders nothing below the header (no `ListEmptyComponent` defined).
- **Navigation entry points**: Bottom-tab "Team"; `app/demo.tsx`; Dashboard's ShortcutLinks "Team Directory" row.
- **Navigation exit points**: None (`handleEmployeePress` is a no-op stub).
- **Notable code patterns**: `useMemo` filters `EMPLOYEES` client-side by `activeDepartment` (string match) AND `searchQuery.trim().toLowerCase()` (matches name OR role OR department, case-insensitive). heroui-native `Tabs` (variant="secondary") with `Tabs.ScrollView` for horizontal pill scrolling. `EmployeeList` component exists in the module but is NOT used by the screen. No role gating — admin/hr/employee all see the same directory.

### `/(tabs)/calendar`

- **Module**: Leave Management
- **Purpose**: Three-sub-tab screen for managing personal leave (apply + my requests), browsing the company leave calendar, and reviewing team leave + pending approvals.
- **Accessed by**: All authenticated roles; **manager / admin / hr roles additionally see Approve / Reject buttons** (controlled by `canApproveReject` constant).
- **UI elements**:
  - `StatusBar`
  - **HeaderBar**: "Leave" title + "Apply" `Pressable` pill button (`plus` icon + "Apply" text, bg-foreground) — not wired.
  - **TabSwitcher**: 3 segmented pills in a surface-secondary bg container: "My Leave" (`myleave`) · "Calendar" (`calendar`) · "Team" (`team`). Active pill uses bg `#FFFFFF` with shadow; inactive is transparent with muted text.

  #### Sub-tab: `myleave` (My Leave)
  - **LeaveBalanceRow**: 4 horizontally-distributed `LeaveBalanceCard`s, each a 72px `ProgressRing` showing `used / total` as a percentage, with center label = remaining days and a label below: Casual — 3.5 used / 12 total — `#FF5A1F` · Sick — 0 used / 10 total — `#6366F1` · Earned — 5 used / 20 total — `#0E0F0C` · Maternity — 0 used / 90 total — `#8B5CF6`.
  - **QuickApplyForm** (surface bg card, rounded 24): "Quick Apply" title · Leave-type `Pressable` dropdown (`chevron-down` icon) — opens an absolute-positioned dropdown listing 6 options: Casual Leave / Sick Leave / Earned Leave / Maternity Leave / Paternity Leave / Unpaid Leave · Date-range `Pressable` row (`calendar` icon + "Start → End date" placeholder, not interactive) · Half-day row (`clock` icon + "Half Day" label + `0.5d` accent pill when toggled) + heroui-native `Switch` toggle · Reason `TextInput` (multiline, 3 lines, minHeight 56, placeholder "Enter reason for leave...") · "Submit Request" `Pressable` button (accent `#FF5A1F` bg + `send` icon) — not wired.
  - **MyRequestsList**: "My Requests" header (+ "Manager View" accent pill when `canApproveReject` is true) + list of 3 mock requests, each a row with: Type · dates + duration · Status pill (uppercase): `approved` (green tint `#16A34A`) / `pending` (accent tint) / `rejected` (red tint `#DC2626`) · If `canApproveReject` AND status is `pending`: Approve `Pressable` (green-tinted 32×32 with check icon) + Reject `Pressable` (red-tinted 32×32 with x icon).

  #### Sub-tab: `calendar` (Calendar)
  - **CalendarGrid**: surface bg card containing the shared `Calendar` component (`@/components/ui/calendar`) configured with `year={2026}` and 4 colored `CalendarItem`s: 2026-03-20 → 2026-03-22 in `#FF5A1F` (range) · 2026-03-10 in `#6366F1` (single) · 2026-04-02 → 2026-04-08 in `#8B5CF6` (range) · 2026-03-25 in `#22C55E` (single).
  - Below the calendar: if a date is tapped, "Selected: YYYY-MM-DD" text appears.
  - **UpcomingHolidays**: "Upcoming Holidays" header + dark `#0E0F0C` card with 3 mock holidays: "St. Patrick's Day" / "Mon, Mar 17" · "Good Friday" / "Fri, Apr 18" · "Memorial Day" / "Mon, May 26".

  #### Sub-tab: `team` (Team)
  - **TeamAwayList**: "Team Away" header + "View all" accent link (not wired) + list of 4 mock members, each row with 38×38 avatar (12px radius, color-tinted bg) with initials · name + dates row (`calendar` icon + "Mar 15-20") · type pill (Vacation / Sick / Personal / Remote) · If `canApproveReject`: Approve `Pressable` (28×28 green-tinted) + Reject `Pressable` (28×28 red-tinted).
  - **TeamLeaveSummary**: "Team Leave Summary" header + surface bg card with 2×2 grid of stat tiles: "On Leave Today" — "2" — `#FF5A1F` · "This Week" — "4" — `#0E0F0C` · "Pending Approvals" — "3" — `#F59E0B` · "Approved This Month" — "12" — `#22C55E`.
  - **PendingApprovals** (rendered only when `canApproveReject`): "Pending Approvals" header + orange count badge (3 mock pending) + list of 3 mock approval rows, each with avatar + name + type·dates·duration + Approve (36×36 green) + Reject (36×36 red) `Pressable`: John Smith / Sick Leave / Mar 19-20 / 2d / `#6366F1` · Lisa Wang / Personal / Mar 21 / 1d / `#8B5CF6` · David Brown / Vacation / Mar 23-27 / 5d / `#22C55E`.
- **Data shown**: 4 leave balances, 3 my-requests, 6 leave types, 4 calendar event ranges, 3 holidays, 4 team-away members, 4 team stats, 3 pending approvals. All from `data.ts`. Types: `LeaveBalance`, `LeaveStatus`, `LeaveRequest`, `TeamMember`, `Holiday`, `PendingApproval`, `TeamStat`, `CalendarDay`, `LeaveTab`.
- **Actions possible**: Tap "Apply" header button (no-op) · switch between the 3 sub-tabs · **My Leave**: open leave-type dropdown, pick a type, toggle half-day switch, type a reason, tap "Submit Request" (no-op), tap Approve/Reject on pending requests (no-op) · **Calendar**: tap any date in the calendar (shows "Selected: YYYY-MM-DD" below) · **Team**: tap "View all" link (no-op), tap Approve/Reject on team-away members and pending approvals (no-op).
- **Input fields**:
  - Leave type — single-select dropdown — 6 fixed options
  - Date range — `Pressable` row — not actually interactive (no date picker shown)
  - Half day — `Switch` — boolean toggle
  - Reason — multiline `TextInput` — no validation
- **Modals/dialogs/bottom sheets**: Leave-type dropdown is an absolute-positioned dropdown (not a heroui Popover or BottomSheet) within the `QuickApplyForm`.
- **Empty/error states**: None (mock data always present).
- **Navigation entry points**: Bottom-tab "Calendar"; Dashboard Quick Action "Apply Leave"; Dashboard ShortcutLink "Leave Management"; `app/demo.tsx`.
- **Navigation exit points**: None (no `router.push` / `Link` calls).
- **Notable code patterns**:
  - **Hardcoded role**: `const USER_ROLE: UserRole = "manager" as UserRole` and `const canApproveReject = USER_ROLE === "admin" || USER_ROLE === "hr" || USER_ROLE === "manager"` — this is the only role-gating in the entire auth+tabs surface area. It is NOT wired to the `RoleContext` from `@/components/common/RoleContext`. The 4 declared roles (`employee | manager | admin | hr`) differ slightly from `RoleContext`'s 3 roles (`admin | hr | employee`) — `manager` is added locally.
  - All subcomponents take a `canApproveReject` boolean prop and conditionally render Approve/Reject buttons; the actual `onApprove` / `onReject` callbacks are not wired in the parent screen.

### `/(tabs)/profile`

- **Module**: Profile
- **Purpose**: View the current employee's profile — avatar, name, status, key stats, personal info, work info, and edit/deactivate quick actions.
- **Accessed by**: All authenticated roles.
- **UI elements** (in scroll order):
  - `StatusBar`
  - **AvatarWithEdit** (centered): 96×96 round avatar (4px accent border) showing a remote Unsplash image + 32×32 round edit `Pressable` button (bg-foreground) at bottom-right with `edit-3` icon — not wired.
  - Name "Sarah Kim" + email "sarah.kim@keystone.app" + "Active" status pill (accent-tinted bg `rgba(255,90,31,0.2)`, uppercase 10pt text).
  - **StatsRow** (3 columns separated by vertical hairlines): "Department" — "Engineering" · "Designation" — "Lead Engineer" · "Reports To" — "Alex R."
  - "Personal Info" section header.
  - **PersonalInfoCard** (surface bg, rounded 32) — 5 `InfoRow`s: Employee ID — "EMP-0042" — `user` icon — `showCopy` → 16px `copy` icon `Pressable` (not wired) · Phone — "+1 (555) 123-4567" — `phone` icon · Email — "sarah.kim@keystone.app" — `mail` icon · Location — "San Francisco, CA" — `map-pin` icon · Join Date — "Jan 15, 2023" — `calendar` icon — `isLast`.
  - "Work Info" section header.
  - **WorkInfoCard** (surface bg, rounded 32) — 4 `InfoRow`s: Employment Type — "Full-time" — `briefcase` icon · Work Mode — "Hybrid" — `home` icon · Salary Grade — "L4" — `dollar-sign` icon · Team Size — "12 reports" — `users` icon — `isLast`.
  - **QuickActions**: 2-button row: "Edit Employee" `Pressable` (flex-1, h-12, rounded 30, bg-foreground, `edit-3` icon) — not wired · "Deactivate" `Pressable` (flex-1, h-12, rounded 30, bg-surface, accent text + `user-x` icon) — not wired.
- **Data shown**: All values inline mocks inside subcomponents — no `data.ts` for the profile module. Hardcoded name "Sarah Kim", email "sarah.kim@keystone.app", status "Active", 3 stats, 5 personal info rows, 4 work info rows. Avatar is a fixed Unsplash URL.
- **Actions possible**: Tap edit pencil on avatar (no-op) · tap copy icon on Employee ID row (no-op) · tap "Edit Employee" button (no-op) · tap "Deactivate" button (no-op).
- **Input fields**: None.
- **Modals/dialogs/bottom sheets**: None.
- **Empty/error states**: None.
- **Navigation entry points**: Bottom-tab "Profile"; `app/demo.tsx`.
- **Navigation exit points**: None (no `router.push` / `Link` calls; all `onPress` handlers are no-ops).
- **Notable code patterns**: `ProfileBackButton` is exported from the module but NOT used by the screen (the screen has no back button — it's a tab root). `InfoRow` is a generic reusable row — `showCopy` toggles a copy icon `Pressable`; `isLast` removes the bottom separator. `StatsRow` uses React.Fragment keys + inserts a 1px-wide vertical divider between columns. No role gating; no `useRole()` / `RoleContext` usage. `AvatarWithEdit` uses a hardcoded Unsplash URL with `crop=face` query param.

---

## Admin screens (`/(admin)/`)

### `/(admin)/_layout`

- **Module**: Admin group layout
- **Purpose**: Bare `Stack` with `headerShown: false` — each child screen renders its own `BackButton` + custom title.
- **Accessed by**: admin (root-level group for admin-only screens reached from `demo.tsx` or other role-gated entries).
- **UI elements**: `Stack` navigator with `screenOptions={{ headerShown: false }}`.
- **Notable code patterns**: Pure Stack layout — no `RoleContext` consumption at the layout level; children own their headers.

### `/(admin)/dashboard`

- **Module**: HR Admin Dashboard (Overview)
- **Purpose**: Home screen for admins that summarises org metrics, approval queues, schedule, announcements and quick actions.
- **Accessed by**: admin.
- **UI elements**:
  - `Header` — greeting (Good morning/afternoon/evening), greeting name "Jennifer", workplace pill "Keystone HQ", formatted weekday date, BackButton → `router.back()`, notification bell with badge count `3`.
  - `StatsGrid` — 2×2 grid of `StatCard`s: Total Employees (47, +3 this month) · Attendance Today (43/47, 91% · 2 leave, 2 absent) · Open Positions (6, 3 interviews this week) · Pending Approvals (12, 5 urgent — highlighted with orange background + alert-triangle icon).
  - `SectionHeader` — "Requires Your Attention" + badge "11 items".
  - `LeaveRequestsCard` — 3 mock leave requests (Sarah Kim/Sick Leave/2d, Marcus Chen/Vacation/5d, David Park/Personal/1d) with per-row Approve (green check-circle) and Reject (red x-circle) buttons + "View All Requests" link.
  - `NewHireOnboardingCard` — new hires starting this week (Alex Thompson Monday, Priya Patel Wednesday) + `ProgressBar` 60% + "Complete Setup" black pill button.
  - `SalaryChangesCard` — 2 mock salary change approvals (James Wilson +$10K Promotion to Sr. Developer, Lisa Wang +$3K Annual adjustment) + "Review All Changes" button.
  - `ExpiringDocumentsCard` — orange-bordered warning card listing 2 items ("3 work permits expiring in 30 days", "1 certification expired") + "Review Documents" link.
  - `ScheduleTimeline` — "Today's Schedule" with 3 timeline items (10:00 AM Interview, 2:00 PM Orientation, 4:30 PM Exit Interview) + "View Calendar" link.
  - `AnnouncementsSection` — `TextInput` ("Post an announcement…") + Send button + list of 3 existing announcements.
  - `QuickActionsGrid` — 3-column grid of 6 actions: Add Employee, Run Payroll, Generate Reports, Send Invites, Import Data, Settings.
- **Data shown**: STATS (4 stat cards), LEAVE_REQUESTS (3), NEW_HIRES (2), SALARY_CHANGES (2), EXPIRING_DOCUMENTS (2), SCHEDULE_ITEMS (3), INITIAL_ANNOUNCEMENTS (3), QUICK_ACTIONS (6), greeting name "Jennifer", workplace "Keystone HQ".
- **Actions possible**: Post a new announcement (handled inline via `useState`), tap any quick action, approve/reject a leave request, view all requests, complete setup, review salary changes, review documents, view calendar, open notifications (all callbacks are empty stubs).
- **Input fields**: Announcement draft — single-line `TextInput` — post disabled when empty.
- **Modals/dialogs/bottom sheets**: None.
- **Empty/error states**: None visible in code — all lists pre-populated from `data.ts`.
- **Navigation entry points**: `demo.tsx`, `data-import.tsx` "Go to Dashboard" button (`router.push("/(admin)/dashboard")`), `company-setup.tsx` Step6 "Go to Dashboard" stub.
- **Navigation exit points**: BackButton → `router.back()`; quick-action handlers currently no-op.
- **Notable code patterns**: `useThemeColor` from heroui-native for background only; greeting computed via `getGreeting()` based on system hour; date formatted with `Intl.DateTimeFormatOptions`; announcements managed in local `useState` (posts prepend new item, slice keeps first 3); all callback handlers are empty arrow functions — purely a UI demo; `useSafeAreaInsets` for top/bottom padding.

### `/(admin)/company-setup`

- **Module**: Company Setup Wizard
- **Purpose**: First-run 6-step wizard that walks the company owner through configuring their organisation before landing on the dashboard.
- **Accessed by**: admin (first-time setup flow).
- **UI elements** (shared chrome, shown on Steps 1–5):
  - `ProgressStepper` — horizontal 6-circle progress indicator; completed steps show orange check, active step is black-filled, future steps are white-bordered. Connector line is orange for completed, gray otherwise. Hidden on Step 6.
  - Step title header: "Step {n} of 6" eyebrow + bold step title + subtitle (uses `STEP_INFO` map).
  - `BackButton` (top-left, shown when `currentStep > 1`, calls `goBack()`).
  - `WizardNav` (bottom): black rounded "Continue" pill button (or "Complete Setup" on Step 5) with `arrow-right` icon, plus "Skip for now" text button (shown for Steps 3-5 via `canSkip`).

#### Step 1 — Company Basics (`Step1CompanyBasics`)

- `FormField` "Company Name" — text input with briefcase icon, trailing check when filled.
- `DropdownField` "Industry" — Select popover with options Technology / Healthcare / Finance / Education / Retail / Manufacturing / Consulting / Other.
- "Company Size" segmented 2×2 grid — pressable pills for "1-10", "11-50", "51-200", "200+" employees.
- `FormField` "Country / Region" — text input with globe icon.
- "Company Logo (Optional)" — dashed-bordered dropzone; tapping sets `logoUploaded=true` and shows orange avatar with company initial.

#### Step 2 — Admin Account (`Step2AdminSetup`)

- `FormField` "Full Name" (user icon, check when filled).
- `FormField` "Work Email" (mail icon, email-address keyboard, check when contains "@").
- `FormField` "Phone Number (Optional)" (phone icon, phone-pad keyboard).
- `FormField` "Create Password" (lock icon, `secureTextEntry` toggle via eye/eye-off) — password strength meter rendered below: 4 colored bars + label ("Weak" / "Fair" / "Good" / "Strong") computed by `getPasswordStrength()` (length, uppercase, digit, symbol).
- `FormField` "Confirm Password" — eye toggle + check-circle (matched green) / alert-circle (mismatched red) trailing.
- "Your Role" — 2-card selector: Owner (Full access) | HR Manager (HR and People ops).

#### Step 3 — Departments (`Step3Departments`)

- "Add Department" input + orange "+" button.
- "Quick Add Common Departments" — preset pill chips (Engineering, HR, Finance, Marketing, Sales, Operations, Support — filtered to exclude already-added). "All common departments added!" success indicator when none remain.
- "Your Departments (N)" — scrollable list (maxHeight 240) of department cards; each card shows avatar with first letter, name, department-head `TextInput` ("Department head (optional)") and a trash-2 delete button.
- "Organization Preview" card — visual tree: black "Company" node → connector → row of department pills (first 6, "+N more" if exceeded).

#### Step 4 — Pay Schedule (`Step4PaySchedule`)

- "Pay Frequency" 2×2 grid of selectable cards: Weekly / Bi-weekly / Semi-monthly / Monthly, each with description (e.g. "Every Friday").
- `DropdownField` "Currency" — Select with custom rendered options showing symbol, code and name (USD, EUR, GBP, CAD, AUD).
- `Select` "First Pay Date" — popover with `Select.ListLabel` "Suggested pay dates" and a ScrollView of 8 mocked dates (Fri, Apr 18 … Mon, Jun 2).
- "Set up pay grades later" checkbox-style card with description ("You can configure detailed salary bands…").
- "Pay Schedule Summary" — black summary card showing Frequency / Currency / First Pay Date; only renders when all three fields are filled.

#### Step 5 — Employees (`Step5ImportMigrate`)

- "How would you like to add employees?" — 2 selectable cards: "Import from CSV" (file-text icon, "Upload existing employee data") and "Start Fresh" (zap icon, "Add employees manually later").
- When CSV selected:
  - If no file: dashed upload dropzone ("Drop your CSV file here / or click to browse files").
  - If file present: green-bordered file card showing "employees_import.csv", "{n} employees found", and an X remove button.
  - "Download CSV Template" outline button.
  - "Import Preview" collapsible table (5 columns: First, Last, Email, Dept, Role) showing mock imported employees with show/hide toggle.
- When Fresh selected: orange-tinted info card with users icon ("Start with a clean slate", explanation text).

#### Step 6 — Complete (`Step6Complete`)

- Large orange award icon in a peach circle.
- "You are all set!" heading + dynamic subtitle ("{CompanyName} is ready to go. {n} employees imported.").
- "What is next?" card with 5-item interactive checklist (Complete your company profile ✓, Set up payroll configuration ✓, Add your first employees, Configure benefits and policies, Invite team members) — items toggle strikethrough on tap.
- "Go to Dashboard" black pill button (calls `onGoToDashboard` stub).
- "Invite Team Members" outline button (calls `onInviteTeam` stub).
- Stats row of 3 cards: Company Profile (Done/green), Payroll Setup (Done/green), Employees ({n}/orange).

- **Data shown**: `STEP_INFO` (6 step titles/subtitles), `INDUSTRIES` (8), `COMPANY_SIZES` (4), `PRESET_DEPARTMENTS` (7), `PAY_FREQUENCIES` (4), `CURRENCIES` (5), `SUGGESTED_PAY_DATES` (8), `MOCK_IMPORTED_EMPLOYEES` (5), `WELCOME_CHECKLIST` (5).
- **Actions possible**: Move forward/back through steps (BackButton + Continue + Skip), fill the wizard form, toggle password visibility, add/remove departments, upload/remove CSV mock, toggle pay-grade-later checkbox, toggle completion checklist items.
- **Input fields**: companyName · industry · companySize · country · logoUploaded · adminName · adminEmail · adminPhone · password (with strength scoring) · confirmPassword (must match) · role (owner | hr_manager) · departments (array of {id,name,head}) · payFrequency · currency · firstPayDate · setupPayscaleLater · importMethod (csv | fresh | null) · hasFile · importedData.
- **Modals/dialogs/bottom sheets**: Step 4 uses `Select.Portal` popovers for Currency and First Pay Date.
- **Empty/error states**: No explicit error states; `canProceed` is `false` until validation passes, which disables the Continue button (opacity 0.5). Step 6 shows "Your Company" placeholder when `companyName` is empty.
- **Navigation entry points**: `/(auth)/company-register` Continue button → `router.push("/(admin)/company-setup")`; `demo.tsx`.
- **Navigation exit points**: Step 6 `onGoToDashboard` (stub `() => {}`) and `onInviteTeam` (stub) — intended exits to dashboard and team invite.
- **Notable code patterns**: Single `FormData` state object in the screen, `updateFormData(field, value)` updater; per-step `canProceed()` switch with explicit field requirements; Step 6 hides header/stepper/nav via `showHeader/showStepper/showNav = currentStep <= 5`; Step 6 has its own local checklist state; uses `heroui-native` `Select`, `withUniwind(Feather)` icons; mock data only — no persistence.

### `/(admin)/company-settings`

- **Module**: Company Settings
- **Purpose**: Tabbed settings screen for editing organisation profile, departments, office locations, and HR policies/holidays.
- **Accessed by**: admin (and admin-tabs variant accessible from bottom nav).
- **UI elements** (shared chrome):
  - `SettingsHeader` — BackButton → `router.back()` + small "Save" `SettingsButton` (variant=primary, iconName=save) in top-right + "Company Settings" title + "Manage your organization" subtitle.
  - `TabNavigation` — segmented control of 4 tabs (each with icon + label): General (briefcase), Departments (users), Locations (map-pin), Policies (file-text).

#### Tab — General (`GeneralTab`)

- "Company Information" card with: company logo square (orange w/ briefcase icon, camera badge for changing), `SettingsInputField` Company Name, Registration/Business Number, `SettingsDisplayField` Industry (read-only), `SettingsDisplayField` Company Size (read-only), `SettingsInputField` Founded Date, `SettingsInputField` Website URL (url keyboard) + "Update Company Info" primary button.
- "Contact Information" card with: `SettingsInputField` Business Address (multiline), Business Phone (phone-pad), Business Email (email) + "Update Contact Info" primary button.
- "Working Days & Hours" card with: 7 day pills (Mon-Sun, toggle orange on/off — defaults Mon-Fri on, Sat/Sun off) + Start Time/End Time inputs (with clock icons) + Timezone input + Break Duration input + "Update Schedule" primary button.

#### Tab — Departments (`DepartmentsTab`)

- "Departments (N)" card listing all departments; each row shows colored bar, name, head name + "{count} employees" `SettingsBadge`, an edit-2 button (opens edit modal) and a trash-2 button (delete).
- "Add Department" outline button (opens modal).
- Modal: "Add New Department" / "Edit Department" with fields Department Name (required), Head of Department, Description (optional, multiline, add-only) + Cancel / Add or Save Changes buttons.

#### Tab — Locations (`LocationsTab`)

- "Office Locations (N)" card; each location shows map-pin icon (orange if primary, gray otherwise), name, "Primary" badge if `isPrimary`, employee count subtitle, address, phone (if any), chevron-right.
- "Add Location" outline button (opens modal).
- Modal: "Add New Location" with Location Name (required), Address (required, multiline), Phone (optional, phone-pad), Capacity (optional, numeric) + `ControlField` + `Switch` "Set as Primary Location" (Main office address) + Cancel / Add Location buttons. Setting primary unsets others.

#### Tab — Policies & Holidays (`PoliciesHolidaysTab`)

- "Time Off Policies" card listing 5 policies (Annual Leave 20/year, Sick Leave 10/year, Personal Days 3/year, Maternity Leave 12 weeks paid, Paternity Leave 2 weeks paid) — each row shows name + `SettingsBadge` with days/period + (optional) detail + "Edit" ghost button.
- "Company Holidays (2026)" card with badge "{n} days" — list of 9 US holidays each with calendar icon, name, date and an x-circle delete button + "Add Holiday" outline button.
- Modal: "Add Holiday" with Holiday Name (required), Date (required) + Cancel / Add Holiday buttons.
- "Document Policies" card listing 4 policies (ID Verification Required, Background Checks, NDA Required — all enabled; Non-compete — disabled) — each as a `ControlField` + `Switch` toggle with name + description.

- **Data shown**: COMPANY_INFO_DEFAULTS (companyName "Keystone Technologies Inc.", regNumber, foundedDate, website, address, phone, email, startTime "09:00", endTime "17:30", timezone, breakDuration, industry, companySize), DEPARTMENTS (8 with colored bars), LOCATIONS (3 — HQ/New York/Remote), HOLIDAYS (9 US), TIME_OFF_POLICIES (5), INITIAL_DOCUMENT_POLICIES (4), WEEK_DAYS (7), INITIAL_WORKING_DAYS, DEPARTMENT_COLORS palette.
- **Actions possible**: Switch tabs, edit company info, edit contact info, toggle working days, edit schedule, add/edit/delete departments, add/delete locations, set primary location, add/edit time-off policies, add/delete holidays, toggle document policy switches, save all (header Save button — currently no-op).
- **Input fields**: As listed under each tab above; all stored in local `useState` within each tab component.
- **Modals/dialogs/bottom sheets**: Add/Edit Department modal · Add Location modal · Add Holiday modal.
- **Empty/error states**: None visible — every list pre-populated from `data.ts`.
- **Navigation entry points**: `demo.tsx`, `(admin-tabs)/settings.tsx` (same screen).
- **Navigation exit points**: BackButton → `router.back()`.
- **Notable code patterns**: Each tab is self-contained with its own `useState`; modal forms use `SettingsInputField` and `SettingsButton` shared controls from `SettingsControls.tsx`; `heroui-native` `Switch` + `ControlField` + `Label` + `Description` used for toggles; primary colour is `#FF5A1F` accent.

### `/(admin)/employee-mgmt`

- **Module**: Employee Management
- **Purpose**: Searchable, filterable employee list with expandable cards each exposing six admin actions via a bottom-sheet modal.
- **Accessed by**: admin.
- **UI elements**:
  - `Header` — BackButton, "Employees" title + "Manage your workforce" subtitle, search `TextInput` (rounded gray pill with search icon, placeholder "Search employees…").
  - `FilterTabs` — horizontal scrollable `Tabs` with 4 filters: All, Active, On Leave, Probation — selected tab is black-filled; below is "{count} found" muted text.
  - `EmployeeCard` (expandable) — collapsed view: colored avatar with initials, name + `StatusBadge`, role · department subtitle, employee ID + salary display pill, chevron-up/down. Expanded view: list of 6 action buttons (`ACTION_ITEMS`) — each with icon, label, chevron-right, and variant-colored background (default / danger / success).
  - `QuickActionsBar` (bottom bar, fixed) — 3 buttons: "Add Employee" (orange), "Bulk" (black), Export icon-only (background).
  - `ActionModal` — bottom sheet (maxHeight 85%) that renders one of 6 action forms based on `modalAction`.

- **Data shown**: EMPLOYEES (6 mock employees: Sarah Kim, Marcus Chen, Emily Rodriguez, David Park, Lisa Wang, James Wilson — fields include employeeId, name, role, department, status, initials, avatarColor, salary, salaryDisplay, grade, joinDate, email, phone, location). FILTER_TABS, STATUS_META (active green / on-leave orange / probation yellow).
- **Actions possible**: Search by name / employee ID / department; switch filter tab; expand/collapse an employee card; tap any of 6 action buttons to open the modal; add employee / bulk action / export (no-op stubs).
- **Input fields**: Header search — text — free text. Plus all modal form fields below.
- **Modals/dialogs/bottom sheets** (`ActionModal`, 6 variants):
  1. **edit-profile** — EmployeeHeader + "Personal Information" section (First Name, Last Name), "Contact Information" (Email, Phone, Location), "Emergency Contact" (Contact Name, Contact Phone) — Save Changes / Cancel buttons.
  2. **change-salary** — current salary display card + New Annual Salary (numeric), Effective Date, Change Reason `ModalSelect` (SALARY_REASONS: Annual Review, Promotion, Market Adjustment, Correction, Retention Bonus, Other) + orange "Approval Workflow Required" warning card listing 3 steps (Manager Review, HR Approval, Finance Confirmation) + "Submit Change Request" primary button.
  3. **promote** — green current-position card + ModalSelects for New Position (POSITIONS list), New Grade/Level (GRADES L1-L7), Effective Date input, Notes/Justification multiline + "Submit Promotion" success button (award icon).
  4. **transfer-demote** — segmented Lateral Transfer / Demotion toggle + (if transfer) New Department `ModalSelect` (DEPARTMENTS list), New Position `ModalSelect` (same-level vs lower-level), Reason multiline (required for demote) + yellow warning "logged and requires confirmation" + Confirm Transfer/Demotion button (danger variant for demote).
  5. **status-change** — current StatusBadge + New Employment Status `ModalSelect` (Active, Probation, Notice Period, Inactive, Terminated). If Terminated/Inactive: Last Working Date (required), Termination Reason `ModalSelect` (TERMINATION_REASONS: Resignation, Performance, Restructuring, Misconduct, Retirement, End of Contract, Other), "Schedule Exit Interview" `Switch`, red "Irreversible Action" warning card. If Notice Period: yellow notice-period info card. Submit button variant changes (danger for Terminated/Inactive, primary otherwise).
  6. **documents** — dashed upload dropzone ("Upload Documents / PDF, DOC, JPG up to 10MB") + "Employee Documents" list of 4 mock documents (Employment Contract.pdf valid, NDA Agreement.pdf valid, AWS Certification.pdf expiring, ID Verification.pdf valid) with status pills + yellow warning "1 document expiring within 90 days".
- **Empty/error states**: No explicit empty state — list always has 6 mock employees; the FilterTabs "X found" count reflects the filtered list.
- **Navigation entry points**: `demo.tsx`, `(admin-tabs)/employees.tsx` (same screen).
- **Navigation exit points**: BackButton (currently `() => {}` no-op in the standalone version; admin-tabs version uses `router.back()`).
- **Notable code patterns**: Single `expandedEmployeeId` state for accordion behaviour; `EMPLOYEES` filtered in render via `.filter` for status + search; `ModalAction` is a discriminated union (`edit-profile | change-salary | promote | transfer-demote | status-change | documents`); `openSelect` state allows only one dropdown open at a time inside the modal; uses `heroui-native` `Switch`; all submit buttons close the modal via `resetOnClose`; variant-colored action buttons (`default | danger | success`).

### `/(admin)/payscale-config`

- **Module**: Payscale & Compensation Config
- **Purpose**: Tabbed configuration screen for pay grades, per-department salary structures, and statutory deductions/benefits.
- **Accessed by**: admin (and admin-tabs variant "Payscale").
- **UI elements** (shared chrome):
  - `PayscaleHeader` — BackButton → `router.back()`, "Payscale & Compensation" title with `Popover` info icon ("Define pay grades, salary structures per department, and statutory deductions. Changes apply to all future payroll runs.") + "Configure salary structures and pay grades" subtitle + settings icon button (sliders icon, calls `onSettings` stub).
  - `TabNav` — horizontal scrollable pills for 3 tabs: Pay Grades (users icon), Salary Structures (briefcase icon), Deductions (credit-card icon).
  - `BottomActionBar` — fixed bottom bar with two buttons: "Preview Payslip" (outline with eye icon, no-op) and "Save Changes" (orange with save icon, no-op).

#### Tab — Pay Grades (`PayGradesTab` + `PayGradeCard` + `SalaryRangeBar`)

- 3 stat tiles at top: Total Grades (8, black tile), Employees (32), Max Range ($250K).
- 8 `PayGradeCard`s (G1 Entry Level → G8 VP). Each card: grade ID + title badge (orange), level label, employee count chip (users icon), `SalaryRangeBar` (heroui-native `Slider` with two thumbs, range $40K-$250K, $1K step) showing mid-point formatted currency, "Edit Grade" outline button.
- Dashed "Add New Grade" button at bottom.

#### Tab — Salary Structures (`SalaryStructuresTab` + `SalaryStructureCard`)

- `DepartmentSelector` — surface card with briefcase icon + selected department label + chevron-down, plus row of 6 department pills (Engineering, Design, Marketing, Sales, Human Resources, Finance) — unavailable departments rendered at 50% opacity.
- Black "Engineering Team" stat card with role count + accent number + briefcase avatar.
- List of `SalaryStructureCard`s (variable count per department — Engineering has 5, Design has 3, Marketing has 2, others empty). Each card shows role name + base salary range badge + 3 sliders:
  - Base Salary (two-thumb slider, $30K-$200K, $1K step).
  - Variable Bonus % (two-thumb slider, 0-50%, step 1).
  - Allowance (single-thumb slider, $0-$30K, $500 step).
- Empty state: info card "No salary structures defined for {Capitalized} yet."
- Dashed "Add New Role" button.

#### Tab — Deductions (`DeductionsTab` + `DeductionItem`)

- "Pay Components" heading + "{activeCount} of {n} components active" subtitle.
- "Earnings" section: 4 items (Basic Salary 40% of CTC mandatory, HRA 20% optional, Transport Allowance $1,600/month optional, Performance Bonus up to 20% optional).
- "Deductions" section: 2 items (PF / 401(k) 12% mandatory, Income Tax TDS As per slab mandatory).
- "Other Benefits" section: 2 items (Medical Insurance $500/month mandatory, ESOP / Stock Options Vesting schedule optional & inactive).
- Each `DeductionItem`: name + Mandatory/Optional badge + value (orange) + type chip + "Editable" hint + `Switch` (disabled for mandatory items) to toggle active.
- Dashed "Add Custom Component" button.

- **Data shown**: PAY_GRADES (8), SALARY_STRUCTURES (per-department records — Engineering 5, Design 3, Marketing 2), DEPARTMENTS (6), DEDUCTIONS_BENEFITS (8), EARNINGS_NAMES, DEDUCTIONS_NAMES, BENEFITS_NAMES. Helper formatters `formatCurrency`, `formatAllowance`, `formatPercent`.
- **Actions possible**: Switch tabs, drag salary range sliders (updates local state), select department in structures tab, toggle benefit switches (only for non-mandatory items), preview payslip (stub), save changes (stub).
- **Input fields**: No text inputs — all interactions are sliders, pills, and switches.
- **Modals/dialogs/bottom sheets**: PayscaleHeader has a Popover (info tooltip); no other modals.
- **Empty/error states**: SalaryStructuresTab has explicit empty state card when department has no structures.
- **Navigation entry points**: `demo.tsx`, `(admin-tabs)/analytics.tsx` (same screen — labeled "Payscale" in the bottom nav).
- **Navigation exit points**: PayscaleHeader BackButton → `router.back()` (admin version) or no-op (admin-tabs version).
- **Notable code patterns**: `KeyboardAvoidingView` wraps content (iOS padding behavior); `BottomActionBar` is absolutely positioned over the ScrollView; `INITIAL_BENEFITS` exported from `DeductionsTab` re-exports `DEDUCTIONS_BENEFITS`; `benefits` state is hoisted to the screen and toggled via `toggleBenefit` (immutably updates active flag); heroui-native `Slider`, `Switch`, `Popover` heavily used; accent color `#FF5A1F`.

### `/(admin)/data-import`

- **Module**: Bulk Data Import Wizard
- **Purpose**: 5-state wizard for selecting an import type, uploading a file, mapping columns, reviewing summary, and confirming completion.
- **Accessed by**: admin.
- **UI elements** (shared chrome):
  - `ImportHeader` — BackButton + `StepIndicator` (4-circle horizontal indicator showing steps Type → Upload → Preview → Summary; current step orange-filled with number, completed steps show check-circle, future steps gray) + "Import Data" title + subtitle ("Migrate your existing data in minutes" or "Import Complete!" on final step).

#### Step — select (`ImportTypeList`)

- List of 4 selectable type cards (each with rounded icon tile, title + emoji, description, up-to-3 field chips, chevron-right):
  - Employees (users icon, 👥, "Bulk employee upload", fields: Name/Email/Department/Position/Salary/Join Date).
  - Organizational Structure (briefcase icon, 🏢, "Define your org hierarchy", fields: Department/Head/Parent Dept).
  - Payroll History (dollar-sign icon, 💰, "Import past payroll runs", fields: Employee ID/Month/Gross/Deductions/Net).
  - Attendance Records (clock icon, ⏰, "Import attendance logs", fields: Employee ID/Date/In Time/Out Time/Status).

#### Step — upload (`UploadStep`)

- Type reminder card (selected type icon + title + description).
- Dashed upload dropzone: if no file, shows upload icon + "Click to browse or drag file here" + "Supported formats: .csv, .xlsx, .xls" + "Max file size: 10MB". If file uploaded (`employees_data.csv`), shows green-bordered file card with check-circle + "File ready for processing".
- Template download card: "Don't have a template?" + orange "Download CSV Template" button + underlined "Download Sample Data" link.

#### Step — preview (`PreviewStep`)

- Stat bar card: 3 `StatPill`s — Valid rows (4, green check-circle), Warnings (1, yellow alert-triangle), Errors (0, red x-circle).
- Conditional yellow warning card: "Warnings detected" / "Row 5: Missing email address".
- "Map your columns to our fields" card with rows: each row has source column label (chip) + `Select` dropdown (options: Skip column + 8 TARGET_FIELDS — firstName, lastName, email, department, title, manager, salary, startDate).
- "Data Preview (first 5 rows)" horizontal-scroll table: header row + 5 mock rows; row 5 highlighted yellow; empty cells rendered in red italic "(empty)".
- "Continue" black pill button with arrow-right.

#### Step — summary (`SummaryStep`)

- Black hero card: orange circle avatar (users icon) + "Ready to import 5 records" + "Review the breakdown below" + 3 `SummaryStat`s (New employees 4 green, Updates 1 yellow, Skipped 0 gray).
- Invitation toggle card: `Switch` + "Send invitation emails to new employees" + "They'll receive setup instructions automatically" + mail icon (orange when enabled, gray when disabled).
- If importing: card with "Importing data…" + animated progress bar (width = importProgress%) + "{n}% complete" text.
- If not importing: large orange "Start Import" pill button with upload icon.

#### Step — complete (`CompleteStep`)

- Large green check-circle in concentric peach circles.
- "Successfully imported!" + green subtitle "4 employees added to your workspace" + muted "{n} record had warnings — Download error log" (orange link).
- "Import Summary" surface card listing 4 rows (Total processed 5, Successfully imported 4 green, With warnings 1 yellow, Failed 0).
- Conditional orange "Invitation emails sent" info card (only if `sendInvitations` was true).
- "Go to Dashboard" black pill button (calls `onGoToDashboard` which resets wizard and `router.push("/(admin)/dashboard")`).
- "Add More Data" outline button (calls `onAddMore` which resets wizard).

- **Data shown**: IMPORT_TYPES (4), TARGET_FIELDS (8), MOCK_PREVIEW_DATA (5 rows), VALID_ROWS=4, WARNING_ROWS=1, ERROR_ROWS=0, STEPS list (4 step keys).
- **Actions possible**: Pick import type, browse/upload file, download template/sample, map columns via dropdowns, continue to summary, toggle invitation emails, start import (simulated progress via `setInterval`), navigate to dashboard, reset wizard.
- **Input fields**: Column mapping dropdowns in preview step; no other text inputs.
- **Modals/dialogs/bottom sheets**: Multiple `Select.Portal` popovers for column mapping.
- **Empty/error states**: Warning state when `WARNING_ROWS > 0` shows specific row warning; empty table cells rendered as red italic "(empty)".
- **Navigation entry points**: `demo.tsx`, dashboard "Import Data" quick action.
- **Navigation exit points**: CompleteStep "Go to Dashboard" → `/(admin)/dashboard`; BackButton handles step-aware back navigation (`handleBack` decrements through select→upload→preview→summary, then `router.back()`).
- **Notable code patterns**: `currentStep` is a string union (`"select" | "upload" | "preview" | "summary" | "complete"`); `intervalRef` holds the progress `setInterval` handle; progress increments by random `Math.random() * 15 + 5` every 200ms until ≥100, then transitions to complete after 300ms delay; `resetWizard` clears all state and returns to select; `initializeMappings` builds `ColumnMapping[]` from `MOCK_PREVIEW_DATA[0]` keys.

### `/(admin)/onboarding-builder`

- **Module**: Onboarding Workflow Builder
- **Purpose**: List + multi-step editor + preview for designing new-hire onboarding templates.
- **Accessed by**: admin.
- **UI elements**:

#### List view (`TemplateListView` + `ListHeader` + `StatsSummary` + `TemplateCard`)

- `ListHeader` — BackButton → `router.back()` + orange "New Template" button (plus icon) + "Onboarding Workflows" title + "Design new hire experiences" subtitle + search `TextInput` + filter icon button.
- `StatsSummary` — 3 stat tiles in a row: Total Templates (black tile, orange number), Active (green number), Total Uses (foreground number).
- "Your Templates" section header with "{n} templates" count.
- List of `TemplateCard`s. Each card: template name + status badge (active green / draft yellow) + optional description + meta row (clipboard icon + tasksCount, clock icon + duration days, users icon + dept label, star icon + "Used Nx" if usedCount>0) + more-vertical button + 3 footer buttons: "Edit" (black), "Duplicate" (outline), trash-2 (red).

#### Editor view (`EditorHeader` + `EditorStepIndicator` + step bodies + `BottomNav`)

- `EditorHeader` — BackButton (returns to list) + "Preview" outline button (eye icon) + dynamic title ("Edit Template" or "New Template") + subtitle (selected template name or "Configure your onboarding workflow").
- `EditorStepIndicator` — segmented control showing 4 steps: Basic Info / Tasks / Documents / Automation — selected step has orange background with white number circle; only Basic Info and Tasks labels are shown (idx < 2) + trailing Preview button.

##### Step 1 — Basic Info (`BasicInfoStep`)

- "Template Name *" `TextInput` (placeholder "e.g., Engineering Onboarding").
- "Target Department(s)" — wrap of 6 pill chips (All Departments, Engineering, Design, Marketing, Sales, HR) — selected ones turn orange + a dashed "+ More" pill.
- "Default Duration (days)" — orange progress bar (width = duration/90 * 100%) + minus / plus buttons + black "{duration}" number tile. Range 1-90.
- Pre-boarding enable card — purple-tinted icon + "Enable Pre-boarding" + "Include tasks before Day 1" + `Switch`.
- Black "Quick Start Options" card with 2 buttons: "From Existing" (copy icon) + "AI Generate" (zap icon, orange).

##### Step 2 — Tasks (`TasksBuilderStep`)

- Stat bar: "X Total Tasks" (clipboard) + "Y Required" (orange alert-circle).
- Scrollable list (maxHeight 460) of 4 phase cards (`PHASES`):
  - Pre-Boarding (Before Day 1) — purple dot, 5 tasks.
  - Day 1 Tasks — orange dot, 5 tasks.
  - First Week — green dot, 4 tasks.
  - 30-Day Checkpoint — blue dot, 2 tasks.
- Each phase is collapsible (chevron-up/down). Each task row: more-vertical drag handle + index tile + check-square required toggle + task type icon + name + description + timing badge + delete (x) button.
- Dashed "Add Task" button (orange plus). Tapping opens an "Add Task" menu card listing 7 task types from `TASK_TYPE_OPTIONS` (Document Submission upload, Online Form file-text, Training Module book-open, Meeting/Introduction video, Equipment Setup monitor, Account Creation key, Custom Task settings) + Cancel button.

##### Step 3 — Documents (`DocumentsStep`)

- Blue info banner: "Document Requirements" + "Configure which documents new hires must submit during onboarding."
- Scrollable list (maxHeight 480) of 8 document cards (Government ID required + expiry, Work Permit/Visa optional + conditional + expiry, Bank Details required, Emergency Contact Form required, Tax Forms required, Education Certificates optional, Previous Employment Proof optional, NDA Signed required). Each row: file-text icon (orange if required, gray otherwise) + name + Conditional badge + conditional text + lock/unlock expiry toggle + `Switch` for required.
- Dashed "Add Document Requirement" button (blue plus).

##### Step 4 — Automation (`AutomationStep`)

- Purple info banner: "Smart Automation" + "Configure automatic actions to streamline your onboarding process."
- List of 6 automation rules (Auto-assign Buddy, Calendar Invites, IT Notification, Equipment Ticket, Auto-Enroll Training — disabled by default, Send Reminders). Each row: purple icon tile + name + description + `Switch` toggle.
- Black "Reminder Settings" card: "Reminder Interval" + 3 interval pills (Daily, Every 3 Days, Weekly — selected orange) + "Max Reminders per Task" + minus / plus stepper + "{maxReminders}" number.

- `BottomNav` — fixed bottom: "Cancel" (first step) or "Back" button (outline with chevron-left) + "Continue" or "Save Template" (last step) orange button with arrow-right.

#### Preview view (`PreviewHeader` + `PreviewBody` + `PreviewBottomNav`)

- `PreviewHeader` — BackButton (returns to editor) + green "Preview Mode" pill (eye icon) + template name title + "What your new hire will see" subtitle.
- `PreviewBody`:
  - Black hero card: orange "JD" avatar + "Jane Doe" name + "Software Engineer • Starting March 25" subtitle + "Day 1 of {duration}" tile.
  - Progress bar (0% width) + "0 of {tasks.length} tasks completed".
  - Per-phase task list (filter preboarding if disabled): phase dot + label + list of task cards (each: circle icon + name + timing + "Required" badge if required).
- `PreviewBottomNav` — fixed bottom: "Back to Editor" (outline with settings icon) + "Test Run" orange button (play icon).

- **Data shown**: INITIAL_TEMPLATES (3: Default Employee Template active 7 tasks 5d used 12x, Engineering Role Template active 10 tasks 7d used 8x, Remote Worker Template draft 8 tasks 5d used 0x), INITIAL_TASKS (16 tasks across 4 phases), INITIAL_DOCUMENTS (8), AUTOMATION_RULES (6), DEPARTMENTS (11), TASK_TYPE_OPTIONS (7), PHASES (4), phase color/icon helpers.
- **Actions possible**: Search templates, new/edit/duplicate/delete templates (duplicates/deletes are no-op stubs), add tasks of 7 types, toggle task required, delete tasks, toggle/collapse phases, toggle document required, toggle document expiry tracking, add document requirement (stub), toggle automation rules, change reminder interval, change max reminders (1-10), preview template, test run (stub).
- **Input fields**: templateName (text, Basic Info step) · selectedDepartments (multi-select chips) · duration (stepper 1-90) · preBoardingEnabled (`Switch`) · reminderInterval (segmented) · maxReminders (stepper 1-10).
- **Modals/dialogs/bottom sheets**: Add Task menu is an inline expanding card (not a Modal).
- **Empty/error states**: None explicit — lists always populated.
- **Navigation entry points**: `demo.tsx`, dashboard quick actions potentially.
- **Navigation exit points**: ListHeader BackButton → `router.back()`; EditorHeader BackButton → returns to list; final "Save Template" → returns to list.
- **Notable code patterns**: `viewMode` state machine (`list | editor | preview`); `editorStep` state machine (`basic | tasks | documents | automation`); `EDITOR_STEPS_ORDER` array drives navigation; `handleEditTemplate` hydrates editor state from existing template (mapping "All" → "All Departments"); `handleNewTemplate` resets; `goNextStep`/`goPrevStep` either step within editor or return to list; `expandedPhases` is an array of currently-open phases (defaults to all 4 open); heavy use of `heroui-native` `Switch`, `Slider`; accent `#FF5A1F`; pure client-side state, no persistence.

---

## Admin-tabs screens (`/(admin-tabs)/`)

### `/(admin-tabs)/_layout`

- **Module**: Admin Tabs layout (bottom navigation shell)
- **Purpose**: Wraps the 4 admin tab screens and renders a floating rounded bottom navigation bar.
- **Accessed by**: admin.
- **UI elements**:
  - `Tabs` (expo-router) with hidden native `TabList` (`display: none`).
  - `TabSlot` for active screen.
  - Floating bottom navigation bar (position absolute, 16px from bottom): black rounded pill (radius 24) with 4 `AdminTabButton` triggers — Overview (layout icon), People (users icon), Company (settings icon), Payscale (dollar-sign icon).
  - Tab trigger hrefs: `/`, `/employees`, `/settings`, `/analytics`.
- **Notable code patterns**: Uses `expo-router/ui` `Tabs`, `TabList`, `TabTrigger`, `TabSlot`; bottom bar styled inline (shadow, elevation 16, backgroundColor `#0E0F0C`); `useSafeAreaInsets` for bottom offset.

### `/(admin-tabs)/index` — Admin Overview

- **Module**: HR Admin Dashboard (Overview tab)
- **Purpose**: Identical content to `/(admin)/dashboard` but rendered as the first tab inside `(admin-tabs)` — same `HRAdminDashboard` component with a slightly smaller bottom padding (`paddingBottom: 120` vs `32`) to accommodate the floating tab bar.
- **Accessed by**: admin (default tab on entering admin-tabs).
- **UI elements**: Identical to `/(admin)/dashboard` — `Header`, `StatsGrid`, `SectionHeader` ("Requires Your Attention" / "11 items"), `LeaveRequestsCard`, `NewHireOnboardingCard`, `SalaryChangesCard`, `ExpiringDocumentsCard`, `ScheduleTimeline`, `AnnouncementsSection`, `QuickActionsGrid`.
- **Notable code patterns**: Exact duplicate of `app/(admin)/dashboard.tsx` logic — only the screen wrapper (no separate top inset padding) differs from the standalone dashboard.

### `/(admin-tabs)/employees` — Admin People

- **Module**: Employee Management (People tab)
- **Purpose**: Identical content to `/(admin)/employee-mgmt` but rendered inside `(admin-tabs)`.
- **Accessed by**: admin (People tab).
- **UI elements**: Identical to `/(admin)/employee-mgmt` — `Header` (with search), `FilterTabs` (All / Active / On Leave / Probation), `EmployeeCard` FlatList (6 employees), `QuickActionsBar` (Add / Bulk / Export), `ActionModal` with 6 action variants.
- **Notable code patterns**: Same as `/(admin)/employee-mgmt`; only minor difference is bottom padding (60 + contentContainer paddingBottom 120) to clear the floating tab bar.

### `/(admin-tabs)/settings` — Admin Company

- **Module**: Company Settings (Company tab)
- **Purpose**: Identical content to `/(admin)/company-settings` rendered inside `(admin-tabs)`.
- **Accessed by**: admin (Company tab).
- **UI elements**: Identical — `SettingsHeader` (BackButton + Save SettingsButton + title), `TabNavigation` (General / Departments / Locations / Policies), and the 4 tab bodies (`GeneralTab`, `DepartmentsTab`, `LocationsTab`, `PoliciesHolidaysTab`) with all their cards, inputs, badges, switches, and modals.
- **Notable code patterns**: Identical to `/(admin)/company-settings`; only difference is no extra `paddingBottom` for insets (relies on content padding 120).

### `/(admin-tabs)/analytics` — Admin Payscale

- **Module**: Payscale & Compensation Config (Payscale tab)
- **Purpose**: Identical content to `/(admin)/payscale-config` rendered inside `(admin-tabs)`.
- **Accessed by**: admin (Payscale tab).
- **UI elements**: Identical — `PayscaleHeader` (BackButton + title + info Popover + settings icon button — but here `onBack` is a no-op `() => {}` and `onSettings` is a no-op), `TabNav` (Pay Grades / Salary Structures / Deductions), `PayGradesTab` (3 stat tiles + 8 PayGradeCards with SalaryRangeBar sliders + Add New Grade button), `SalaryStructuresTab` (DepartmentSelector + black team card + SalaryStructureCards with 3 sliders each + empty state + Add New Role), `DeductionsTab` (3 sections — Earnings / Deductions / Other Benefits — each DeductionItem with switch + Add Custom Component button), `BottomActionBar` (Preview Payslip + Save Changes — both no-op).
- **Notable code patterns**: Identical to `/(admin)/payscale-config` — `KeyboardAvoidingView` wrapper, absolutely-positioned `BottomActionBar`, `useThemeColor` for theming, accent `#FF5A1F`; only difference is `onBack={() => {}}` instead of `router.back()`.

---

## Helper screens (`/(helper)/`)

### `/(helper)/_layout`

- **Module**: Route-group shell for helper screens
- **Purpose**: Render a hidden-header Stack navigator hosting the 3 helper screens (`attendance`, `payroll`, `team-detail`).
- **Accessed by**: All roles (helper group has no role gating in the layout).
- **Notable code patterns**: Identical in structure to `/(hr)/_layout.tsx`; both are 10-line bare Stack wrappers.

### `/(helper)/attendance`

- **Module**: Personal Attendance / Time Tracking
- **Purpose**: Show today's check-in/out status, monthly attendance overview bar chart, recent attendance history with late/overtime flags, and monthly stat tiles.
- **Accessed by**: employee (self-service); no admin/hr gating in this screen.
- **UI elements**:
  - `AttendanceHeader` — "Attendance" title + a rounded month-selector pill with chevron-left / chevron-right buttons on either side of "March 2026".
  - `MonthlyStatsCards` — 3 colored stat tiles (110×96.5): "Present Days" = 18 (orange accent tile) · "Absent" = 2 (cream tile) · "Leave Taken" = 3 (cream tile).
  - `AttendanceOverviewCard` — surface card titled "Monthly Overview" + subtitle "Daily attendance this month" + calendar icon; contains a 7-bar vertical chart (Mon–Sun) showing each day's height colored by status: `present` (black), `today` (orange, taller, rounded top), `absent` (orange, short), `weekend` (cream, 50% opacity); day labels (first letter) below each bar.
  - `TodayStatusCard` — black card with: "Today" label + clock icon · big check-in time "09:02 AM" in accent color + "Check-in" caption + "LATE" badge (red, alert-triangle icon) — only shown because `IS_LATE = true` · below: "--:-- --" placeholder + "Check-out" caption (grayed) · divider line · "Work Hours" label + "6h 32m" value + optional "+X OT" badge (only when `OVERTIME_HOURS` is non-null — currently null) · "Check Out" / "Check In" toggle button (toggles `isCheckedIn` state — orange when checked-in-pending, black when checked-in) · divider line · "Exception Notes" label + multiline `TextInput` (maxLength 200, char counter "X/200"), placeholder "Add a note... (e.g., Late by 15 mins, Work from home)".
  - `AttendanceHistoryCard` — surface card titled "Recent History" with 6 alternating-bg rows; each row: Date + "Late" warning (alert-triangle icon, red) when `isLate` is true · Status badge: "Present" (orange), "Leave (Sick)" (orange), "Half Day" (gray) · Check-in time (e.g. "09:02 AM" or "--") · Work hours (e.g. "6h 32m" or "--") + optional "+Xm" overtime badge (green-tinted) when `overtime` is non-null.
- **Data shown**: Current month label, monthly stats (present/absent/leave counts), daily attendance bar chart (7 days with status), today's check-in/check-out/work-hours/late/overtime, 6 history items (date, status, check-in, hours, badge color, late flag, overtime, note).
- **Actions possible**: Tap chevron-left / chevron-right in header (handlers `onPrevMonth` / `onNextMonth` are undefined → no-op) · tap "Check Out" / "Check In" button → toggles `isCheckedIn` state (visual only) · type into the "Exception Notes" TextInput (up to 200 chars).
- **Input fields**: Exception notes — `TextInput`, multiline, maxLength 200, placeholder "Add a note... (e.g., Late by 15 mins, Work from home)".
- **Modals/dialogs/bottom sheets**: None.
- **Empty/error states**: "LATE" badge shown when `IS_LATE = true`; per-row "Late" warning shown for history items with `isLate: true`; overtime badge only when `overtime` non-null.
- **Navigation entry points**: Dashboard quick actions, demo menu, helper group links.
- **Navigation exit points**: None — screen has no BackButton (relies on parent navigator's back gesture); no outbound links.
- **Notable code patterns**: No `useRouter()` in this screen; no `BackButton` component (relies on system back gesture). `useState` for `isCheckedIn` (default true) and `notes` (default ""). All data is module-level constants in `data.ts`. `AttendanceOverviewCard` renders a custom bar chart using `View`s with `height: item.height` (not using the shared chart components). History rows alternate background colors (`#F9F8F5` vs `#FFFFFF`).

### `/(helper)/payroll`

- **Module**: Payroll & Payslips (employee self-view)
- **Purpose**: Display net pay hero card, salary breakdown (earnings/deductions/LOP), quick stats, payroll run status, and previous payslips list.
- **Accessed by**: employee / hr / admin — the PayrollRunCard implies an HR/admin role capability ("RUN PAYROLL" button).
- **UI elements**:
  - `PayrollHeader` — BackButton + "Payroll" title + a month-selector button showing "March 2026" with chevron-down (tappable, no handler).
  - `SalarySummaryCard` — black hero card with: "Net Pay This Month" label · big net pay value "$8,157.50" (52pt, accent color) · subtitle "After taxes, deductions & LOP adjustments" · "DOWNLOAD PAYSLIP" button (orange pill, download icon).
  - `SalaryBreakdownCard` — surface card with 3 sections + a summary box:
    - **Earnings** section — 4 line items: Basic Salary $6,500.00, HRA $1,950.00, Conveyance $800.00, Special Allowance $500.00; "Total Earnings $9,750.00" footer.
    - **Deductions** section — 2 line items: Provident Fund $780.00, Tax (TDS) $520.00; "Total Deductions $1,300.00" footer (accent color).
    - **Loss of Pay (LOP)** section — "LOP Days 1.5 days", "LOP Amount -$292.50" (red), "Total LOP Adjustment -$292.50" (red).
    - Summary box — "Gross Pay ($9,750.00) $9,750.00", "Less: Deductions & LOP -$1,592.50" (red), "Net Pay (with LOP) $8,157.50" (accent, larger).
  - `QuickStatsCards` — 3 stat tiles (110×96.5): "Gross Pay $9,750" (cream), "Total Deductions $1,300" (cream), "Net Pay $8,157" (orange accent).
  - `PayrollRunCard` — surface card with: Title "Payroll Run Status" + green "Completed" status badge (check-circle icon) · Branch selector row: home icon + "All Branches" + chevron-down (tappable, no handler) · big orange "RUN PAYROLL" button (play icon, full-width) · "Last run: March 1, 2026 by Sarah Chen" footnote (calendar icon).
  - `PreviousPayslipsList` — surface card titled "Previous Payslips" with "View All" link (arrow-right icon); lists 3 payslip rows: February 2026 — $8,320.00 — Paid badge + download icon button · January 2026 — $8,450.00 — Paid badge + download icon button · December 2025 — $8,200.00 — Paid badge + download icon button.
- **Data shown**: Current payroll month, net pay + subtitle, earnings (4 items + total), deductions (2 items + total), LOP (days, amount, total adjustment), gross pay, less deductions, net pay, quick stats (3), payroll run (title, status, branch, last run info), previous payslips (3 months with amount + status).
- **Actions possible**: Tap month selector in header (handler undefined → no-op) · tap "DOWNLOAD PAYSLIP" button (handler undefined → no-op) · tap "All Branches" row (handler undefined → no-op) · tap "RUN PAYROLL" button (handler undefined → no-op) · tap "View All" link in payslips list (handler undefined → no-op) · tap download icon next to each previous payslip (calls `onDownload(month)` — undefined → no-op) · Back button → `router.back()`.
- **Input fields**: None.
- **Modals/dialogs/bottom sheets**: None.
- **Empty/error states**: None visible; LOP amount and "Less: Deductions & LOP" are rendered in red to indicate deductions.
- **Navigation entry points**: Dashboard quick actions, demo menu, employee self-service screen, helper group links.
- **Navigation exit points**: Back button → previous screen; payslip download/view-all buttons would exit (but are no-ops).
- **Notable code patterns**: No `useState` — purely presentational screen driven entirely by mock constants. Uses `useRouter()` only in `PayrollHeader` for the back button. The "RUN PAYROLL" button + status badge imply admin/hr capability, but no role gate exists in code — flag for multi-tenant work. Strong design convention: orange (`#FF5A1F`) accent for net-pay / Run Payroll / View All / Paid badges; red (`#DC2626`) for deductions and LOP.

### `/(helper)/team-detail`

- **Module**: Team Profile / Team Detail
- **Purpose**: Show a single team's profile (Engineering — 12 members) with team lead card, stats row, active projects, members list, and upcoming events.
- **Accessed by**: hr / admin / employee (managers viewing their team); `showInvite` prop on header enables an "Invite" button.
- **UI elements**:
  - `TeamHeader` — BackButton + "Invite" button (plus icon, black pill, shown via `showInvite` prop) + "Engineering" title + subtitle "Platform & Infrastructure · 12 members".
  - `TeamLeadCard` — black card with decorative circle in top-right corner; contains: Avatar tile (52×52, semi-transparent white) with lead initials "SK" · "Team Lead" label (uppercase, semi-transparent white) · lead name "Sarah Kim" (bold white) · lead role "Engineering Lead" (slightly transparent white) · "Message" button (message-square icon, semi-transparent white square, top-right).
  - `TeamStatsRow` — 4 stat tiles in a row, each with icon + bold value + small label: users icon — "12" — "Members" · monitor icon — "3" — "Open Roles" · check-circle icon — "94%" — "Attendance" · trending-up icon — "4.6" — "Velocity".
  - `ActiveProjectsList` — section titled "Active Projects" + "See all" link (accent color); lists 3 project cards, each with: Colored icon tile (trending-up icon, color matches project) · Project name (e.g. "Platform Migration") · `ProgressBar` showing progress (color matches project) · Progress percentage on right (e.g. "72%") · Status implied by color: green = on-track, orange = at-risk, black = on-track (variant).
  - `TeamMembersList` — section titled "Members" + "{memberCount} members" label (accent); lists first 4 of 5 mock members, each row: Avatar tile with initials (colored per `avatarColor`) · Member name (e.g. "Marcus Chen") · Role (e.g. "Senior Developer") · Status indicator: colored dot + status text (e.g. green dot + "Available", yellow dot + "In meeting", orange dot + "On leave", green dot + "Active", gray dot + "Focus time") · "View all 12 members" dashed-border button at bottom (only shown when `memberCount > 4`).
  - `UpcomingEventsList` — section titled "Upcoming" + a surface card listing 3 events, each with: Colored icon tile (varies by `type`: meeting = users/orange, event = check-circle/green, calendar = clock/black) · Event title (e.g. "Sprint Review", "Demo Day", "1:1 with Sarah") · Time (e.g. "Today, 3PM", "Fri, 11AM", "Tue, 10AM") · Items separated by divider lines (except last).
- **Data shown**: Team (name, lead name, lead role, lead initials, member count, manager count, description, color), team stats (4), active projects (3 with name, progress, status, color), team members (5 in mock data, 4 visible + View-all link, with name/role/initials/avatar color/status text/status dot color), upcoming events (3 with title/time/type).
- **Actions possible**: Tap "Invite" button in header (handler `onInvitePress` undefined → no-op) · tap "Message" button on TeamLeadCard (handler `onMessagePress` undefined → no-op) · tap "See all" link on ActiveProjectsList (handler `onSeeAll` undefined → no-op) · tap "View all 12 members" dashed button (handler `onViewAll` undefined → no-op) · tap a member row / project row / event row (no handlers — no-op) · Back button → `router.back()`.
- **Input fields**: None.
- **Modals/dialogs/bottom sheets**: None.
- **Empty/error states**: No explicit empty states — member list always shows first 4 + View-all button when `memberCount > 4`.
- **Navigation entry points**: Dashboard, demo menu, employees list, helper group links.
- **Navigation exit points**: Back button → previous screen; "View all", "See all", "Invite", "Message" would exit (but are no-ops).
- **Notable code patterns**: `showInvite` prop passed as `true` from the route (TeamDetailScreen renders `<TeamHeader showInvite />`). `visibleMembers = TEAM_MEMBERS.slice(0, 4)` — only first 4 members rendered regardless of total count. `hasMore = TEAM_DATA.memberCount > 4` — controls View-all button visibility. TeamMemberStatus type: `"available" | "in-meeting" | "on-leave" | "active" | "focus-time"`. ActiveProject status: `"on-track" | "at-risk"`. Uses `heroui-native` `useThemeColor`; `withUniwind(Feather)` for icons; uses `ProgressBar` from `@/components/common/charts`. Event icon/color/background chosen via 3 helper functions: `eventIconName`, `eventIconColor`, `eventIconBg`. No role gating despite presence of an "Invite" button — flag for multi-tenant work.

---

## HR screens (`/(hr)/`)

### `/(hr)/_layout`

- **Module**: Route-group shell for all HR-side screens
- **Purpose**: Render a hidden-header Stack navigator that hosts the 6 HR screens (`recruitment`, `onboarding`, `training`, `performance`, `assets`, `reports`).
- **Accessed by**: admin / hr (sibling screens assume `isAdminOrHR = true`).
- **Notable code patterns**: Bare-bones layout — all chrome (back button, title, status bar) is delegated to each screen's own header component.

### `/(hr)/recruitment`

- **Module**: Recruitment Pipeline
- **Purpose**: List candidates in the hiring pipeline, filter them by stage, take quick actions (advance / reject / offer), and show open positions.
- **Accessed by**: admin / hr (local `const isAdminOrHR = true` flag toggles the "Add Candidate" button).
- **UI elements**:
  - `RecruitmentHeader` — BackButton + "Recruitment" title + "Add Candidate" pill button (user-plus icon) shown only when `showAddButton` is true.
  - `PipelineStats` — 4-segment row showing stage counts: `Applied (8)`, `Screening (5)`, `Interviewed (3, highlighted)`, `Hired (2, highlighted)`; highlighted cells render with orange background, non-highlighted with cream background.
  - `StageFilter` — horizontal scrollable pill row: `All Candidates`, `Applied`, `Screening`, `Interviewed`, `Offered`, `Hired`; active pill uses black background.
  - `CandidateCard` list (FlatList of 6 mock candidates) — each card shows: Candidate avatar (LinearGradient rounded square with initials) · Candidate name + source chip (LinkedIn / Referral / Website / Agency icon + label) · Role line (e.g. "UX Designer") · Status label (colored) + applied-ago text (e.g. "3 days ago") · Chevron-right / chevron-down toggle (only when `expandable`) · Expanded section (only for `expandable` candidates) — Interview Notes block with "Updated X ago" label, a `TextInput` for adding notes (maxLength 500, char counter "X/500"), and three action buttons: `Advance` (green outline), `Reject` (red outline), `Offer` (orange solid; only shown when `hasOfferAction`).
  - `OpenPositions` — footer section: "Open Positions (3)" header with chevron-right, and a vertical list of position cards each showing title (e.g. "UX Designer"), "Department · N candidates", and a briefcase icon.
  - `AddCandidateDialog` — bottom sheet-style Dialog.
- **Data shown**: Candidates (name, role, status, applied-ago, source), pipeline stage counts, open positions (title, department, candidate count).
- **Actions possible**:
  - Tap "Add Candidate" → opens AddCandidateDialog.
  - Tap an expandable candidate → expand/collapse interview-notes section.
  - Type into the per-candidate notes TextInput.
  - Tap `Advance` / `Reject` / `Offer` (handlers wired but no actual mutation logic in screen — they call stub props).
  - Tap a stage filter pill (changes `activeStage` state but does not yet filter the visible list — state is unused for filtering).
  - Tap an open position row (no-op in current code).
- **Input fields**:
  - Per-candidate interview notes — `TextInput`, multiline, maxLength 500 — placeholder "Interview feedback, notes, observations..."
- **Modals/dialogs/bottom sheets**:
  - `AddCandidateDialog` — full-screen-ish bottom Dialog with:
    - Title "Add New Candidate" + close button.
    - Field "Full Name *" — TextInput (required).
    - Field "Email Address *" — TextInput (email keyboard, no autocap). Inline duplicate-email validation: if value matches one of 6 hardcoded existing emails (`jessica.lee@email.com`, etc.), border turns red and an "⚠️ A candidate with this email already exists" alert box appears below.
    - Field "Applied Position *" — TextInput (required), placeholder "e.g., UX Designer, Backend Developer".
    - Field "Resume / CV" — dashed-bordered drop zone with upload icon, text "Upload Resume (PDF, DOC)", sub-text "Max 5MB • Drag & drop or click to browse".
    - Field "Source (Optional)" — fake select showing current value + chevron-down (options in `SOURCE_OPTIONS`: Select source..., Direct Application, LinkedIn, Employee Referral, Recruiting Agency, Job Board, Other).
    - Field "Initial Notes (Optional)" — multiline TextInput, maxLength 500, char counter.
    - Action buttons: "Cancel" (light) + "Add Candidate" (orange) — both call `handleClose(false)`, which resets the form via `resetForm()`.
- **Empty/error states**: Dialog-only duplicate-email warning; no empty-list state for the candidate FlatList.
- **Navigation entry points**: Dashboard quick actions, demo menu, and any tab linking to `/(hr)/recruitment`.
- **Navigation exit points**: Back button → `router.back()` (previous screen).
- **Notable code patterns**: Uses `useState` for `activeStage`, `expandedId`, `notesMap`, `isAddDialogOpen`. `expandedId` defaults to `"jessica"` so first card is open on mount. Hardcoded `const isAdminOrHR = true` instead of reading from `useRole()` — flag for multi-tenant work. Uses `heroui-native` `useThemeColor` for theming; uses `withUniwind(Feather)` for icons; uses `expo-linear-gradient` for avatars. All mock data in `data.ts` (`CANDIDATES`, `PIPELINE_STATS`, `STAGE_FILTERS`, `OPEN_POSITIONS`, `SOURCE_OPTIONS`). FlatList renders `CandidateCard` per item; header (PipelineStats + StageFilter) and footer (OpenPositions) injected via `ListHeaderComponent` / `ListFooterComponent`.

### `/(hr)/onboarding`

- **Module**: New Hire Onboarding
- **Purpose**: Track a new hire's onboarding progress (Sarah Kim, Day 3 of 5) by showing a new-hire hero card, a progress bar, and a checklist of 7 onboarding tasks.
- **Accessed by**: hr / admin / employee (the "new hire" themselves); no role-gating flag in this screen.
- **UI elements**:
  - Inline header — BackButton + "Onboarding" title + subtitle "Welcome aboard! Let's get you set up."
  - `NewHireCard` — black hero card with: orange initials avatar "SK", name "Sarah Kim", role "Senior Engineer" (accent color), start date "Start date: March 20, 2026", and an orange pill badge "Day 3 of 5".
  - `ProgressOverview` — disabled `Slider` showing `completedTasks/totalTasks` percent filled in orange; right-aligned text below: "X of Y tasks completed".
  - `TaskRow` list (FlatList of 7 mock tasks) — each row is a `ControlField` with `Checkbox` indicator + title + description. Status-specific extras:
    - `completed` tasks — green "Completed"/"Signed"/"Ready for pickup" badge, checkbox disabled (already done).
    - `in-progress` tasks — orange "2 of 5 met" progress label + action button (`Schedule` or `Start`), checkbox enabled.
    - `pending` tasks — orange/black action button (`Start`, `Begin`) + optional progress label like "0 of 3 completed".
    - `locked` tasks — row rendered at 70% opacity, lock icon + "Available after Day 30" text, checkbox disabled.
- **Data shown**: New hire (initials, name, role, start date, day label), task counts, per-task (title, description, status, progress label, action label, action variant, icon name).
- **Actions possible**: Tap a checkbox on a non-completed, non-locked task → toggles `isChecked` state in `checkedTasks` map. Tap an action button (`Schedule`, `Start`, `Begin`) — props wired to no-op in screen. Back button → `router.back()`.
- **Input fields**: None (checkboxes are toggles, not text inputs).
- **Modals/dialogs/bottom sheets**: None.
- **Empty/error states**: None.
- **Navigation entry points**: Dashboard "NewHireOnboardingCard" quick link, demo menu.
- **Navigation exit points**: Back button → previous screen.
- **Notable code patterns**: `checkedTasks` initialized from `task.status === "completed"` for each task in `ONBOARDING_TASKS`. `completedCount` derived live from `checkedTasks` and passed to `NewHireCard` and `ProgressOverview`. Uses `heroui-native` `ControlField` + `Checkbox` + `Slider` primitives. Mock data in `data.ts`: `NEW_HIRE` (Sarah Kim) and 7 `ONBOARDING_TASKS` (personal-info, sign-documents, it-equipment, team-intro, training-modules, okr-goals, thirty-day-checkin). Task status type: `"completed" | "in-progress" | "pending" | "locked"`. Note: the route screen (`app/(hr)/onboarding.tsx`) duplicates the same logic that exists in `components/screens/hr/onboarding/OnboardingScreen.tsx` — only the route version is actually mounted.

### `/(hr)/training`

- **Module**: Learning & Development
- **Purpose**: Show training stats, upcoming live sessions, course categories, and a course list with progress rings/bars; provide a "Browse Course Library" entry.
- **Accessed by**: hr / admin / employee.
- **UI elements**:
  - Inline header — BackButton + "Learning & Development" title + subtitle "Grow your team's skills".
  - `StatsRow` — 3 stat cards in a row: "12" Courses (book-open icon, black) · "68%" Avg Completion (trending-up icon, green) · "24" In Progress (users icon, orange).
  - `UpcomingSessions` — black card with header "Upcoming Live Sessions" + chevron-right; lists 2 sessions, each with: orange play-icon tile, session title (e.g. "Workshop: Remote Team Management"), date · time (e.g. "Today · 2:00 PM"), and attendee count badge (e.g. "12").
  - `CategoryFilter` — horizontal scrollable pill row: `All`, `Management`, `Technical`, `Compliance`, `Soft Skills`; active pill = black background.
  - `CourseList` — vertical list of 4 course cards; each card has:
    - Left: gradient square (100px wide) with a `ProgressRing` showing the course's progress % and a center label.
    - Middle: course title (e.g. "Leadership Essentials"), duration (clock icon, "4 hours"), enrolled count (users icon, "24 enrolled"), and a `ProgressBar` (only when not "not-started"); completed cards get a green border.
    - Right: a play-button circle (only for `not-started` courses).
  - `BrowseLibraryButton` — full-width dashed-border button with book-open icon + "Browse Course Library" text.
- **Data shown**: Training stats (counts), upcoming sessions (title, date, time, attendees), courses (title, category, duration, enrolled, progress, status).
- **Actions possible**: Tap a category filter pill (changes `activeCategory` state — but the CourseList is not actually filtered by it). Tap "Browse Course Library" (no `onPress` handler — no-op). Tap an upcoming session row (no handler — no-op). Tap a course card (no handler — no-op). Back button → `router.back()`.
- **Input fields**: None.
- **Modals/dialogs/bottom sheets**: None.
- **Empty/error states**: None.
- **Navigation entry points**: Dashboard TrainingPreviewCard quick link, demo menu.
- **Navigation exit points**: Back button → previous screen.
- **Notable code patterns**: `useState` for `activeCategory` (defaults to "All") but no filtering actually applied. Uses `ProgressRing` and `ProgressBar` from `@/components/common/charts`. Course status type: `"in-progress" | "completed" | "not-started"`. Mock data in `data.ts`: `CATEGORIES`, `TRAINING_STATS`, `UPCOMING_SESSIONS`, `COURSES`. Uses `expo-linear-gradient` for course-card left tiles.

### `/(hr)/performance`

- **Module**: Performance Reviews & Goals/OKRs
- **Purpose**: Track the current performance cycle (Q1 2026), view goals + key results with weighted ratings, capture manager-mode ratings, view team reviews and feedback summary.
- **Accessed by**: hr / admin / manager / employee — the `ManagerToggle` flips between employee view and manager view.
- **UI elements**:
  - Inline header — BackButton + "Performance" title + subtitle "Track goals & reviews".
  - `CycleCard` — black gradient card showing "Current Cycle" label, "Q1 2026" title, "{avgProgress}% avg progress" in accent, and an orange "award" icon tile.
  - `ManagerToggle` — row containing eye/eye-off icon, label "Enable Manager Mode" (off) or "Manager Mode: ON" (on), a "RATE KRs" badge (only when on), and a `Switch` toggle. Background changes from white (off) to orange (on).
  - "Manager Rating Mode Active" info banner — only rendered when `isManagerView && activeTab === "goals"`; orange-tinted card with star icon, title, and helper text: "Expand goals to rate each Key Result from 1-5 stars. Final ratings are calculated as weighted averages."
  - `GoalTabs` — pill-tab segmented control with 2 tabs: `Goals & OKRs` (target icon) and `Reviews` (star icon); active tab has white background + shadow.
  - **Goals tab content**:
    - `QuickStats` — 3-up row: "On Track" (green, count of `goals_set`), "At Risk" (accent, count of `goals_pending`), "Complete" (foreground, count of `rated` + `closed`).
    - `GoalList` — accordion of goals (multiple selection mode); each goal item shows: Category label (uppercase, colored), goal title, goal description · `StatusBadge` (Pending / In Progress / Rated / Closed) + accordion chevron · Expanded content: optional "Final Rating: X.X / 5.0" badge (only when all KRs rated), Progress bar + percentage, due-date label, owner avatar + name · "Key Results" sub-section header + "Weights: X/100%" indicator (green when 100, orange otherwise) · Per-KR row: weight badge (e.g. "35%"), KR title, KR description, and either:
      - **Manager mode (on)**: "Rate:" label + `StarRatingRadio` (1–5 stars, interactive) + numeric rating "X.X".
      - **Employee mode (off)**: readonly `StarRatingRadio` (only shown when KR has a `rating`).
    - `AddGoalButton` — full-width black button with plus icon + "Add New Goal".
  - **Reviews tab content**:
    - `FeedbackSummary` — card titled "Feedback Summary (This Quarter)" with 3 horizontal progress bars: Positive (24, 80%, green) · Constructive (5, 17%, orange) · Needs Attention (1, 3%, red).
    - `ReviewList` — section title changes based on mode: "Upcoming Reviews" (employee) or "Team Reviews" (manager); lists 3 review rows; each row shows: Black initials avatar (e.g. "SC") · Employee name + role (e.g. "Sarah Chen", "Senior Developer") · Right side: in **manager mode**, an interactive `StarRatingRadio`; in **employee mode**, a readonly `StarRatingRadio` plus the numeric rating (e.g. "4.8") · Status pill: Scheduled (green), Pending (gray), Done (green).
    - `NewReviewButton` — full-width orange button with message-square icon + "Start New Review".
- **Data shown**: Cycle (Q1 2026, avg progress), goals (id, title, description, category, progress, status, owner, owner avatar, due date, color, key results with weight + optional rating), reviews (employee, role, rating, last/next review date, status, avatar), feedback summary counts.
- **Actions possible**: Toggle Manager Mode via `ManagerToggle` switch. Switch between "Goals & OKRs" and "Reviews" tabs. In manager mode, expand a goal accordion → tap stars to rate each Key Result (1–5). `handleRateChange` updates `goals` state; once all KRs of a goal are rated, `finalRating` is computed as a weighted average: `sum(rating * weight) / 100`. Tap "Add New Goal" — `onPress` prop exists but is no-op in screen. Tap "Start New Review" — `onPress` prop exists but is no-op in screen. Back button → `router.back()`.
- **Input fields**: Star rating per Key Result — `StarRatingRadio` (1–5 stars, interactive only when `isManagerView`).
- **Modals/dialogs/bottom sheets**: None.
- **Empty/error states**: None visible.
- **Navigation entry points**: Dashboard quick actions, demo menu, advanced `(advanced)/goals-okr` screen (sibling feature).
- **Navigation exit points**: Back button → previous screen.
- **Notable code patterns**: `useState` for `activeTab` (PerfTab = "goals" | "reviews"), `isManagerView` (boolean), `goals` (Goal[]). `handleRateChange(goalId, krIndex, rating)` — recomputes `finalRating` once all KRs rated (weighted-average math). Derived counts: `onTrackCount` (goals_set), `atRiskCount` (goals_pending), `completeCount` (rated + closed), `avgProgress` (mean). Mock data in `data.ts`: `GOALS` (3 goals with KR arrays), `REVIEWS` (3), `FEEDBACK_SUMMARY` (3), `STATUS_CONFIG` (color/text map for 4 goal statuses + 3 review statuses). Uses `heroui-native` `Accordion`, `Switch`, `RadioGroup`, `Radio`, `ControlField` primitives. Uses `ProgressBar` from `@/components/common/charts`; `withUniwind(Feather)` for icons. Manager mode is a view-only flag here (no actual role check against `useRole()`) — flag for multi-tenant work.

### `/(hr)/assets`

- **Module**: Asset Management (IT equipment inventory)
- **Purpose**: Browse company assets, filter by category, view featured asset, and open a detail dialog with assignee + status history + admin actions (return to stock / dispose).
- **Accessed by**: admin (local `const isAdmin = true` flag toggles "Add Asset" button, asset-card Return/Dispose icons, and dialog actions).
- **UI elements**:
  - `AssetHeader` — BackButton + "Assets" title + "Add Asset" pill button (plus icon, shown only when `showAddButton` is true) + a search bar (fake input — `Pressable` with search icon + placeholder text "Search assets...").
  - `AssetStats` — 3-up colored stat tiles: "47" Total Assets (📦 emoji, cream bg), "38" Assigned (💻 emoji, orange bg), "9" In Stock (📦 emoji, cream bg).
  - `CategoryFilter` — horizontal scrollable pill row with emoji + label: `All`, `Laptops 💻`, `Desktops 🖥️`, `Monitors 🖥️`, `Phones 📱`, `Other 📦`; active pill = black background.
  - `FeaturedAssetCard` — orange hero card labeled "Newly Added" with title "MacBook Pro 16\" - M3 Max", "AST-047 • $2,499", and "Assigned to: Sarah Kim".
  - `AssetCard` list (FlatList of 6 mock assets) — each card shows:
    - Top row: emoji tile (asset emoji), asset name (truncated), asset ID (e.g. "AST-001"), status chip ("✓ Assigned" in orange-tint or "○ In Stock" in gray), and a 3-step status flow indicator (dots + lines representing in_stock → assigned → returned states).
    - Middle row: serial number (hash icon), purchase date (calendar icon), purchase value (dollar-sign icon, formatted `$X,XXX.XX`), assigned date or "—" (refresh-cw icon).
    - Bottom row: assignee block (avatar initials in colored square, name + department; "• Inactive" tag if assignee not active) OR "Unassigned" text; admin-only action icons when assigned: Return icon (rotate-ccw, green) + Dispose icon (trash-2, red); for non-admin or unassigned: chevron-right.
    - "Employee inactive — consider reassignment" warning banner (yellow) shown when assignee is inactive.
  - `AssetDetailDialog` — full Dialog (opened when an `AssetCard` is pressed).
- **Data shown**: Assets (id, name, category, emoji, status, serial number, purchase date, purchase value, assigned date, assignee with name/initials/department/active flag, notes); stats (total/assigned/in-stock counts); featured asset (title, id, price, assignee).
- **Actions possible**: Tap "Add Asset" button (no `onAddAsset` handler in route — no-op). Tap a category pill (changes `activeCategory` state — list not actually filtered). Tap "Search assets..." bar (no-op). Tap an `AssetCard` → opens `AssetDetailDialog` with that asset. In dialog: tap "Return to Stock" or "Dispose" (admin-only; handlers not wired). On asset card: tap Return icon or Dispose icon (admin-only; `onReturn`/`onDispose` props exist but not wired in route). Back button → `router.back()`.
- **Input fields**: None (search bar is a fake pressable, no TextInput).
- **Modals/dialogs/bottom sheets**:
  - `AssetDetailDialog` — modal Dialog (maxHeight 85%) containing:
    - Asset emoji tile + asset name + asset ID.
    - Conditional yellow "Employee Inactive" warning banner (if assignee not active) — title "Employee Inactive" + body "{name} is no longer active. Consider reassigning this asset."
    - "Status Flow" section — 3-step horizontal flow: `in stock` → `assigned` → `returned`, with the current step highlighted in orange (check-circle) and others in gray (circle).
    - 2×2 grid of `DetailCell`s: Serial No. (hash icon), Purchase Value (dollar-sign icon, formatted), Purchased date (calendar icon), Assigned date or "Not assigned" (refresh-cw icon).
    - "Current Assignee" section (only if asset.assignee is non-null) — colored avatar square with initials, assignee name, department, and "• Inactive" tag if assignee not active.
    - "Notes / Condition" section — file-text icon + asset.notes text.
    - Admin-only action row (only when `isAdmin && asset.status === "assigned"`): "Return to Stock" button (green icon) + "Dispose" button (red outline).
- **Empty/error states**: "Employee inactive — consider reassignment" warning banner on asset cards with inactive assignees; same warning shown expanded inside the dialog.
- **Navigation entry points**: Dashboard quick actions, demo menu, offboarding screen (asset checklist).
- **Navigation exit points**: Back button → previous screen.
- **Notable code patterns**: `useState` for `activeCategory` ("All") and `selectedAsset` (Asset | null); `isDialogOpen` derived from `selectedAsset !== null`. `handleOpenChange(false)` resets `selectedAsset` to null (closes dialog). Hardcoded `const isAdmin = true` instead of `useRole()` — flag for multi-tenant work. Asset status type: `"in_stock" | "assigned" | "returned" | "disposed"`; Asset category: `"laptop" | "monitor" | "phone" | "tablet" | "other"`. Uses `heroui-native` `Dialog` + `Chip`; `withUniwind(Feather)` for icons. Mock data in `data.ts`: `ASSETS` (6), `ASSET_STATS` (3), `CATEGORIES` (6), `FEATURED_ASSET`. Status-flow indicator on each card is a manual render of dots + connecting bars driven by the asset's `status` field.

### `/(hr)/reports`

- **Module**: People Analytics / Reports
- **Purpose**: Display key HR metrics, department headcount breakdown, monthly attendance trend chart, and provide PDF export + share actions.
- **Accessed by**: hr / admin (no explicit role flag in this screen).
- **UI elements**:
  - Inline header — BackButton + "Reports" title + subtitle "People analytics at a glance".
  - `PeriodFilter` — horizontal scrollable pill row: `This Week`, `This Month`, `This Quarter`, `This Year`; active pill = black background.
  - Metric cards grid (wrap layout, 4 `MetricCard`s, each 156px wide) — each card shows: Colored circular icon tile (icon + bg color from data) · Label (e.g. "Total Headcount", "Attrition Rate", "Avg Attendance", "Cost/Employee") · Big value (e.g. "248", "3.2%", "94.2%", "$8,450") · Change indicator with up/down arrow + colored change text (green if positive, orange if negative); e.g. "+12 this month", "-0.8% from last quarter", "+2.1%", "+$320".
  - `DepartmentBreakdown` — surface card titled "Department Headcount" with 7 department rows; each row: department name (Engineering, Design, Marketing, Sales, HR, Finance, Operations) + count (68, 24, 32, 45, 18, 22, 39) + a `ProgressBar` filled to that department's percentage.
  - `AttendanceTrendChart` — surface card titled "Monthly Attendance Trend" with a `LineAreaChart` (294×120) showing 6 monthly data points (Oct–Mar) with attendance rates (91, 93, 88, 95, 94, 94); orange stroke + gradient fill, dots on each point, x-axis labels.
  - `ExportActions` — row of 2 buttons: "Export PDF" (black solid, file-text icon) + "Share" (surface with border, share-2 icon).
- **Data shown**: Metrics (id, label, value, change, isPositive, icon, iconBg, iconColor), departments (name, count, percentage, color), attendance trend (month, rate), periods list.
- **Actions possible**: Tap a period filter pill (changes `activePeriod` state — does not actually filter the metrics/charts; data is static). Tap "Export PDF" (no handler — no-op). Tap "Share" (no handler — no-op). Back button → `router.back()`.
- **Input fields**: None.
- **Modals/dialogs/bottom sheets**: None.
- **Empty/error states**: None.
- **Navigation entry points**: Dashboard quick actions, demo menu, advanced `(advanced)/advanced-analytics` screen (sibling feature).
- **Navigation exit points**: Back button → previous screen.
- **Notable code patterns**: `useState` for `activePeriod` ("This Month"); not actually applied to filtering. Mock data in `data.ts`: `PERIODS` (4), `METRICS` (4), `DEPARTMENTS` (7), `ATTENDANCE_TREND` (6 points); also exports `CHART_WIDTH`, `CHART_HEIGHT`, `scaleY`, `scaleStepX` helpers. Uses `LineAreaChart` and `ProgressBar` from `@/components/common/charts`. Change-arrow color uses `isPositive` (green if true, orange if false) — note `Cost/Employee`'s "+$320" is marked `isPositive: false` (treated as a cost increase = bad).

---

## Employee screens (`/(employee)/`)

### `/(employee)/_layout`

- **Module**: Navigation group (employee portal container)
- **Purpose**: Stack navigator that hosts all 5 employee self-service screens with hidden native headers (each screen renders its own custom `BackButton` header).
- **Accessed by**: employee / hr / admin (no role gating at layout level; `useRole()` lives downstream in screens).
- **Notable code patterns**: Trivial pass-through Stack layout identical in shape to `/(advanced)/_layout.tsx` and `/(settings)/_layout.tsx`.

### `/(employee)/documents`

- **Module**: Documents (employee document hub)
- **Purpose**: Lets an employee browse, search, filter, and download company/personal documents and see recent document activity.
- **Accessed by**: employee.
- **UI elements**:
  - `DocumentsHeader` — BackButton + "Documents" title + accent Upload button (calls `onUploadPress`, currently no-op).
  - `SearchBar` — full-width text input with search icon, placeholder "Search documents…".
  - `FilterTabs` — horizontally-scrollable pill tabs (All, Policies, Contracts, Certificates, My Files).
  - `StorageCard` — dark (`#0E0F0C`) card showing "4.2 GB / 10 GB" used, `ProgressBar` at 42%, "Manage" link, breakdown chips (PDFs 2.1GB, Docs 1.4GB, Images 0.7GB).
  - `DocumentsList` — vertical list of 6 `DocumentCard` items.
  - `DocumentCard` — left icon (colored square), title + meta (PDF · size · date), right badge (Required/Template/Updated/Signed/Private/Verified) + Download pressable + More-vertical pressable.
  - `RecentActivity` — surface card listing 3 timeline items (upload/update/sign) with Feather icons + relative timestamps + `Separator` dividers.
- **Data shown**: 6 mock `DocumentItem`s (Employee Handbook, NDA Template, 2026 Benefits Guide, Employment Contract, Passport Scan, AWS Certification), 3 `ActivityEntry`s, `STORAGE_USAGE` aggregate.
- **Actions possible**: back, upload (no-op), search by text, switch filter tab, download a document (no-op), open more menu (no-op).
- **Input fields**: `searchQuery` — TextInput — no validation.
- **Modals/dialogs/bottom sheets**: None implemented (upload/more handlers are empty stubs).
- **Empty/error states**: None rendered; list always shows full mock data regardless of filter/search state (filter is captured in state but not applied).
- **Navigation entry points**: Dashboard quick action, demo menu.
- **Navigation exit points**: `router.back()` only.
- **Notable code patterns**: `useState` for `activeTab` + `searchQuery`; mock data in `data.ts`; `useThemeColor` for theming; `withUniwind(Feather)` icon styling; `heroui-native` `Tabs` primitive used by `FilterTabs`.

### `/(employee)/wellness`

- **Module**: Wellness
- **Purpose**: Daily mood check-in + wellness score, streaks, challenges, mood-trend chart, achievements and resources.
- **Accessed by**: employee.
- **UI elements**:
  - `WellnessHeader` — BackButton + "Good Morning ✨" eyebrow + "Wellness Hub" title + orange feather icon avatar.
  - `MoodCheckInCard` — orange/yellow stateful card.
    - Pre-check-in state: sun icon, "How are you feeling today?" prompt, 5 emoji Pressables (🤩 Amazing=5, 😊 Good=4, 😐 Okay=3, 😔 Low=2, 😤 Stressed=1).
    - Post-check-in state: green card, "Checked In Today!" badge, large emoji + mood-specific message from `getMoodMessage()`.
  - `WellnessScoreCard` — `ProgressRing` (size 100, strokeWidth 8) showing score 78/100 with label "Doing Well" (color tier via `getScoreColor`: ≥80 green / ≥60 amber / else red).
  - `StreakCard` — orange card with thermometer icon, "12" day streak, "Personal best: 18 days".
  - `ActiveChallenges` — section header with "View All ›" link + list of 4 `ChallengeCard`s.
  - `ChallengeCard` — pressable card: icon, title, progress %, `ProgressBar`, current/target/unit line; when active, expands to show "X to go!" + "On Track 🎯" pill.
  - `MoodTrendChartCard` — `LineAreaChart` (280×120) of weekly mood history with "This Week" badge + "Average: Good 😊" legend.
  - `AchievementsSection` — grid of 6 `BadgeItem`s in 3 columns (earned badges solid, unearned at 50% opacity with lock icon + date).
  - `ResourcesSection` — 2-column grid of 4 `ResourceCard`s (Mental Health Support, EAP, Meditation Resources, Fitness Subsidies) each with "Learn More ›".
  - `EncouragingFooter` — pill banner "Remember: Your well-being matters! 💜".
- **Data shown**: `MOOD_OPTIONS` (5 options), `CHALLENGES` (4: 10K Steps, Mindfulness Minutes, Hydration, Sleep Goal), `RESOURCES` (4), `WELLNESS_BADGES` (6, 3 earned), `MOOD_HISTORY` (7 days, last day null), `WELLNESS_SCORE`=78, `STREAK_DAYS`=12, `PERSONAL_BEST_STREAK`=18.
- **Actions possible**: back, select mood (sets `selectedMood` + `checkedInToday=true`), tap a challenge to expand/collapse its "On Track" detail.
- **Input fields**: None (emoji tap is the only input).
- **Modals/dialogs/bottom sheets**: None.
- **Empty/error states**: None.
- **Navigation entry points**: Dashboard WellbeingCard quick link, demo menu.
- **Navigation exit points**: `router.back()`.
- **Notable code patterns**: Mood-check-in flow uses two-state rendering (`checkedInToday` boolean toggles UI completely); challenge expansion uses single-select `activeChallengeId: number | null`; mock data in `data.ts`; uses `ProgressRing` + `LineAreaChart` from `@/components/common/charts`.

### `/(employee)/recognition`

- **Module**: Recognition (peer-to-peer praise)
- **Purpose**: Kudos feed, leaderboard, badges collection, and rewards redemption center with a 4-tab interface and a floating "Give Recognition" FAB.
- **Accessed by**: employee (also visible to hr/admin in demo).
- **UI elements**:
  - `RecognitionHeader` — BackButton + "Recognition 🏆" title + subtitle "Celebrate amazing work!" + LinearGradient pill showing `MY_STATS.pointsThisMonth` (=320) with star icon.
  - `StatsGrid` — 2×2 grid of 4 `StatCard`s: Points This Month (320), Received (8), Given (12), Rank (#7 dark-variant card).
  - `RecognitionTabs` — segmented control with 4 tabs (Feed/Badges/Rewards/Top 10), each tab has Feather icon + label.
  - **Feed tab** (`FeedTab`): "Recent Celebrations" header + 5 `RecognitionCard`s + "Load more celebrations" Pressable. `RecognitionCard` — `RecognitionAvatar` (LinearGradient initials), "X praised Y" text + timeAgo, type pill (Star Player 🌟 / Go-Getter 🚀 / Team Hero 💪 / Problem Solver 🎯 / Culture Champion ❤️), message body, reactions row (emoji + count), points chip (+N), heart like Pressable (toggles red/gray with count).
  - **Leaderboard tab** (`LeaderboardTab`): "Monthly Champions" header + `LeaderboardPodium` (1st gold with 👑, 2nd silver, 3rd bronze) + 7 `LeaderboardRow`s (rank #N, avatar, name, "X given · Y received", points with star).
  - **Badges tab** (`BadgesTab`): "My Badges" header + "X of Y earned" subtitle + 2-column grid of 10 `BadgeCard`s. `BadgeCard` — emoji icon, name, description, earned date pill (if earned) or dashed border + lock icon (if not earned).
  - **Rewards tab** (`RewardsTab`): "Redeem Points" header + "320 points available" + category filter pills (All, Gift Cards, Experiences, Perks, Development, Tech) + list of 9 `RewardCard`s. `RewardCard` — icon, name, description, point cost with star, Redeem/Sold Out button (Premium category gets gold icon background; "Sold Out" if `available=false` for the gaming console).
  - `GiveRecognitionFab` — bottom-right floating `LinearGradient` orange FAB with `+` icon (calls empty `onPress`).
- **Data shown**: `MY_STATS` (320 pts, 8 received, 12 given, rank 7), `RECOGNITIONS` (5 feed cards), `BADGES` (10, 6 earned), `REWARDS` (9 items across 6 categories, 1 sold out), `LEADERBOARD` (10 entries), `RECOGNITION_TYPES` (5 type configs), `EMPLOYEE_LIST` (10 people, currently unused on this screen).
- **Actions possible**: back, switch tabs, like/unlike feed cards (toggle `likedIds` Set), filter rewards by category, redeem reward (no-op), give recognition (FAB no-op).
- **Input fields**: None.
- **Modals/dialogs/bottom sheets**: None implemented (FAB handler is empty).
- **Empty/error states**: None.
- **Navigation entry points**: Dashboard RecognitionPreviewCard, demo menu.
- **Navigation exit points**: `router.back()`.
- **Notable code patterns**: 4-tab `useState<RecognitionTabId>`; `likedIds: Set<number>` initialized with `[2, 4]` pre-liked; `rewardsCategory` state for filter; mock data in `data.ts`; `LinearGradient` from `expo-linear-gradient` used for header badge, FAB, podium, and avatars; `RecognitionAvatar` is a reusable LinearGradient initials avatar.

### `/(employee)/time-off`

- **Module**: Time Off (employee leave self-service)
- **Purpose**: Employee view of leave balances, a personal month calendar, who on the team is away, and upcoming public holidays — *distinct from `(tabs)/calendar.tsx` which is the manager/team calendar*.
- **Accessed by**: employee.
- **UI elements**:
  - `TimeOffHeader` — BackButton + "Time Off" title + "Request & manage leave" subtitle + dark "Request" button (plus icon).
  - `TimeOffBalanceGrid` — 2-column grid of 4 `BalanceCard`s. `BalanceCard` — colored icon tile + label + remaining-days count (Vacation 12, Personal 3, Sick Leave 10, Remote Work ∞ for unlimited).
  - `TimeOffCalendar` — surface card with prev/next month Pressables, "March 2025" label, weekday header (Sun-Sat), 6-week day grid; today (day 14) highlighted dark with white text, days with events (5,12,15,18,25) get an accent dot.
  - `TeamAwayList` — "Team Away" header + "View all" link + 4 `TeamAwayCard`s. `TeamAwayCard` — colored initials avatar + member name + date range + leave-type pill (Vacation/Sick/Personal/Remote).
  - `UpcomingHolidays` — "Upcoming Holidays" header + dark card listing 3 holidays (St. Patrick's Day Mon Mar 17, Good Friday Apr 18, Memorial Day May 26) separated by white dividers.
- **Data shown**: `TIME_OFF_TYPES` (4 categories), `TEAM_TIME_OFF` (4 members), `UPCOMING_HOLIDAYS` (3 holidays), calendar days from `generateCalendarDays()` (35 cells: 6 empty + 31 days + 4 spillover).
- **Actions possible**: back, request time off (no-op), navigate prev/next month (updates `currentDate` state), view all team away (no-op).
- **Input fields**: None.
- **Modals/dialogs/bottom sheets**: None (Request button is a no-op stub).
- **Empty/error states**: None.
- **Navigation entry points**: Dashboard quick link, demo menu, self-service "Apply Leave" CTA (likely).
- **Navigation exit points**: `router.back()`.
- **Notable code patterns**: `useMemo` for `generateCalendarDays()`; `useState(new Date(2025, 2, 14))` for `currentDate`; `BalanceCard` distinguishes `remaining === -1` (renders "∞"); mock data in `data.ts`; this is the *employee self-service* variant — no approval workflow UI unlike `(tabs)/calendar.tsx` which has `PendingApprovals` + `QuickApplyForm`.

### `/(employee)/self-service`

- **Module**: Employee Self-Service dashboard
- **Purpose**: Single-page employee hub with quick stats, weekly attendance chart, leave balances, recent payslips, and quick action shortcuts.
- **Accessed by**: employee.
- **UI elements**:
  - `SelfServiceHeader` — BackButton + black initials avatar (JD) + "Hey, James" greeting + "Here's your overview" subtitle + bell button (with red unread dot).
  - `QuickStatsRow` — 3 `StatCard`s in a row: Days Present 18/22 (check-square), This Month 156h (clock), Leave Left 12 days (send, accent color).
  - `AttendanceChart` — surface card "My Attendance" + "View Details" link + "This Week" subtitle + row of 5 `AttendanceBar`s. `AttendanceBar` — vertical bar with height proportional to percentage; today (Wed 100%) is orange (`#FF5A1F`), other days dark; future days (Fri) show dashed border placeholder.
  - `LeaveBalanceCard` — surface card "Leave Balance" + "Apply Leave" link + 3 `LeaveBalanceItem`s in a row. `LeaveBalanceItem` — leave type + "X / Y days" label + horizontal progress bar (Casual 5/15, Sick 2/10, Paid 18/21).
  - `PayslipsCard` — surface card "Recent Payslips" + "See All" link + 3 `PayslipRow`s. `PayslipRow` — month label + amount + chevron-right (March $8,450, February $8,200, January $7,950).
  - `QuickActionsGrid` — 2-column grid of 4 `QuickActionButton`s. `QuickActionButton` — icon tile + label; the 4th (Team Directory) uses accent orange background and white text, others are surface-toned.
- **Data shown**: `EMPLOYEE_PROFILE` (James / JD), `QUICK_STATS` (3 stats), `ATTENDANCE_DATA` (5 weekdays Mon-Fri), `LEAVE_BALANCES` (3 types), `RECENT_PAYSLIPS` (3), `QUICK_ACTIONS` (4: Request Leave, Update Info, My Documents, Team Directory).
- **Actions possible**: back, press bell (no-op), view attendance details (no-op), apply leave (no-op), see all payslips (no-op), tap any quick action (currently all no-op stubs).
- **Input fields**: None.
- **Modals/dialogs/bottom sheets**: None.
- **Empty/error states**: None.
- **Navigation entry points**: Demo menu, dashboard shortcuts.
- **Navigation exit points**: `router.back()`; quick-action shortcuts intended to deep-link to `/(employee)/time-off`, `/(employee)/documents`, etc. but handlers are empty.
- **Notable code patterns**: `useRouter` + `useSafeAreaInsets`; mock data in `data.ts`; `StatCard` variant with colored value text; `AttendanceBar` shows today/future/past with three different visual treatments.

---

## Advanced screens (`/(advanced)/`)

### `/(advanced)/_layout`

- **Module**: Navigation group (advanced HR features container)
- **Purpose**: Stack navigator for 11 advanced-feature screens (org chart, expenses, shifts, goals/OKRs, helpdesk, travel, offboarding, surveys, benefits, skills marketplace, advanced analytics).
- **Accessed by**: hr / admin (most screens are manager-facing).
- **Notable code patterns**: Shared `AdvancedHeader` and `AddFab` in `components/screens/advanced/_shared/` reused by 9 of 11 screens.

### `/(advanced)/org-chart`

- **Module**: Organization Chart
- **Purpose**: View the company org structure as either a tree hierarchy or a flat department list, plus department-level stats.
- **Accessed by**: hr / admin.
- **UI elements**:
  - `AdvancedHeader` (title "Organization", subtitle "Company Structure", default avatar "AR" + bell with red dot).
  - `ViewToggle` — segmented control: Hierarchy (share-2 icon, accent bg when active) | List (list icon).
  - **Hierarchy view** (`OrgTreeCard`): CEO `OrgNode` at top (dark card, accent avatar, "Sarah Johnson · CEO · 64 members") · vertical connector + horizontal bar · 4 department clusters, each with: short connector → department head `OrgNode` (white card) → connector → list of `MemberNode`s (compact rows with avatar + name + title).
  - **List view** (`DepartmentListView`): 4 `Card`s, each showing department name + head name/title + "N members" pill + 2-column grid of compact `OrgNode`s for members.
  - `DepartmentStats` — "Department Stats" header + 2-column grid of 4 `StatsCard`s (Total Depts 8 🏢, Total Managers 12 👔, Avg Team Size 8 👥, Open Positions 5 ✨).
- **Data shown**: `orgData` (CEO + 4 departments: Engineering 24, HR 12, Finance 10, Marketing 18, with 2-3 members each), `statsData` (4 metrics).
- **Actions possible**: back, toggle hierarchy/list view, tap any `OrgNode`/`MemberNode` (no-op `onPress`).
- **Input fields**: None.
- **Modals/dialogs/bottom sheets**: None.
- **Empty/error states**: None.
- **Navigation entry points**: Demo menu, dashboard org widget.
- **Navigation exit points**: `router.back()`.
- **Notable code patterns**: `useState<"hierarchy" | "list">` view mode; `OrgNode` accepts `isCEO` and `isCompact` props for size variants; `OrgAvatar` handles light-vs-dark background detection; no FAB on this screen.

### `/(advanced)/expenses`

- **Module**: Expense Management
- **Purpose**: Submit and track expense claims with summary cards, tab filtering, and a claims list with a "new expense" FAB.
- **Accessed by**: employee / hr (tab "Team Claims" implies manager view).
- **UI elements**:
  - `AdvancedHeader` (title "Expenses", subtitle "Manage claims & reimbursements").
  - `ExpenseSummary` — "Expense Overview" header + 2×2 grid of 4 `SummaryCard`s with colored accent bars: Pending $2,450 (3 claims, orange accent) · Approved $8,320 (12 claims, green accent) · Rejected $340 (1 claim, gray accent) · This Month $4,280 ("spent", black accent).
  - `ExpenseTabStrip` — underline-style tab strip: My Claims | Team Claims | All.
  - `ExpenseList` header — "Recent claims" + "View all" link (list itself is rendered as FlatList items below).
  - `ExpenseClaimCard` (rendered per FlatList item) — category icon tile (Travel/Meals/Office/Equipment colors), merchant name + amount, "category · date" subtitle, status pill (Pending/Approved/Rejected), dashed-border paperclip attachment box on right.
  - `AddFab` — bottom-right dark "+" FAB.
- **Data shown**: `summaryData` (4 totals), `expenseClaims` (6 claims: United Airlines, Italian Place, Staples, Apple Store, Hilton, Starbucks), `expenseTabs` (3 tabs).
- **Actions possible**: back, switch tabs (state captured but does not filter the FlatList), tap claim (no-op), tap FAB (no-op).
- **Input fields**: None.
- **Modals/dialogs/bottom sheets**: None.
- **Empty/error states**: None.
- **Navigation entry points**: Demo menu, dashboard.
- **Navigation exit points**: `router.back()`.
- **Notable code patterns**: `FlatList` with `ListHeaderComponent` for everything above the cards and `renderItem` for the cards themselves; `getCategoryIconStyle()` and `getStatusStyle()` color-mapping helpers; tab selection doesn't actually filter the list (visual only); mock data in `data.ts`.

### `/(advanced)/shifts`

- **Module**: Shift Scheduling
- **Purpose**: Weekly shift schedule with mini calendar, legend, day-filterable shift list, and shift-management quick actions.
- **Accessed by**: hr / admin (shift manager).
- **UI elements**:
  - `AdvancedHeader` (title "Schedules", subtitle "March 2025 · Week 12", titleSize 17).
  - `WeekNavigator` — surface card with prev/next chevrons, "Mar 17 – Mar 23" + "Week 12, 2025" subtitle, plus a separate "Today" pill button below.
  - `MiniCalendarGrid` — surface card with 7 day cells (Mon 17 … Sun 23); today (Wed 19) is solid accent orange with white text; selected day gets surface-secondary background; days with shifts show two colored dots (orange + cream).
  - `ShiftLegend` — centered row: Morning 6AM-2PM (orange), Afternoon 2PM-10PM (cream), Night 10PM-6AM (purple), Off (gray).
  - `ShiftList` — day title (e.g. "Wednesday, Mar 19") + "5 shifts scheduled" + "5 staff" pill + `ShiftFilter` Select dropdown ("All Shifts" / Morning / Afternoon / Night) + list of `ShiftCard`s. `ShiftCard` — clock icon + start/end times on left; center: colored avatar (initials), employee name, department, location (map-pin); right: shift-type colored pill (Morning=orange, Afternoon=cream, Night=purple).
  - `QuickActionsBar` — 3 buttons: orange "Add Shift" (plus), surface "Copy Week" (calendar), surface "Swap" (users).
- **Data shown**: `weekDays` (7 days; Wed is today, Mon/Tue/Wed/Thu have shifts), `shiftsData` (5 shifts: Sarah Kim Morning Engineering Bldg A, Mike Chen Morning Design, Emma Wilson Afternoon Marketing Bldg B, James Lee Afternoon Sales, Lisa Park Night Operations Warehouse), `shiftLegend` (4 entries).
- **Actions possible**: back, prev/next week (no-op), tap "Today" (no-op), select day in mini calendar (updates `selectedDayIndex`), filter shifts by type via Select dropdown (filters `filteredShifts` via `useMemo`), add shift / copy week / swap (all no-op stubs).
- **Input fields**: `ShiftFilter` Select (All Shifts / Morning / Afternoon / Night).
- **Modals/dialogs/bottom sheets**: None.
- **Empty/error states**: When filter matches no shifts, `ShiftList` renders "No shifts match this filter" centered message in a surface card.
- **Navigation entry points**: Demo menu, dashboard.
- **Navigation exit points**: `router.back()`.
- **Notable code patterns**: `useState(2)` for `selectedDayIndex` (defaults to Wed); `useState("all")` + `useMemo` for shift filtering; `getAvatarColor()` and `getAvatarTextColor()` switch on initials (SK, MC, EW, JL, LP); `heroui-native` `Select` primitive for filter; mock data in `data.ts`.

### `/(advanced)/goals-okr`

- **Module**: Goals & OKRs
- **Purpose**: Q1 OKR tracking with progress ring, manager-mode toggle (enables KR star-rating), tab filter, and goal cards; FAB to add new goal.
- **Accessed by**: employee (self goals) and hr/manager (manager mode for rating KRs).
- **UI elements**:
  - `AdvancedHeader` (title "Goals & OKRs", subtitle "Q1 2025 Progress", titleSize 20).
  - `ProgressOverviewCard` — LinearGradient dark card with `ProgressRing` 72%, "8 of 11 goals on track" stat, Q1 2025 quarter selector pill (chevron-down).
  - `ManagerModeToggle` — `ControlField` with `Switch`:
    - OFF state: white card, eye icon, "Enable Manager Mode", subtitle "View team goals and rate KRs".
    - ON state: orange card, eye-off icon, "Manager Mode: ON", "RATE KRs" badge, subtitle "Tap to exit manager view".
  - `ManagerInfoBanner` — only visible when `isManagerView=true`: orange-tinted banner, star icon, "Manager Rating Mode Active", "rate each KR 1-5 stars. Final rating is weighted average".
  - `GoalsTabBar` — segmented control: My Goals (target) | Team Goals (users) | Company OKRs (award).
  - `GoalsList` — section title varies by tab ("My Active Goals" / "Team Objectives" / "Company OKRs") + "View all" link + list of `GoalCard`s. `GoalCard` — title + description + status pill (Pending/In Progress/Rated/Closed), optional Final Rating banner (award icon + "X.X / 5.0"), "Key Results" header + "Weights: X/100%" indicator, list of `KeyResultItem`s, disabled `Slider` showing progress %, footer: owner avatar + name + due-date with clock icon. `KeyResultItem` — weight pill (e.g. "35%"), KR title + description; when manager mode on: "Rating:" label + `StarRating` 1-5 stars + numeric rating value. `StarRating` — 5 SVG `Path` stars (filled orange if `value >= star`, else outlined gray), pressable per star.
  - `AddFab` — orange "+" FAB.
- **Data shown**: `goalsData` (4 goals: Improve Employee Engagement 75% In Progress [3 KRs rated 4/3/5, final 4.05], Reduce Turnover Rate 45% In Progress [2 KRs unrated], Complete Compliance Training 100% Rated [3 KRs rated 5/4/5, final 4.65], Launch New Product Line 60% In Progress [3 KRs unrated]), `goalTabs` (3 tabs).
- **Actions possible**: back, change tab, toggle manager mode, rate each KR 1-5 stars (calls `handleRateChange`), tap quarter selector (no-op), tap FAB (no-op).
- **Input fields**: 5-star `StarRating` per KR (only visible in manager mode).
- **Modals/dialogs/bottom sheets**: None.
- **Empty/error states**: None.
- **Navigation entry points**: Demo menu, dashboard, performance.tsx (similar pattern).
- **Navigation exit points**: `router.back()`.
- **Notable code patterns**: `useState(false)` for `isManagerView`; `useState<Goal[]>(goalsData)` to allow in-place KR rating; `handleRateChange(goalId, krIndex, rating)` recomputes `finalRating` as weighted average once all KRs rated: `Σ(kr.rating × kr.weight) / 100`; `getStatusStyle()` and `getProgressColor()` color helpers; mirrors `performance.tsx`'s `ManagerToggle` pattern; mock data in `data.ts`.

### `/(advanced)/helpdesk`

- **Module**: Help Desk / Ticketing
- **Purpose**: Browse and manage support tickets with search, dual-pill filters, stat row, ticket list, and "new ticket" FAB.
- **Accessed by**: employee (raise tickets) / hr / IT (resolve tickets).
- **UI elements**:
  - `AdvancedHeader` (title "Help Desk", subtitle "Support & Tickets").
  - `StatsRow` — 2×2 grid of 4 stat cards (icon tile + value + label): Open 12 (orange), In Progress 8 (amber), Resolved Today 5 (green), Avg Response 2.4h (purple).
  - `SearchAndFilter` — search TextInput ("Search tickets…") + filter icon button.
  - `FilterPills` — two horizontal `Tabs.ScrollView` rows:
    - Top row: All / IT / HR / Facilities / Payroll (round pills, dark when selected).
    - Bottom row: IT Support (monitor) / HR Questions (user) / Payroll (dollar-sign) / Facilities (briefcase) / Other (more-horizontal) — larger pills with icon + label.
  - `TicketsList` header — "Recent Tickets" + "View All" link.
  - `TicketCard` (FlatList item) — priority colored left-border + colored dot, ticket ID (TK-1024), timeAgo, subject, category chip + status chip (Open/In Progress/Resolved/Closed), assignee avatar (initials), chevron-right.
  - `AddFab` — orange "+" FAB.
- **Data shown**: `statsData` (4 stats), `tickets` (6 tickets: TK-1024 VPN access high/Open, TK-1023 salary discrepancy medium/In Progress, TK-1022 new monitor low/Open, TK-1021 leave inquiry medium/Resolved, TK-1020 email signature low/In Progress, TK-1019 benefits enrollment medium/Open), `filterOptions` (5), `categories` (5).
- **Actions possible**: back, search (state captured but doesn't filter the list), open filter sheet (no-op), switch filter pill, switch category pill, tap ticket (no-op), tap FAB (no-op).
- **Input fields**: Search TextInput — no validation.
- **Modals/dialogs/bottom sheets**: None.
- **Empty/error states**: None.
- **Navigation entry points**: Dashboard HelpdeskPreviewCard, demo menu.
- **Navigation exit points**: `router.back()`.
- **Notable code patterns**: `FlatList` with `ListHeaderComponent` (everything above cards) + `renderItem` for cards; `priorityColors` and `statusStyles` mapping objects; `getAvatarTextColor()` switches on background color; filter state is captured in `useState` for both filter and category but the visible ticket list is not actually filtered; mock data in `data.ts`.

### `/(advanced)/travel`

- **Module**: Travel Management
- **Purpose**: Business-trip planning with budget overview, tab-filtered trips list, new-request dialog, and quick actions.
- **Accessed by**: employee / hr (To Approve tab is manager-facing).
- **UI elements**:
  - `AdvancedHeader` (title "Travel", subtitle "Business trips & bookings", titleSize 22).
  - `BudgetOverviewCard` — dark LinearGradient card: "Q1 2025 Travel Budget" eyebrow, "$45,000" big value, send icon tile; progress bar "Spent: $28,450" 63%; footer "Remaining $16,550" + "Trips This Quarter 6 trips".
  - `TravelTabs` — segmented control: Upcoming | Past | To Approve (with orange count badge "3").
  - `TripsList` — list of `TripCard`s, or empty state. `TripCard` — title, flag emoji + destination + "· purpose", `StatusBadge` (Confirmed with check / Pending Approval with clock / Completed / Cancelled), date range with calendar icon, separator, cost (dollar-sign + amount), `BookingIcons` row (✈️🏨🚗 with opacity 0.3 if missing).
  - `QuickActions` — orange "New Request" (plus) + surface "Policy" (file-text).
  - `NewRequestDialog` — modal `Dialog` with: "New Travel Request" title + "Fill out the details below…" description · Trip Title `TextField` (placeholder "e.g. SF Client Presentation") · Destination `TextField` (placeholder "e.g. San Francisco") · Purpose `Select` (Client Meeting / Conference / Training / Team Offsite / Other) · Start Date + End Date `TextField`s side-by-side (placeholder MM/DD/YYYY) · Cancel + Submit Request buttons.
- **Data shown**: `tripData` (6 trips: SF Client Presentation Confirmed $2,800, Tech Conference Pending $1,500, Team Offsite Q1 Completed $8,200, Training Workshop Confirmed $1,200, Partner Meeting Pending $950, Industry Summit Cancelled $1,800), `travelTabs` (3 tabs), budget summary (default props), `purposeOptions` (5).
- **Actions possible**: back, switch tabs (filters `TripsList` by status), tap a trip (no-op), open dialog via "New Request", fill form, submit/cancel.
- **Input fields**: Trip Title (text, no validation), Destination (text, no validation), Purpose (Select), Start Date (text MM/DD/YYYY, no validation), End Date (text MM/DD/YYYY, no validation).
- **Modals/dialogs/bottom sheets**: `NewRequestDialog` — full form described above; uses `heroui-native` `Dialog` + `Dialog.Portal` + `Dialog.Content`.
- **Empty/error states**: `TripsList` renders "No trips found" with send icon when filtered list is empty (e.g. "To Approve" tab has 2 trips, not 3 as the badge says, so this state is reachable when filter returns []).
- **Navigation entry points**: Demo menu, dashboard.
- **Navigation exit points**: `router.back()`.
- **Notable code patterns**: `useState<TravelTabId>("upcoming")`; `useState(false)` for `dialogOpen`; `filterTripsByTab()` switches on tab id and filters by status array; `getTripStatusBg()` for badge background; **this is the only screen in the 18-screen batch with a real modal form**; mock data in `data.ts`.

### `/(advanced)/offboarding`

- **Module**: Offboarding (employee exit management)
- **Purpose**: Track an exiting employee through a 7-stage pipeline, manage asset returns, schedule exit interviews, and process the final offboarding.
- **Accessed by**: hr / admin.
- **UI elements**:
  - `Header` — BackButton + "Offboarding" title + "Employee exit management" subtitle + bell + avatar "AR".
  - `ActiveOffboardingsCard` — surface card: orange "user-x" icon tile + "3 employees in offboarding process" + list of 3 employees (James Wilson 12 days left highlighted in orange, Emily Chen 5 days left, Michael Brown 18 days left).
  - `CurrentEmployeeCard` — dark LinearGradient card: orange initials avatar (JW) + "James Wilson" + "Senior Developer · Engineering" + "Last Day: March 28, 2025 · Reason: New opportunity" + orange "12 days left" badge.
  - `OffboardingPipeline` — surface card "Offboarding Pipeline" + clipboard icon; 7 vertical steps connected by colored connectors with status dots: (1) Resignation Received — completed (green check) · (2) Exit Interview Scheduled — current (orange dot + "In Progress" label) · (3) Knowledge Transfer — pending · (4) Asset Return — pending · (5) Access Revocation — pending · (6) Final Payroll — pending · (7) Offboarding Complete — pending.
  - `AssetChecklist` — surface card "Asset Return Checklist" + package icon; 5 `Checkbox` rows (Laptop MacBook Pro 14", Monitor 27" Dell, Security Badge, Credit Card Corporate, Documents Confidential); footer "Progress: 0 of 5 returned".
  - `ExitInterviewCard` — surface card: green video icon tile + "Exit Interview" + "With Alex Rivera (HR Manager)"; date row "March 26, 2025 at 2:00 PM"; two buttons: surface "Reschedule" (calendar icon) + dark "Start Interview" (video icon).
  - `ActionButtons` — surface-bordered "View Full Checklist" row (clipboard + arrow-right) + dark "Process Offboarding" button (user-x icon, with shadow).
- **Data shown**: `ACTIVE_OFFBOARDINGS` (3 employees), `CURRENT_EMPLOYEE` (James Wilson, 12 days left, "New opportunity"), `PIPELINE_STEPS` (7 steps), `ASSET_ITEMS` (5 assets).
- **Actions possible**: back, tap bell (no-op), toggle any asset checkbox (updates `items` state and "X of 5 returned" counter), reschedule exit interview (no-op), start interview (no-op), view full checklist (no-op), process offboarding (no-op).
- **Input fields**: 5 `Checkbox` toggles in `AssetChecklist` (controlled by local `useState`).
- **Modals/dialogs/bottom sheets**: None.
- **Empty/error states**: None.
- **Navigation entry points**: Demo menu, dashboard.
- **Navigation exit points**: `router.back()`.
- **Notable code patterns**: `useState(initialItems)` in `AssetChecklist` for interactive checkbox toggling (only stateful sub-component on this screen); `PipelineStatus` type = `"completed" | "current" | "pending"` drives indicator color (green/orange/gray) and connector color; mock data in `data.ts` + `types.ts`.

### `/(advanced)/surveys`

- **Module**: Surveys & Engagement
- **Purpose**: Display eNPS engagement score, list active surveys, show recent survey results, and a daily quick poll.
- **Accessed by**: hr / admin (manager view) and employee (taking surveys).
- **UI elements**:
  - `Header` — BackButton + "Surveys" title + "Feedback & Insights" subtitle + bell + dark avatar "AR".
  - `EngagementScoreCard` — dark LinearGradient card: "Employee Net Promoter Score" eyebrow, "+42" big number, green "trending-up +8 from last quarter" trend, "87% participation (216/248)" with users icon, half-circle `NPSGauge` SVG showing score on a -100 to +100 scale (green tier since ≥20).
  - `ActiveSurveysSection` — "Active Surveys" header + "Create New" button (plus icon); 2 `SurveyCard`s. `SurveyCard` — category eyebrow (Engagement/Pulse), title, description, `StatusBadge` (In Progress green / Urgent orange / Completed / Draft), "Response Rate" + `ProgressBar` (68% green / 45% orange), "Ends in X days" with clock, "Take Survey" dark button.
  - `RecentResultsSection` — "Recent Results" header + 2 result cards: Annual Benefits Review (Feb 28): green check-circle "Completed", `MiniBarChart` of 5 monthly bars, "92% Satisfaction" big green number · Manager Effectiveness 360° (Feb 15): green "Completed", `StarRating` 4.2/5 row, "4.2/5 Average Rating · 48 participants". Each card has a "View Report"/"View Results" Pressable with chevron-right.
  - `QuickPollSection` — surface card with orange left-border: clipboard icon tile + "Quick Poll of the Day" eyebrow, question "How would you rate this week's all-hands meeting?", 3 `RadioGroup.Item`s each with emoji (🟢 Great / 🟡 Okay / 🔴 Needs Work) + label + vote count + `ProgressBar` (52% / 33% / 15%), footer "171 responses".
- **Data shown**: `NPS_SCORE`=42, `NPS_TREND`="+8 from last quarter", `NPS_PARTICIPATION`="87% participation (216/248)", `ACTIVE_SURVEYS` (2: Q1 Engagement Survey in-progress 68%, Pulse Check Work-Life Balance urgent 45%), `RECENT_RESULTS` (2: Annual Benefits Review with chartData + 92% satisfaction, Manager Effectiveness with rating 4.2/5 maxRating 5 + 48 participants), `QUICK_POLL` (3 options: Great 89 votes 52%, Okay 56 votes 33%, Needs Work 26 votes 15%; 171 total).
- **Actions possible**: back, tap bell (no-op), create new survey (no-op), take a survey (no-op), view report/results (no-op), select a poll option (updates `selected` state in `QuickPollSection`).
- **Input fields**: `RadioGroup` poll selection in `QuickPollSection`.
- **Modals/dialogs/bottom sheets**: None.
- **Empty/error states**: None.
- **Navigation entry points**: Demo menu, dashboard.
- **Navigation exit points**: `router.back()`.
- **Notable code patterns**: `useState<string | undefined>` in `QuickPollSection` for poll selection; `NPSGauge` is a custom SVG arc with `strokeDasharray` proportional to (score+100)/200*100; `MiniBarChart` uses `BarChart` from common/charts; `StarRating` in RecentResultsSection is a local readonly variant (5 Feather "star" icons filled vs outlined); mock data in `data.ts` + `types.ts`.

### `/(advanced)/benefits`

- **Module**: Benefits
- **Purpose**: Open-enrollment banner, coverage preferences, list of enrolled benefits, dependents CRUD, quick actions, and upcoming benefit-related dates.
- **Accessed by**: employee (own benefits) and hr (admin view).
- **UI elements**:
  - `Header` — BackButton + "Benefits" title + "Your benefits hub" subtitle + bell + avatar "AR".
  - `EnrollmentBanner` — orange LinearGradient card: gift icon + "Open Enrollment" eyebrow, "Nov 1-30, 2025" title, "Review and update your coverage" subtitle, dark "Enroll Now" button.
  - `CoveragePreferences` — surface card "Coverage Preferences" (sliders icon): `ControlField` with `Switch` for "Auto-renew coverage" (default ON) + "Continue benefits into next year" description · Plan Year `Select` (2025/2024/2023, defaults to 2025) + "Currently enrolled period" subtitle.
  - `MyBenefitsSection` — "My Benefits" header + "6 active enrollments" subtitle + "View All" link; 3 rows × 2 columns of `BenefitCard`s. `BenefitCard` — icon tile, name (Health Insurance / Dental Coverage / Vision Plan / 401(k) Retirement / Life Insurance / PTO/Leave), plan (PPO Platinum / Comprehensive / Basic Vision / 6% match / 2x Salary / 25 days/year), status pill (Enrolled green / Auto-enrolled gray), cost ($180/mo, $25/mo, $12/mo, $500/mo, $15/mo, $0).
  - `DependentsSection` — surface card "Covered Dependents" + "2 people on your plan"; 2 dependent rows (Emma Rivera Spouse, Noah Rivera Child) each with orange initials avatar + name + relationship + green check-circle; dashed-border "Add Dependent" button (user-plus icon).
  - `QuickActionsSection` — "Quick Actions" header + 3 wrap buttons: surface "View Benefits Guide" (file-text), dark "Download ID Cards" (download), surface bordered "Contact Benefits Admin" (message-square).
  - `UpcomingDatesSection` — surface card "Upcoming Dates" (clock icon); 2 rows: Benefits Enrollment Deadline Nov 30, 2025 — urgent (amber icon tile + amber date + "URGENT" pill) · Next PTO Accrual Apr 1, 2025 — non-urgent (gray icon tile + gray date).
- **Data shown**: `BENEFITS` (6 benefits), `DEPENDENTS` (2), `UPCOMING_DATES` (2), `PLAN_YEAR_OPTIONS` (3 years).
- **Actions possible**: back, tap bell (no-op), enroll now (no-op), toggle auto-renew Switch, change plan year via Select, tap any benefit card (no-op), view all benefits (no-op), add dependent (no-op), view benefits guide / download ID cards / contact benefits admin (all no-op).
- **Input fields**: Auto-renew Switch (boolean), Plan Year Select (3 options).
- **Modals/dialogs/bottom sheets**: None (no actual add-dependent form, just a stub button).
- **Empty/error states**: None.
- **Navigation entry points**: Demo menu, dashboard, profile screen.
- **Navigation exit points**: `router.back()`.
- **Notable code patterns**: `useState(true)` for `autoRenew`; `useState(PLAN_YEAR_OPTIONS[0])` for `planYear`; `canAddDependent` prop gates the Add Dependent button (passed as `true`); mock data in `data.ts` + `types.ts`; `BenefitStatus` type is `"Enrolled" | "Auto-enrolled"`.

### `/(advanced)/skills-marketplace` ⚠️ SCHEDULED FOR REMOVAL

> **Status**: This screen + its backing tables (`skills`, `gigs`, `mentors`) have been removed from the Phase 3 schema (see `05-tables-schema.md`). Skills Marketplace is not core HRMS functionality — partner with specialized tools (Pluma, Gloat) via integration if a customer asks. The screen still exists in the demo build (`app/(advanced)/skills-marketplace.tsx` + `components/screens/advanced/skills-marketplace/`) but will be deleted before production. The description below is retained for historical reference.

- **Module**: Skills Marketplace (REMOVED from v1)
- **Purpose**: 5-tab hub for skills tracking, internal gigs, career path, learning courses, and mentor matching.
- **Accessed by**: employee (career growth) and hr (talent management).
- **UI elements**:
  - `Header` — BackButton + orange LinearGradient book-open icon tile + "Skills Marketplace" title + "Grow your career, one skill at a time" subtitle.
  - `StatsRow` — 3 `StatCard`s: Total Skills 24 (layers, indigo), Endorsements 73 (star, amber, +12 trend), Skill Score 78% (award, green, "Top 87%" trend).
  - `TabNavigation` — segmented `Tabs` control with 5 tabs: My Skills (layers) | Gigs (briefcase) | Career (trending-up) | Learn (book-open) | Mentors (users).
  - **Skills tab** (`SkillsTabContent`): `CategoryFilter` — horizontal ScrollView of 4 `Chip`s: All Skills / Technical / Soft Skills / Leadership · 2-column grid of `SkillTag`s (10 skills): React/Next.js 85%, TypeScript 78%, Node.js 72%, Python 55%, System Design 45%, Team Collaboration 90%, Communication 82%, Problem Solving 88%, Mentoring 60%, Project Management 50% — each with category icon, ProgressBar, level %, and star+endorsedBy count · "Skill Gaps Analysis" section header with chevron-right, "Skills needed for your next role: Staff Engineer" subtitle · 5 `SkillGapBar`s: System Design (current 45% vs target 80%, Critical), Cloud Architecture (30 vs 75, Critical), Team Leadership (50 vs 85, Important), Strategic Planning (35 vs 70, Important), Data Analytics (40 vs 65, Nice-to-have) — each with target marker line.
  - **Gigs tab** (`GigsTabContent`): "Internal Gig Opportunities" header + "3 open" accent label · 3 `GigCard`s: AI Chatbot Integration (HOT badge, Product Engineering, 6 weeks, 4 applicants, Due Mar 28), Design System Revamp (Design & UX, 8 weeks, 7 applicants, Due Apr 5), Mobile App Performance (Platform Team, 4 weeks, 3 applicants, Due Mar 20). Each card: title, department/duration row, skills-needed chips, applicants + deadline row, "Apply" button (arrow-up-right). Dashed-border "Browse All Gigs" footer button.
  - **Career tab** (`CareerTabContent`): `CareerLadder` dark card "Career Path" + trending-up icon; 3 steps connected by vertical orange connectors: (1) Senior Software Engineer — "Current Role", "YOU ARE HERE" orange pill, skills chips (React/TypeScript/Code Review), briefcase icon · (2) Staff Engineer — "12-18 months", target icon, skills (System Design/Tech Leadership/Architecture) · (3) Principal Engineer — "3-4 years", award icon, skills (Strategy/Cross-team Influence/Innovation). 2 `QuickActionCard`s: "Set Goals" (info icon, indigo) + "View Progress" (bar-chart-2 icon, green).
  - **Learn tab** (`LearningTabContent`): "Recommended for You" header + "Courses to bridge your skill gaps" subtitle · 3 `CourseCard`s: System Design Masterclass (LinkedIn Learning, 12h, 35% progress, rating 4.8, "Bridges: System Design"), AWS Solutions Architect (Coursera, 40h, 15%, 4.9, Cloud Architecture), Engineering Leadership (Internal L&D, 8h, 0%, 4.7, Team Leadership) — each with gradient thumbnail + ProgressBar + rating · Dark stats footer card: "8 Courses Done" / "50hrs Learning Time" / "3 In Progress".
  - **Mentors tab** (`MentorsTabContent`): "Suggested Mentors" header (users icon) + chevron-right, "Based on your career goals & interests" subtitle · 3 `MentorCard`s: Sarah Chen (Principal Engineer · Platform, available, 2 mentees, 4.9★, expertise: System Design/Architecture/Career Growth), Marcus Johnson (Engineering Manager · Core Product, busy/"Limited", 4 mentees, 4.8★), Priya Patel (Staff Engineer · Infrastructure, available, 1 mentee, 4.9★) — each with LinearGradient avatar, expertise chips, "Connect" button (gray when busy). Dashed-border "Find More Mentors" footer button.
- **Data shown**: `MARKETPLACE_STATS` (24 skills, 73 endorsements, 8 courses, 5 gigs, 78% skill score, top 87%), `MY_SKILLS` (10), `SKILL_GAPS` (5), `GIG_OPPORTUNITIES` (3), `CAREER_PATH` (3 steps), `LEARNING_COURSES` (3), `SUGGESTED_MENTORS` (3), `CATEGORY_CONFIG` (3), `PRIORITY_CONFIG` (3), `TABS` (5), `CATEGORY_FILTERS` (4).
- **Actions possible**: back, switch 5 tabs, select category chip (filters skills), tap a skill (no-op), tap skill gaps chevron (no-op), apply for a gig (no-op), browse all gigs (no-op), tap career quick-action cards (no-op), connect with mentor (no-op), find more mentors (no-op).
- **Input fields**: None (chip selection is the only input).
- **Modals/dialogs/bottom sheets**: None.
- **Empty/error states**: None.
- **Navigation entry points**: Demo menu, dashboard, profile.
- **Navigation exit points**: `router.back()`.
- **Notable code patterns**: `useState<TabId>("skills")`; `useState("all")` for `selectedCategory`; `SkillsTabContent` actually filters `MY_SKILLS` by selected category (one of the few screens where filter state drives rendered list); `CATEGORY_CONFIG` and `PRIORITY_CONFIG` color-mapping objects; mock data in `data.ts` + `types.ts`; `Availability` type drives mentor card button styling (`"available" | "busy" | "full"`).

### `/(advanced)/advanced-analytics`

- **Module**: People Analytics (advanced HR analytics)
- **Purpose**: Workforce-wide analytics dashboard with key metrics, hiring/attrition trends, diversity donut charts, department engagement, flight-risk alerts, and an attrition-risk heatmap.
- **Accessed by**: hr / admin (executive view).
- **UI elements**:
  - `Header` — BackButton + "People Analytics" title + "Advanced workforce insights & predictions" subtitle + download icon button (surface tile with shadow).
  - `TimePeriodSelect` — calendar icon tile + "Time Period" label + `Select` dropdown (6 Months / 12 Months / YTD / All Time, defaults to 12 Months).
  - `KeyMetricsSection` — 2×2 grid of 4 `KeyMetricCard`s: Total Headcount 1,247 (+8.3% YoY, green down-right arrow because positive) · Turnover Rate 12.4% (-2.1% vs last year, green) · Cost per Hire $4,280 (-$520 avg, green) · Time to Fill 28 days (-5 days avg, green).
  - `HeatmapSection` — surface card "Attrition Risk Heatmap" + "Flight risk by department & role" subtitle + AVG RISK score badge (weighted by headcount); matrix of 5 departments × 4 roles with colored cells (green/amber/orange/red based on riskScore); legend Low/Medium/High/Critical.
  - `DiversitySection` — surface card "Diversity Metrics" + "DEI Score: A-" badge; main `DonutChart` (110px) for Gender Distribution (Female 41% / Male 56% / Non-binary 3%) with legend + 2 mini `DonutChart`s for Age Groups (22-29 28% / 30-39 40% / 40-49 22% / 50+ 10%) and Ethnicity (White 42% / Asian 26% / Black 15% / Hispanic 12% / Other 5%).
  - `TrendChartsSection` — surface card "Hiring & Attrition Trends" + "12-month overview with projections" subtitle; legend Hires (orange line) / Departures (black dashed line); `DualLineChart` (LineAreaChart + overlay dashed LineAreaChart) of 12 months Jan-Dec; below: "Monthly Attrition Count" with "-15% vs LY" green badge + black LineAreaChart of 12 months.
  - `AtRiskEmployeesSection` — surface card "Flight Risk Alerts" + "Employees needing immediate attention" subtitle + critical count badge (2) + high risk count badge (3); 5 `AtRiskCard`s: Sarah Chen (Senior SDR · Sales, score 87, Critical, 18mo tenure, last review Sep 15, factors: High workload/Below-market comp/No promotion path) · Marcus Johnson (Full Stack Developer · Engineering, 82, Critical, 24mo, Aug 20, Burnout indicators/Competitor interest/Limited growth) · Emily Rodriguez (Growth Specialist · Marketing, 76, High Risk, 14mo, Oct 1, Remote work request denied/Commute issues) · David Kim (Junior Developer · Engineering, 71, High Risk, 8mo, Nov 5, Onboarding gaps/Mentorship lacking) · Amanda Foster (Account Executive · Sales, 68, High Risk, 30mo, Jul 12, Quota pressure/Work-life balance). Each card: priority-colored left border + risk-colored avatar, name/role, big risk score + level pill, factor chips, tenure + last-review footer. "View Full Risk Report" footer Pressable (eye icon).
  - `EngagementSection` — surface card "Department Engagement" + "Employee satisfaction comparison" subtitle + "Avg: 75%" black pill; 6 `EngagementRow`s (Engineering 78% eNPS 42, Product 85% eNPS 58, Design 82% eNPS 51, Marketing 74% eNPS 35, Sales 65% eNPS 18, HR 88% eNPS 65) each with colored progress bar + eNPS badge (green ≥50, amber ≥30, red <30); orange-tinted AI Insight footer banner: cpu icon + "Sales team shows 19% lower engagement than company average. Consider reviewing quota targets and compensation structure."
- **Data shown**: `TIME_PERIODS` (4), `KEY_METRICS` (4), `ATTRITION_HEATMAP` (16 cells across 6 departments × 4 roles), `DIVERSITY_METRICS` (3 categories), `HIRING_TREND` (12 months with primary + secondary values), `ATTRITION_TREND` (12 months), `TOP_RISK_EMPLOYEES` (5 employees), `DEPARTMENT_ENGAGEMENT` (6 departments).
- **Actions possible**: back, download report (no-op), change time period via Select, view full risk report (no-op).
- **Input fields**: Time Period Select (4 options).
- **Modals/dialogs/bottom sheets**: None.
- **Empty/error states**: None.
- **Navigation entry points**: Demo menu, admin dashboard.
- **Navigation exit points**: `router.back()`.
- **Notable code patterns**: `useState(TIME_PERIODS[1])` for period; `onLayout` handler in `TrendChartsSection` measures container width and passes to `DualLineChart` (responsive chart sizing); `getRiskColor()` and `getRiskBgColor()` color-tier helpers used in both heatmap and at-risk cards; `getEnpsColor()` for engagement rows; computed `avgRiskScore` weighted by headcount; mock data in `data.ts` + `types.ts`.

---

## Settings screens (`/(settings)/`)

### `/(settings)/_layout`

- **Module**: Navigation group (settings container)
- **Purpose**: Stack navigator for the 2 settings screens (`settings.tsx` + `notifications.tsx`).
- **Accessed by**: All roles.
- **Notable code patterns**: Identical shape to other group layouts.

### `/(settings)/settings`

- **Module**: Settings
- **Purpose**: User profile card + grouped settings menu (Account / Preferences / Organization [gated by role] / Support) + sign-out button + version text.
- **Accessed by**: All roles (admin / hr / employee); ORGANIZATION section only renders if `canAccessHRFeatures()` returns true (hr/admin only).
- **UI elements**:
  - BackButton + "Settings" title.
  - `ProfileCard` — surface card: large dark `Avatar` (initials "AR"), "Alex Rivera" name, "alex@keystonehq.com" email, role-label pill (color depends on role: Admin=`#0E0F0C`, HR Manager=`#FF5A1F`, Employee=`#8A8A82`).
  - `SettingsCard "ACCOUNT"` (4 items): Personal Information (user icon, chevron-right) · Security & Password (shield icon, chevron-right) · Notifications (bell icon, **Switch toggle** — bound to `notificationsEnabled` state, defaults true) · Payment Methods (credit-card icon, chevron-right).
  - `SettingsCard "PREFERENCES"` (3 items): Appearance (droplet icon, subtitle "Light", chevron-right) · Language (globe icon, subtitle "English", chevron-right) · Timezone (clock icon, subtitle "UTC-5", chevron-right).
  - `SettingsCard "ORGANIZATION"` (3 items, **conditionally rendered when `canViewOrganizationSettings`**): Company Settings (briefcase icon, chevron-right) · Team Members (users icon, subtitle "248 members", chevron-right) · Integrations (key icon, subtitle "3 connected", chevron-right).
  - `SettingsCard "SUPPORT"` (3 items): Help Center (help-circle icon, chevron-right) · Contact Support (message-square icon, chevron-right) · Terms & Privacy (file-text icon, chevron-right).
  - `SignOutButton` — surface ghost Button: red log-out icon + "Sign out of all devices" red text.
  - `VersionText` — centered "Keystone v2.1.0".
- **Data shown**: `PROFILE_DATA` (Alex Rivera / AR / alex@keystonehq.com), `ROLE_CONFIG` (3 role configs), `ACCOUNT_ITEMS` (4), `PREFERENCES_ITEMS` (3), `ORGANIZATION_ITEMS` (3), `SUPPORT_ITEMS` (3), `APP_VERSION`="Keystone v2.1.0".
- **Actions possible**: back (uses `router.canGoBack()` fallback to `router.replace("/")`), tap any menu item (all no-op stubs currently), toggle notifications Switch, sign out (no-op).
- **Input fields**: Notifications Switch (boolean, controlled by `notificationsEnabled` state).
- **Modals/dialogs/bottom sheets**: None.
- **Empty/error states**: None.
- **Navigation entry points**: Profile screen, dashboard, demo menu.
- **Navigation exit points**: `router.back()` or `router.replace("/")`; intended to navigate to `/(settings)/notifications` and various sub-screens (Personal Information, Security, etc.) but handlers are empty.
- **Notable code patterns**: `useRole()` hook from `@/components/common/RoleContext`; `canAccessHRFeatures()` gates the ORGANIZATION card — this is the **only screen in the employee/advanced/settings batch (other than notifications.tsx) that uses `useRole()` for conditional rendering**; `ROLE_CONFIG[userRole]` provides label + color for the profile badge; mock data in `data.ts`.

### `/(settings)/notifications`

- **Module**: Notifications
- **Purpose**: Filterable list of in-app notifications with role-gated action buttons (Approve/Decline) for manager-facing notifications like leave requests.
- **Accessed by**: All roles; hr/admin see action buttons (`showActions=true`), employees don't.
- **UI elements**:
  - `Header` — BackButton + "Notifications" title + spacer + "Mark all read" Pressable (check icon, accent text).
  - `FilterTabs` — horizontal ScrollView of 4 round pills: All / Unread / Mentions / System (dark when active, white otherwise).
  - `NotificationList` — list of 5 `NotificationCard`s. `NotificationCard` — surface card with colored 3px left-border; `NotificationAvatar` (either initials in colored circle or icon in colored circle); title (bold) + body + relative time; optional action buttons row; chevron-right at top-right. `ActionButton` — pill Pressable: "Approve" variant=lime (orange bg, white text) or other variants=gray (surface bg, dark text).
  - The 5 notifications: (1) "New leave request" — Sarah Kim requested 3 days sick leave, 2 min ago, **unread**, orange border, initials "SK" avatar, actions: [Approve, Decline] · (2) "Late check-in alert" — 3 employees checked in late today, 1 hour ago, read, orange border, clock icon avatar, no actions · (3) "Payroll processed" — March payroll has been completed, Yesterday, read, dark border, dollar-sign icon avatar, no actions · (4) "New team member" — Mike Chen joined Engineering team, 2 days ago, read, green border, user-plus icon avatar, no actions · (5) "System update" — Keystone has been updated to v2.1, 3 days ago, read, light gray border, bell icon avatar, no actions.
- **Data shown**: `NOTIFICATIONS` (5 notifications), `FILTER_TABS` (4 tabs), `NotificationType` = `"leave" | "attendance" | "payroll" | "hire" | "system"`.
- **Actions possible**: back (with `router.canGoBack()` fallback to `router.replace("/")`), mark all read (no-op), switch filter tabs (state captured but list isn't actually filtered), tap notification (no-op), tap Approve/Decline action buttons (no-op).
- **Input fields**: None.
- **Modals/dialogs/bottom sheets**: None.
- **Empty/error states**: None rendered (filter doesn't actually filter the list, so all 5 always show).
- **Navigation entry points**: Settings menu "Notifications" item, dashboard bell icon, demo menu.
- **Navigation exit points**: `router.back()` or `router.replace("/")`.
- **Notable code patterns**: `useRole()` + `canAccessHRFeatures()` → `isManager` boolean → passed as `showActions` prop to `NotificationList` (true for hr/admin, false for employee); this is the **second screen using `useRole()`**; `NotificationAvatar` is a discriminated union type (`type: "initials" | "icon"`); `ActionButton` variant "lime" actually renders orange (`#FF5A1F`); mock data in `data.ts` + `types.ts`.

---

## Standalone screens

### `app/index.tsx` — Welcome

- **Module**: Welcome / landing
- **Purpose**: Pre-auth welcome screen — Keystone logo + tagline + Get Started button + Sign In link + Demo menu link.
- **Accessed by**: Unauthenticated users.
- **UI elements**: `StatusBar` + `KeystoneLogo` (size 42) at top · `SignInButton` (top-right, calls `router.push("/(auth)/login")`) · zap icon + "HR Platform" eyebrow · "Welcome to\nKeystone" heading (SpaceGrotesk-Bold, 32pt) · "The modern HR platform for growing teams" subtitle · "Streamline onboarding, payroll, and people management with beautiful intuitive screens." body · `FeatureBadges` (3 features: 10K+ Employees / SOC2 Secure / 99.9% Uptime) · `GetStartedButton` (calls `router.replace("/(tabs)")`) · `CompanyAccountLink` (calls `router.push("/(auth)/login")`) · `FooterNav` (onSkip + onGetStarted both → `router.replace("/(tabs)")`) · `DemoMenuLink` (calls `router.push("/demo")`).
- **Notable code patterns**: `useThemeColor(["accent","background","foreground","muted"])`; `useSafeAreaInsets`; `useRouter`. Welcome → GetStarted pushes directly to tabs (skipping auth), which is intentional for the demo flow. In production, GetStarted should probably go to login.

### `app/demo.tsx` — Demo Menu (navigation hub)

- **Module**: Demo / QA catalog
- **Purpose**: Master navigation hub listing every screen grouped into 9 sections; includes the floating `RolePicker` to switch simulated role on the fly.
- **Accessed by**: All (reached from Welcome screen's `DemoMenuLink`).
- **UI elements**: `StatusBar` + `RolePicker` (floating top-right pill button — expands to 3 role options: Admin / HR Manager / Employee — each with icon + label + description + active indicator dot) + `ScrollView` containing `DemoHeader` (with BackButton → `router.back()` or `router.replace("/")`) + 9 `DemoSection` blocks: Auth · Tabs · Admin Tabs · Helper · HR Only · Employee Self-Service · Settings · Advanced HR · Admin & Setup. Each `DemoSection` shows a title and a vertical list of `DemoScreenButton`s (each navigates via `router.push(route)`).
- **Data shown**: 9 demo section arrays totaling 46 screens + the 3 role options.
- **Actions possible**: Tap RolePicker to expand/collapse · select a role (immediately applies across all screens via `RoleContext.setUserRole`) · tap any DemoScreenButton to navigate · tap BackButton to return.
- **Notable code patterns**: The Demo screen is the canonical entry point for QA — every screen is reachable from here. `RolePicker` uses `useRole()` to read current role + `setUserRole` to update it. Changes to role here propagate immediately across the app via React context.

---

## Cross-screen findings

### Role gating status (Phase 3 priority)

Of the 47 screens documented, only **3 actually consume `useRole()`** for conditional rendering:

| Screen | What it gates | Pattern |
|--------|--------------|---------|
| `/(settings)/settings` | Whether the "ORGANIZATION" card renders at all | `canAccessHRFeatures()` → boolean → conditional `<SettingsCard>` |
| `/(settings)/notifications` | Whether Approve/Decline action buttons render on notification cards | `canAccessHRFeatures()` → `isManager` → `showActions` prop to `NotificationList` |
| `/(tabs)/calendar` | Whether Approve/Reject buttons render on leave requests + Pending Approvals section | Local `const USER_ROLE: UserRole = "manager" as UserRole`; `const canApproveReject = USER_ROLE === "admin" \|\| USER_ROLE === "hr" \|\| USER_ROLE === "manager"` |

**Every other screen** has NO role gating in code. Screens that are clearly manager-facing but lack gating include:

- `/(admin)/dashboard`, `/(admin)/company-setup`, `/(admin)/company-settings`, `/(admin)/employee-mgmt`, `/(admin)/payscale-config`, `/(admin)/data-import`, `/(admin)/onboarding-builder` — admin-only by intent but no UI gate.
- `/(admin-tabs)/*` — all 4 screens are admin-only by intent but no UI gate.
- `/(hr)/recruitment`, `/(hr)/onboarding`, `/(hr)/training`, `/(hr)/performance`, `/(hr)/assets`, `/(hr)/reports` — HR-only by intent but only `recruitment` has a local `const isAdminOrHR = true` flag (also hardcoded, not from `useRole()`).
- `/(advanced)/offboarding`, `/(advanced)/advanced-analytics`, `/(advanced)/org-chart` — manager/executive-facing by intent but no gate.
- `/(helper)/payroll` — has a "RUN PAYROLL" button with no role gate.

**Implication for Phase 3**: The Appwrite RLS rules MUST enforce role-based access at the data layer. If a screen's UI doesn't gate, the data layer must — otherwise any authenticated user could query any table.

### Multi-tenant isolation gaps (Phase 3 critical)

- All employees shown in `/(tabs)/employees`, `/(admin)/employee-mgmt`, `/(advanced)/org-chart`, `/(advanced)/advanced-analytics` come from `data.ts` files with no concept of a `companyId` / `tenantId`. In Phase 3, every `Employees`-returning query MUST filter by `companyId` (via Appwrite RLS) so that Company A users cannot see Company B's employees.
- The `RoleContext` is a global React context with no concept of which company the user belongs to. Phase 3 will need to extend the auth/session model so the user's `companyId` is loaded on login and passed as a query filter (or enforced via Appwrite Team membership).
- The hardcoded `const USER_ROLE: UserRole = "manager"` in `/(tabs)/calendar.tsx` and `const isAdminOrHR = true` in `/(hr)/recruitment.tsx` are local decisions — Phase 3 should replace these with `useRole()` + Appwrite Team Role lookups.

### Mock data inventory (Phase 3 replacement target)

Every screen's `data.ts` is hardcoded mock data. Phase 3 will need to map each mock array to a real Appwrite TablesDB table:

| Mock array | Belongs to screen | Should map to Appwrite table |
|------------|-------------------|------------------------------|
| `USER`, `ACTIVITIES`, `METRICS`, `QUICK_ACTIONS` | `/(tabs)/` Dashboard | `users`, `activities`, `metrics_view`, `quick_actions_config` |
| `ANNOUNCEMENTS`, `CATEGORIES` | `/(tabs)/announcements` | `announcements` |
| `EMPLOYEES` | `/(tabs)/employees` | `users` (filtered by `companyId`) |
| `LEAVE_BALANCES`, `LEAVE_REQUESTS`, `TEAM_AWAY`, `TEAM_STATS`, `PENDING_APPROVALS`, `HOLIDAYS`, `CALENDAR_DAYS` | `/(tabs)/calendar` | `leave_balances`, `leave_requests`, `holidays` |
| `STATS`, `LEAVE_REQUESTS`, `NEW_HIRES`, `SALARY_CHANGES`, `EXPIRING_DOCUMENTS`, `SCHEDULE_ITEMS`, `ANNOUNCEMENTS`, `QUICK_ACTIONS` | `/(admin)/dashboard` | multiple derived views |
| `INITIAL_TEMPLATES`, `INITIAL_TASKS`, `INITIAL_DOCUMENTS`, `AUTOMATION_RULES` | `/(admin)/onboarding-builder` | `onboarding_templates`, `onboarding_tasks`, `onboarding_documents`, `automation_rules` |
| `CANDIDATES`, `PIPELINE_STATS`, `OPEN_POSITIONS` | `/(hr)/recruitment` | `candidates`, `positions` |
| `ASSETS`, `ASSET_STATS`, `CATEGORIES` | `/(hr)/assets` | `assets`, `asset_categories` |
| `GOALS`, `REVIEWS`, `FEEDBACK_SUMMARY` | `/(hr)/performance` | `goals`, `key_results`, `reviews`, `feedback` |
| `COURSES`, `UPCOMING_SESSIONS` | `/(hr)/training` | `courses`, `training_sessions` |
| `METRICS`, `DEPARTMENTS`, `ATTENDANCE_TREND` | `/(hr)/reports` | `metrics_view`, `departments`, `attendance_daily` (derived) |
| `SALARY_SUMMARY`, `EARNINGS`, `DEDUCTIONS`, `PREVIOUS_PAYSLIPS`, `PAYROLL_RUN` | `/(helper)/payroll` | `payslips`, `payroll_runs`, `pay_components` |
| `ATTENDANCE_CHART_DATA`, `HISTORY_DATA`, `MONTHLY_STATS` | `/(helper)/attendance` | `attendance_records` |
| `TEAM_DATA`, `TEAM_MEMBERS`, `TEAM_STATS`, `ACTIVE_PROJECTS`, `TEAM_EVENTS` | `/(helper)/team-detail` | `teams`, `team_members`, `projects`, `team_events` |
| `DOCUMENT_ITEMS`, `ACTIVITY_ENTRIES`, `STORAGE_USAGE` | `/(employee)/documents` | `documents`, `documents_activity`, `storage_usage` (derived) |
| `MOOD_OPTIONS`, `CHALLENGES`, `RESOURCES`, `WELLNESS_BADGES`, `MOOD_HISTORY` | `/(employee)/wellness` | `mood_checkins`, `wellness_challenges`, `wellness_resources`, `wellness_badges` |
| `RECOGNITIONS`, `BADGES`, `REWARDS`, `LEADERBOARD` | `/(employee)/recognition` | `recognitions`, `badges`, `rewards`, `recognition_leaderboard` |
| `TIME_OFF_TYPES`, `TEAM_TIME_OFF`, `UPCOMING_HOLIDAYS` | `/(employee)/time-off` | same `leave_balances` + `holidays` tables |
| `summaryData`, `expenseClaims` | `/(advanced)/expenses` | `expense_claims` |
| `weekDays`, `shiftsData`, `shiftLegend` | `/(advanced)/shifts` | `shifts`, `shift_legends` (config) |
| `goalsData` | `/(advanced)/goals-okr` | same `goals` + `key_results` as `/(hr)/performance` |
| `statsData`, `tickets` | `/(advanced)/helpdesk` | `tickets` |
| `tripData` | `/(advanced)/travel` | `travel_trips` |
| `PIPELINE_STEPS`, `ASSET_ITEMS`, `ACTIVE_OFFBOARDINGS`, `CURRENT_EMPLOYEE` | `/(advanced)/offboarding` | `offboarding_cases`, `offboarding_steps`, `offboarding_assets` |
| `ACTIVE_SURVEYS`, `RECENT_RESULTS`, `QUICK_POLL` | `/(advanced)/surveys` | `surveys`, `survey_responses`, `quick_polls` |
| `BENEFITS`, `DEPENDENTS`, `UPCOMING_DATES` | `/(advanced)/benefits` | `benefits`, `beneficiaries`, `benefit_enrollments` |
| `MARKETPLACE_STATS`, `MY_SKILLS`, `SKILL_GAPS`, `GIG_OPPORTUNITIES`, `CAREER_PATH`, `LEARNING_COURSES`, `SUGGESTED_MENTORS` | `/(advanced)/skills-marketplace` | `skills`, `skill_endorsements`, `skill_gaps`, `gigs`, `career_paths`, `learning_courses`, `mentors` |
| `KEY_METRICS`, `ATTRITION_HEATMAP`, `DIVERSITY_METRICS`, `HIRING_TREND`, `ATTRITION_TREND`, `TOP_RISK_EMPLOYEES`, `DEPARTMENT_ENGAGEMENT` | `/(advanced)/advanced-analytics` | derived analytics views |
| `PROFILE_DATA`, `ACCOUNT_ITEMS`, `PREFERENCES_ITEMS`, `ORGANIZATION_ITEMS`, `SUPPORT_ITEMS` | `/(settings)/settings` | `users`, `settings_menu_config` (config table) |
| `NOTIFICATIONS` | `/(settings)/notifications` | `notifications` |

### Action stubs (Phase 3 wiring target)

Almost every "Submit", "Approve", "Reject", "Add", "Save", "Generate", "Run", "Export" button across the app is a no-op `() => {}`. The most critical ones to wire in Phase 3 (sensitive operations → Cloud Functions; routine CRUD → direct TablesDB):

| Action | Screen | Backend path |
|--------|--------|--------------|
| Apply for leave | `/(tabs)/calendar` QuickApplyForm "Submit Request" | TablesDB insert into `leave_requests` (client-side OK) |
| Approve/Reject leave | `/(tabs)/calendar` Pending Approvals | Cloud Function (audit log + notification + balance update) |
| Add Candidate | `/(hr)/recruitment` AddCandidateDialog | TablesDB insert into `candidates` (client-side OK, with RLS) |
| Run Payroll | `/(helper)/payroll` PayrollRunCard | Cloud Function (sensitive — computes net pay, generates payslips, requires finance-role check) |
| Change Salary | `/(admin)/employee-mgmt` change-salary modal | Cloud Function (sensitive — approval workflow, audit log) |
| Promote / Transfer / Demote / Status Change | `/(admin)/employee-mgmt` modals | Cloud Function (sensitive — audit log, access revocation, final payroll) |
| Upload documents (NID, contracts, etc.) | `/(admin)/employee-mgmt` documents modal + `/(employee)/documents` Upload button | Direct to Storage bucket (client-side OK with RLS) |
| Document verification | `/(employee)/documents` "Verify" action | Cloud Function (sensitive — calls external KYC service) |
| Generate Payslip | `/(helper)/payroll` DOWNLOAD PAYSLIP | Cloud Function (sensitive — must not be forgeable client-side) |
| Mood check-in | `/(employee)/wellness` MoodCheckInCard | TablesDB insert into `mood_checkins` (client-side OK) |
| Give recognition | `/(employee)/recognition` GiveRecognitionFab | TablesDB insert into `recognitions` (client-side OK) |
| Process Offboarding | `/(advanced)/offboarding` Process Offboarding button | Cloud Function (sensitive — revokes access, computes final pay, archives records) |

### Duplicate screens (Phase 3 consolidation decision)

The `/(admin-tabs)/` group (4 screens) is functionally near-identical to 4 screens in `/(admin)/`:

| `/(admin)/` | `/(admin-tabs)/` | Differences |
|-------------|------------------|-------------|
| `dashboard` | `index` (Admin Overview) | Bottom padding only (120 vs 32) |
| `employee-mgmt` | `employees` (Admin People) | Bottom padding + BackButton no-op vs `router.back()` |
| `company-settings` | `settings` (Admin Company) | Bottom padding only |
| `payscale-config` | `analytics` (Admin Payscale) | `onBack` no-op vs `router.back()` |

**Phase 3 decision**: Keep only one of these (recommend keeping `/(admin-tabs)/` since it has the bottom tab bar which is more usable on mobile). The other 4 screens in `/(admin)/` that don't have admin-tabs equivalents (`company-setup`, `data-import`, `onboarding-builder`, plus `dashboard` if we keep admin-tabs) remain as standalone routes.

### Missing screens (for Phase 4)

Phase 4 (owner feature-selection screen) is a NEW screen that doesn't exist yet. It should be added to `/(admin)/` group as `feature-selection.tsx`, placed between `company-setup` (Step 6 Complete) and the dashboard. Recommended placement in the company setup wizard: insert as Step 5.5 (after Employees import but before Complete), OR add it as a standalone screen reachable from the company setup Step 6 "What is next?" checklist.

The owner feature-selection screen needs to:
- Read the team size from `company-setup` Step 1 (one of: 1-10, 11-50, 51-200, 200+).
- Recommend a default feature set based on team size (smaller teams get fewer features; larger teams get more).
- Let the owner toggle individual features on/off.
- Persist the selection in a `company_preferences` table (new Appwrite TablesDB table) keyed by `companyId` — NOT in local storage.
- Gate which screens are visible to the company's users (e.g. if "wellness" is off, `/(employee)/wellness` and the dashboard WellbeingCard are hidden; the bottom-tab calendar still shows but the "Apply Leave" Quick Action still works).
