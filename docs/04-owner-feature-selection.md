# Phase 4 — Owner Feature-Selection Screen

> **Goal**: A new screen (Phase 3 addition to the app) that lets the company owner pick which features their company will use, based on team size. Selection is persisted in the `company_preferences` table (Appwrite TablesDB) — NOT local storage. Gates which screens are visible to the company's users.
> **Prerequisite**: Read [`02a-role-architecture.md`](./02a-role-architecture.md), [`03-appwrite-architecture.md`](./03-appwrite-architecture.md), [`05-tables-schema.md`](./05-tables-schema.md) (especially Tables 55 + 56).

## Why this screen exists

You said it best:

> "our hrms is bombarded with feature like employee health, mood, blah blah blah so it gets overwhelming so based on his team size picked we will suggest him some features. if he wants he can add more or add less."

The Keystone demo currently shows ALL 46 screens to every user. For a 5-person startup, that's overwhelming — they don't need Offboarding, Advanced Analytics, Skills Marketplace, Shifts, or Surveys. For a 500-person enterprise, all of those are essential.

This screen solves two problems:
1. **Cognitive overload**: A small team sees only the screens they need.
2. **Feature gating**: We need a persisted source-of-truth for which screens are visible — and it must live in the backend (`company_preferences` table), not in `localStorage`, so the same config applies to every user in the company on every device.

## Where this screen lives in the app

### Placement option A (recommended): As Step 5.5 of the company-setup wizard

Insert between the current Step 5 (Import Migrate) and Step 6 (Complete). The wizard flow becomes:

```
Step 1: Company Basics
Step 2: Admin Account
Step 3: Departments
Step 4: Pay Schedule
Step 5: Employees (CSV import or fresh)
Step 5.5 (NEW): Choose Features        ← this screen
Step 6: Complete
```

**Why here**: The owner has already entered their company size in Step 1, so by Step 5.5 we can recommend features based on that size. The owner can override defaults before finishing setup.

### Placement option B (alternative): As a standalone screen reachable from company settings

`/(admin)/company-settings` → "Features" tab (alongside General / Departments / Locations / Policies). Lets the owner reconfigure features after initial setup.

**Recommendation**: Do BOTH. The Step 5.5 placement handles first-run selection. The standalone screen handles later reconfiguration. Both write to the same `company_preferences.enabled_features` column.

---

## Screen design

### Route: `/(admin)/feature-selection` (new screen, Phase 3 addition)

```
┌─────────────────────────────────────────────────────────┐
│  [< Back]                              [Skip for now]   │
│                                                          │
│  Step 5.5 of 6                                           │
│  ─────────────                                           │
│  Choose Features                                         │
│  Pick what your team needs. You can change this later.   │
│                                                          │
│  ┌───────────────────────────────────────────────────┐  │
│  │  📊 Team size detected: 5 employees                │  │
│  │  Based on your size, we recommend 9 features       │  │
│  │  [Use recommended] [Customize]                     │  │
│  └───────────────────────────────────────────────────┘  │
│                                                          │
│  CORE FEATURES (always enabled, can't disable)           │
│  ─────────────────────────────────────────────           │
│  ✓ Dashboard                                             │
│  ✓ Announcements                                         │
│  ✓ Employee Directory                                    │
│  ✓ Calendar (Leave)                                      │
│  ✓ Profile                                               │
│  ✓ Attendance                                            │
│  ✓ Payroll                                               │
│  ✓ Documents                                             │
│  ✓ Time Off                                              │
│  ✓ Self-Service                                          │
│  ✓ Company Setup                                         │
│  ✓ Company Settings                                      │
│                                                          │
│  EMPLOYEE SELF-SERVICE (recommended for your size)       │
│  ─────────────────────────────────────────────           │
│  ┌──────────────────┐  ┌──────────────────┐             │
│  │ Wellness         │  │ Recognition      │             │
│  │ Daily mood       │  │ Peer-to-peer     │             │
│  │ check-ins, score │  │ kudos, badges,   │             │
│  │ & streaks        │  │ rewards          │             │
│  │                  │  │                  │             │
│  │ [✓ Enable]       │  │ [✓ Enable]       │             │
│  └──────────────────┘  └──────────────────┘             │
│                                                          │
│  HR TOOLS (not recommended for 5-person teams)           │
│  ─────────────────────────────────────────────           │
│  ┌──────────────────┐  ┌──────────────────┐             │
│  │ Recruitment     │  │ Onboarding        │             │
│  │ Pipeline, can-  │  │ Task templates,   │             │
│  │ didates, offers │  │ automation       │             │
│  │                  │  │                  │             │
│  │ [✓ Enable]      │  │ [✗ Enable]       │             │
│  └──────────────────┘  └──────────────────┘             │
│  ... (more HR tools)                                    │
│                                                          │
│  ADVANCED HR (not recommended for your size)            │
│  ─────────────────────────────────────────────           │
│  ... (collapsed by default — tap to expand)             │
│                                                          │
│  PREMIUM (requires upgrade)                             │
│  ─────────────────────────────────────────────           │
│  ... (Advanced Analytics — locked)                      │
│                                                          │
│  ──────────────────────────────────────────              │
│  Level Hierarchy                                        │
│  Pick which levels your company uses.                    │
│  ┌───┬───┬───┬───┬───┬───┬───┬───┬───┬───┬───┬───┐     │
│  │L0 │L1 │L2 │L3 │L4 │L5 │L6 │L7 │L8 │L9 │L10│L11│    │
│  │Int│Jun│Mid│Sen│Ld │Mgr│SMg│Dir│SDi│VP │C-L│CEO│    │
│  │ ✓ │   │   │ ✓ │   │ ✓ │   │   │   │   │   │ ✓ │     │
│  └───┴───┴───┴───┴───┴───┴───┴───┴───┴───┴───┴───┘     │
│  4 of 12 levels selected — recommended for 5-person teams │
│                                                          │
│  [Back]                              [Save & Continue]   │
└─────────────────────────────────────────────────────────┘
```

### Screen state

```ts
type FeatureSelectionState = {
  // Detected from company-setup Step 1
  companySize: '1-10' | '11-50' | '51-200' | '200+';

  // Map of feature_key → boolean (enabled/disabled)
  // Initialized from the feature_flags table + the recommended defaults for companySize.
  featureToggles: Record<string, boolean>;

  // Set of level integers (0-11) that are enabled
  enabledLevels: Set<number>;

  // Custom level labels (optional — defaults to standard names)
  levelLabels: Record<number, string>;

  // UI state
  expandedCategories: Set<'hr_tools' | 'advanced' | 'premium'>;
  hasUsedRecommended: boolean;
};
```

### Behavior

1. **On screen mount**:
   - Read `companies.size` for the current company (already known from company-setup Step 1).
   - Fetch `feature_flags` table rows (Table 56) — these are the catalog of toggleable features with their default recommendations per size.
   - Initialize `featureToggles` from the size-based defaults.
   - Initialize `enabledLevels` from the recommended level ladder for the size (e.g. `[0, 3, 5, 11]` for 1-10).
   - Initialize `levelLabels` with the standard labels.

2. **"Use recommended" button**:
   - Resets all toggles to the size-based defaults.
   - Sets `hasUsedRecommended = true`.

3. **"Customize" button**:
   - Unlocks all toggles so the owner can flip any feature on/off.
   - Core features remain locked (can't disable dashboard, profile, etc.).

4. **Feature card tap**:
   - Flips the toggle. If enabling a `premium` feature, show an upgrade modal.
   - If disabling a feature, show a confirmation: "Disabling Wellness will hide it from all employees. Existing wellness data will be preserved. Continue?"

5. **Level chip tap**:
   - Toggles the level on/off.
   - Enabling L11 (CEO) is always required (you can't have a company without a CEO).
   - If a user is currently at a level being disabled, show a warning: "1 employee is currently at this level. Reassign them before disabling."

6. **"Save & Continue" button**:
   - Validates: at least 1 non-core feature enabled (otherwise the company has only the bare minimum — that's fine but warn).
   - Validates: at least 2 levels enabled (Intern + CEO minimum, or just CEO for a 1-person company).
   - Calls `saveCompanyPreferences` Cloud Function.
   - Navigates to Step 6 (Complete).

### Cloud Function: `saveCompanyPreferences`

```js
// Execute access: Role.team(companyId, 'owner')
// (Or Role.users() if called during initial company setup before team membership exists —
// in that case, the createCompany CF creates the team + membership FIRST, then this CF
// can be called with the new owner's session.)

async function saveCompanyPreferences(req, res) {
  const { enabledFeatures, enabledLevels, levelLabels } = req.body;
  const companyId = req.headers['x-appwrite-user-id-jwt']; // extracted from session
  const callingUserId = req.headers['x-appwrite-user-id'];

  // 1. Verify caller is the owner (or is in initial setup flow)
  const membership = await teams.getMembership({ teamId: companyId, userId: callingUserId });
  if (!membership.roles.includes('owner')) {
    return res.json({ error: 'Only the owner can configure features' }, 401);
  }

  // 2. Validate enabledFeatures against the feature_flags catalog
  const validFeatureKeys = (await tablesDB.listRows('feature_flags', [])).map(f => f.$id);
  const invalidFeatures = enabledFeatures.filter(f => !validFeatureKeys.includes(f));
  if (invalidFeatures.length > 0) {
    return res.json({ error: `Unknown feature keys: ${invalidFeatures.join(', ')}` }, 400);
  }

  // 3. Validate enabledLevels
  if (!Array.isArray(enabledLevels) || enabledLevels.some(l => l < 0 || l > 11)) {
    return res.json({ error: 'enabledLevels must be an array of integers 0-11' }, 400);
  }
  if (!enabledLevels.includes(11)) {
    return res.json({ error: 'CEO level (L11) is required' }, 400);
  }

  // 4. Update or insert the company_preferences row
  const existing = await tablesDB.listRows('company_preferences', [
    Query.equal('company_id', companyId),
  ]);

  if (existing.rows.length === 0) {
    // Insert
    await tablesDB.createRow('company_preferences', ID.unique(), {
      company_id: companyId,
      enabled_features: enabledFeatures,
      enabled_levels: enabledLevels,
      level_labels: levelLabels,
      auto_approve_expense_threshold: 5000, // default $50
      late_grace_period_minutes: 15,        // default
    }, [
      Permission.read(Role.team(companyId)),
      Permission.update(Role.team(companyId, 'owner')),
      Permission.delete(Role.team(companyId, 'owner')),
    ]);
  } else {
    // Update
    await tablesDB.updateRow('company_preferences', existing.rows[0].$id, {
      enabled_features: enabledFeatures,
      enabled_levels: enabledLevels,
      level_labels: levelLabels,
    });
  }

  // 5. Audit log
  await tablesDB.createRow('audit_logs', ID.unique(), {
    company_id: companyId,
    actor_user_id: callingUserId,
    action: 'company_preferences_updated',
    target_type: 'company_preferences',
    target_id: companyId,
    payload: { enabled_features: enabledFeatures, enabled_levels: enabledLevels },
  }, [
    Permission.read(Role.team(companyId, ['administrator', 'owner'])),
    Permission.create(Role.team(companyId, ['administrator', 'owner'])),
  ]);

  res.json({ success: true });
}
```

---

## How feature selection gates screen visibility

### Frontend: `useFeatureFlags()` hook

A new React hook (added to `lib/feature-flags.ts`) that loads the company's `enabled_features` array on app boot and exposes a `isEnabled(featureKey)` function:

```ts
// lib/feature-flags.ts
import { useQuery } from '@tanstack/react-query'; // or whatever state lib the project uses
import { tablesDB, Query } from './appwrite-client';
import { useSession } from './session-context';

const FEATURE_TO_ROUTE: Record<string, string[]> = {
  dashboard: ['/(tabs)'],
  announcements: ['/(tabs)/announcements'],
  employees_directory: ['/(tabs)/employees', '/(admin)/employee-mgmt', '/(admin-tabs)/employees'],
  calendar: ['/(tabs)/calendar'],
  profile: ['/(tabs)/profile'],
  attendance: ['/(helper)/attendance'],
  payroll: ['/(helper)/payroll'],
  documents: ['/(employee)/documents'],
  self_service: ['/(employee)/self-service'],
  time_off: ['/(employee)/time-off'],
  wellness: ['/(employee)/wellness'],
  recognition: ['/(employee)/recognition'],
  recruitment: ['/(hr)/recruitment'],
  onboarding: ['/(hr)/onboarding', '/(admin)/onboarding-builder'],
  training: ['/(hr)/training'],
  performance: ['/(hr)/performance'],
  assets: ['/(hr)/assets'],
  reports: ['/(hr)/reports'],
  team_detail: ['/(helper)/team-detail'],
  org_chart: ['/(advanced)/org-chart'],
  expenses: ['/(advanced)/expenses'],
  shifts: ['/(advanced)/shifts'],
  goals_okr: ['/(advanced)/goals-okr'],
  helpdesk: ['/(advanced)/helpdesk'],
  travel: ['/(advanced)/travel'],
  offboarding: ['/(advanced)/offboarding'],
  surveys: ['/(advanced)/surveys'],
  benefits: ['/(advanced)/benefits'],
  skills_marketplace: ['/(advanced)/skills-marketplace'],
  advanced_analytics: ['/(advanced)/advanced-analytics', '/(admin-tabs)/analytics'],
  company_setup: ['/(admin)/company-setup', '/(admin)/data-import'],
  company_settings: ['/(admin)/company-settings', '/(admin-tabs)/settings'],
  employee_management: ['/(admin)/employee-mgmt', '/(admin-tabs)/employees'],
  payscale_config: ['/(admin)/payscale-config', '/(admin-tabs)/analytics'],
  onboarding_builder: ['/(admin)/onboarding-builder'],
  data_import: ['/(admin)/data-import'],
};

export function useFeatureFlags() {
  const { companyId } = useSession();

  const { data: preferences } = useQuery({
    queryKey: ['company-preferences', companyId],
    queryFn: async () => {
      const result = await tablesDB.listRows('company_preferences', [
        Query.equal('company_id', companyId),
      ]);
      return result.rows[0];
    },
    enabled: !!companyId,
  });

  const enabledFeatures: Set<string> = new Set(preferences?.enabled_features ?? []);

  const isEnabled = (featureKey: string): boolean => {
    // Core features are always enabled
    const coreFeatures = ['dashboard', 'announcements', 'employees_directory', 'calendar', 'profile', 'attendance', 'payroll', 'documents', 'self_service', 'time_off', 'company_setup', 'company_settings'];
    if (coreFeatures.includes(featureKey)) return true;

    return enabledFeatures.has(featureKey);
  };

  const isRouteEnabled = (route: string): boolean => {
    for (const [feature, routes] of Object.entries(FEATURE_TO_ROUTE)) {
      if (routes.includes(route)) {
        return isEnabled(feature);
      }
    }
    return true; // Unknown routes default to enabled (e.g. /demo, /settings)
  };

  const enabledLevels: Set<number> = new Set(preferences?.enabled_levels ?? [11]);
  const levelLabel = (level: number): string => {
    return preferences?.level_labels?.[String(level)] ?? DEFAULT_LEVEL_LABELS[level];
  };

  return { isEnabled, isRouteEnabled, enabledFeatures, enabledLevels, levelLabel };
}
```

### Frontend: Route guard component

A new `<FeatureGate>` component wraps every protected route and redirects to `/(tabs)` if the route's feature is disabled:

```tsx
// components/common/FeatureGate.tsx
import { useFeatureFlags } from '@/lib/feature-flags';
import { Redirect, usePathname } from 'expo-router';

export function FeatureGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { isRouteEnabled } = useFeatureFlags();

  if (!isRouteEnabled(pathname)) {
    return <Redirect href="/(tabs)" />;
  }

  return <>{children}</>;
}
```

Then in `app/_layout.tsx`, wrap each protected group:

```tsx
<Stack.Screen name="(employee)">
  <FeatureGate>
    <Stack />
  </FeatureGate>
</Stack.Screen>
```

### Frontend: Dashboard "shortcut" filtering

The dashboard's `ShortcutLinks` component reads from `useFeatureFlags()` and filters out shortcuts for disabled features:

```tsx
const { isEnabled } = useFeatureFlags();

const SHORTCUTS = [
  { label: 'Attendance', route: '/(helper)/attendance', feature: 'attendance' },
  { label: 'Leave Management', route: '/(tabs)/calendar', feature: 'calendar' },
  { label: 'My Performance', route: '/(hr)/performance', feature: 'performance' },
  { label: 'Benefits', route: '/(advanced)/benefits', feature: 'benefits' },
  { label: 'Help and Support', route: '/(advanced)/helpdesk', feature: 'helpdesk' },
  { label: 'My Documents', route: '/(employee)/documents', feature: 'documents' },
  { label: 'Team Directory', route: '/(tabs)/employees', feature: 'employees_directory' },
  { label: 'Expenses', route: '/(advanced)/expenses', feature: 'expenses' },
  { label: 'Goals & OKR', route: '/(advanced)/goals-okr', feature: 'goals_okr' },
  { label: 'Org Chart', route: '/(advanced)/org-chart', feature: 'org_chart' },
];

const visibleShortcuts = SHORTCUTS.filter(s => isEnabled(s.feature));
```

### Frontend: Bottom-tab bar filtering

If certain tabs are disabled (e.g. a company disables "Announcements"), the bottom-tab bar should hide that tab. For the `(tabs)` group, this means the 5-tab bar could become 4 or 3 tabs.

Implementation: read `useFeatureFlags()` in `/(tabs)/_layout.tsx` and conditionally render the tab buttons. Always show Home + Profile; conditionally show Announcements + Team + Calendar.

### Frontend: Demo menu (`/demo`) filtering

The demo menu currently lists all 46 screens. With feature gating, it should only list screens whose feature is enabled (plus the always-visible demo + role picker). This prevents users from navigating to a disabled feature via the demo menu.

### Backend: Cloud Function enforcement

Even if a user bypasses the UI gate (e.g. types the route directly), the Cloud Functions backing each feature still check the user's `company_preferences.enabled_features` before performing work:

```js
// Inside runPayroll Cloud Function
const prefs = await tablesDB.listRows('company_preferences', [
  Query.equal('company_id', companyId),
]);
if (!prefs.rows[0].enabled_features.includes('payroll')) {
  return res.json({ error: 'Payroll feature is not enabled for this company' }, 403);
}
```

This is defense in depth — even if the UI fails to hide the button, the backend rejects the action.

---

## Recommended feature sets by team size (the defaults)

These defaults are stored in the `feature_flags` table (Table 56) as 4 boolean columns: `default_for_size_1_10`, `default_for_size_11_50`, `default_for_size_51_200`, `default_for_size_200_plus`.

### 1-10 person team (lean startup)

**Enabled (12 features)**:
- All 12 core features (dashboard, announcements, employees_directory, calendar, profile, attendance, payroll, documents, self_service, time_off, company_setup, company_settings).

**Disabled (24 features)**:
- All employee-self-service extras (wellness, recognition).
- All HR tools (recruitment, onboarding, training, performance, assets, reports, team_detail, employee_management, payscale_config, data_import, onboarding_builder).
- All advanced features (org_chart, expenses, shifts, goals_okr, helpdesk, travel, offboarding, surveys, benefits, skills_marketplace, advanced_analytics).

**Rationale**: A 5-person team doesn't need formal performance reviews, recruitment pipelines, or asset tracking. The owner handles HR informally. They need leave, attendance, payroll, and basic docs.

### 11-50 person team (small business)

**Enabled (19 features)**:
- 12 core + wellness + recognition + recruitment + onboarding + performance + reports + team_detail + employee_management + payscale_config + data_import.

**Disabled (17 features)**:
- training, assets, onboarding_builder (HR tools not yet needed).
- org_chart, expenses, shifts, goals_okr, helpdesk, travel, offboarding, surveys, benefits, skills_marketplace, advanced_analytics.

**Rationale**: At 11-50 people, you need formal HR processes — recruitment, onboarding, performance reviews. You probably also want wellness and recognition to keep culture. You don't yet need formal training LMS or asset tracking (still informal).

### 51-200 person team (mid-size)

**Enabled (29 features)**:
- 12 core + 7 employee self-service (wellness, recognition) + 9 HR tools (recruitment, onboarding, training, performance, assets, reports, team_detail, employee_management, payscale_config, data_import, onboarding_builder) + 9 advanced (org_chart, expenses, shifts, goals_okr, helpdesk, travel, offboarding, surveys, benefits).

**Disabled (3 features)**:
- skills_marketplace (premium).
- advanced_analytics (premium).

**Rationale**: At 51-200 people, you need every HR tool plus most advanced features. Skills marketplace and advanced analytics are premium upsells.

### 200+ person team (enterprise)

**Enabled (all 32 features)**:
- Everything, including skills_marketplace and advanced_analytics.

**Rationale**: Large enterprises need the full platform.

---

## Recommended level ladders by team size

These defaults are computed by the frontend from the `companies.size` column on screen mount (not stored in `feature_flags` — they're display defaults, easily overridden).

| Size | Default enabled levels | # levels |
|------|------------------------|----------|
| 1-10 | `[0, 3, 5, 11]` (Intern, Senior, Manager, CEO) | 4 |
| 11-50 | `[0, 2, 3, 4, 5, 7, 11]` (Intern, Mid, Senior, Lead, Manager, Director, CEO) | 7 |
| 51-200 | `[0, 1, 2, 3, 4, 5, 6, 7, 9, 11]` (add Junior, Senior Manager, VP) | 10 |
| 200+ | All 12 levels `[0..11]` | 12 |

The owner can override these — they could enable all 12 levels for a 5-person team if they're growing fast, or stick to just 3 (Intern, Manager, CEO) if they're a flat startup.

---

## Reconfiguration screen (option B placement)

The same screen, reachable from `/(admin)/company-settings` → "Features" tab, lets the owner reconfigure later. Differences from the first-run version:

1. **No "Use recommended" defaults to size** — the owner has already chosen; we don't override.
2. **Shows current state** — the toggles reflect what's currently saved.
3. **Warns about consequences** — disabling a feature that has data:
   - "Disabling Wellness will hide the wellness hub from all employees. Existing mood check-ins (247 records) will be preserved but hidden. Re-enabling will restore them."
   - "Disabling Recruitment will hide the recruitment screen. 12 active candidates will be archived. Re-enabling will restore them."
4. **Save button writes to `company_preferences`** via the same `saveCompanyPreferences` Cloud Function.

---

## Implementation checklist (for the developer)

This is a NEW screen + supporting infrastructure. Here's the work breakdown:

### Backend (Appwrite Console + Cloud Functions)

1. **Create the `feature_flags` table** and seed the 32 feature rows (from Table 56 in `05-tables-schema.md`).
2. **Create the `company_preferences` table** (Table 55) with table-level permissions as specified.
3. **Deploy the `saveCompanyPreferences` Cloud Function** with execute access `Role.team(companyId, 'owner')` + scopes to write `company_preferences` + `audit_logs`.
4. **Update `createCompany` Cloud Function** to insert a default `company_preferences` row based on the size picked in Step 1 (using the defaults from the `feature_flags` table).
5. **Add inside-function feature-flag checks** to every Cloud Function that backs a toggleable feature:
   - `runPayroll`, `addEmployee`, `changeSalary`, etc. — all should read `company_preferences.enabled_features` and reject if the corresponding feature is disabled.

### Frontend (React Native)

1. **Create `lib/feature-flags.ts`** with the `useFeatureFlags()` hook + `FEATURE_TO_ROUTE` mapping (above).
2. **Create `components/common/FeatureGate.tsx`** route-guard component.
3. **Wrap all protected routes** in `app/_layout.tsx` with `<FeatureGate>`.
4. **Create the feature-selection screen** at `app/(admin)/feature-selection.tsx`:
   - Step 5.5 of company-setup wizard (when in wizard mode).
   - Standalone screen reachable from `/(admin)/company-settings` (when in reconfigure mode).
5. **Update `app/(tabs)/_layout.tsx`** to conditionally render bottom-tab buttons based on `useFeatureFlags()`.
6. **Update the dashboard's `ShortcutLinks` component** to filter by `isEnabled(feature)`.
7. **Update `app/demo.tsx`** to filter the demo section lists by `isEnabled(feature)`.
8. **Update `app/(admin)/company-setup.tsx`** to add the new Step 5.5 between Step 5 and Step 6.
9. **Update the demo screen's `RolePicker`** to show only roles that are valid given the company's enabled features (e.g. if recruitment is disabled, don't show the "HR" role option since HR has nothing to do).

### Data migrations (for existing demo data)

The current demo has mock data in `data.ts` files across all screens. After Phase 4 is implemented:
- Existing demo screens still render with mock data, but only if their feature is enabled in the user's `company_preferences`.
- A new "demo company" seed script creates a `company_preferences` row with all features enabled, so the demo experience is unchanged for the demo user.

---

## What this delivers

✅ **A 5-person team** sees only 12 features (core + nothing else). The app feels lean — dashboard, leave, attendance, payroll, docs. No overwhelming menus.

✅ **A 50-person team** sees 19 features. They get HR tools (recruitment, onboarding, performance) plus wellness + recognition. Still manageable.

✅ **A 500-person team** sees all 32 features. They get the full platform including advanced analytics and skills marketplace.

✅ **An owner can override defaults** — they can enable "wellness" for a 5-person team if they want, or disable "recruitment" for a 50-person team if they outsource hiring.

✅ **Selection is persisted in Appwrite TablesDB** (`company_preferences` table), not in localStorage. The same config applies to every user in the company on every device.

✅ **Defense in depth** — even if a user bypasses the UI gate by typing a route directly or calling the SDK directly, the Cloud Function backing that feature still checks `company_preferences.enabled_features` and rejects.

✅ **Reversible** — disabling a feature preserves its data. Re-enabling restores everything. No destructive operations on feature toggle.
