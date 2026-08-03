# HRMS Expo App — Implementation Rules

## Project Constraints

1. **Expo Go Compatible** — No native modules that require a dev client build. Every library must work in Expo Go.
2. **Allowed UI Components from `/components/ui/`** — Only: `Card`, `Button`, `Badge`, `Switch`, `Checkbox`, `TextInput` (via `Input`), `Text`
3. **All other UI components are buggy** — Do NOT use: Dialog, Tabs, Select, Popover, DropdownMenu, Accordion, Tooltip, Menubar, HoverCard, ContextMenu, AlertDialog, RadioGroup, ToggleGroup, Toggle, Collapsible, Avatar, Separator, Progress, Skeleton, AspectRatio, Label, Textarea
4. **Create functional reusable components** — Instead of consolidating into screens, build small reusable components that can be composed.
5. **No pulsing/continuous animations** — Only discrete, purposeful animations (e.g., button press scale, transition).
6. **No StyleSheet** — Use NativeWind (Tailwind classes) only. No `StyleSheet.create()`.
7. **Text must be inside `<Text>`** — Never render text in a `<View>` without a `<Text>` wrapper.
8. **NativeWind color/opacity limitation** — Cannot use `bg-blue/10` syntax. Apply color and opacity separately.
9. **No tailwind for animation** — Use `react-native-reanimated` for animations.
10. **No Linear Gradient** — Forbidden.
11. **Icons** — Do NOT use `Icon` component from UI dir. Use lucide-react-native icons with theme-compatible inline styles.
12. **Flexible sizing** — Avoid hardcoded sizes. Use flex, percentages, and responsive values to prevent overflow.
13. **Assumed data** — No backend; use mock/static data for all screens.
14. **Theme compatible** — All components must work in both light and dark mode.
15. **Design fidelity** — Match the stitch HTML code exactly, not screenshots.
16. **Check documentation** — Verify Expo compatibility before adding any library.
17. **SafeAreaView** — Must be used from `react-native-safe-area-context`. TopAppBar already wraps in SafeAreaView; screen ScrollViews should NOT add paddingTop: insets.top.
18. **Import aliases** — Always use `@/` path aliases, NOT relative imports like `../`.
19. **Badge contrast** — Text on a `xxxContainer` background MUST use `onXxxContainer` color (e.g., `primaryContainer` bg → `onPrimaryContainer` text). Never use `primary` text on `primaryContainer` bg.
20. **@expo/ui universal components** — Available for: BottomSheet, Button, Checkbox, Collapsible, Column, FieldGroup, Host, Icon, List, Picker, RNHostView, Row, ScrollView, Slider, Spacer, Switch, Text, TextInput. Wrap in `<Host>` when using universal components.
21. **Tab navigation** — Use custom tabs from `expo-router/ui` (Tabs, TabList, TabTrigger, TabSlot). NOT expo-router Tabs, NOT NativeTabs (can't be styled as floating), NOT custom hardcoded nav bars.
22. **Font: Almarai** — Use Almarai (not Geist). Font families: Almarai-Light (300), Almarai-Regular (400), Almarai-Bold (700), Almarai-ExtraBold (800).

## Design System (from DESIGN.md + HTML code)

### Color Palette (Emerald Organic)
- **background**: `#f8f9f9` (light) / `#191c1c` (dark — inferred)
- **surface**: `#f8f9f9`
- **surface-container-lowest**: `#ffffff`
- **surface-container-low**: `#f3f4f4`
- **surface-container**: `#edeeee`
- **surface-container-high**: `#e7e8e8`
- **surface-container-highest**: `#e1e3e3`
- **primary**: `#006947`
- **primary-container**: `#00855b`
- **on-primary**: `#ffffff`
- **on-primary-container**: `#f5fff6`
- **primary-fixed**: `#81f9c0`
- **primary-fixed-dim**: `#64dca6`
- **on-primary-fixed**: `#002113`
- **on-primary-fixed-variant**: `#005236`
- **secondary**: `#53615f`
- **secondary-container**: `#d7e6e3`
- **on-secondary**: `#ffffff`
- **on-secondary-container**: `#596765`
- **tertiary**: `#535e5c`
- **tertiary-container**: `#6b7775`
- **on-tertiary**: `#ffffff`
- **error**: `#ba1a1a`
- **error-container**: `#ffdad6`
- **on-error**: `#ffffff`
- **on-error-container**: `#93000a`
- **outline**: `#6d7a71`
- **outline-variant**: `#bccac0`
- **on-surface**: `#191c1c`
- **on-surface-variant**: `#3d4a42`
- **inverse-surface**: `#2e3131`
- **inverse-on-surface**: `#f0f1f1`
- **inverse-primary**: `#64dca6`
- **surface-tint**: `#006c49`

### Typography
- **Font**: Almarai (Light 300, Regular 400, Bold 700, ExtraBold 800) — replaces Geist
- **Headline XL**: 48px, weight 800, line 56px, tracking -0.02em
- **Headline LG**: 32px, weight 700, line 40px, tracking -0.01em
- **Headline MD**: 24px, weight 600, line 32px
- **Body LG**: 18px, weight 400, line 28px
- **Body MD**: 16px, weight 400, line 24px
- **Label MD**: 14px, weight 500, line 20px, tracking 0.05em (monospace feel)
- **Small labels**: 11px, uppercase, tracking wider, bold

### Border Radius
- **sm**: 4px (0.25rem)
- **default**: 8px (0.5rem)
- **md**: 12px (0.75rem)
- **lg**: 16px (1rem)
- **xl**: 24px (1.5rem)
- **full**: 9999px

### Spacing
- **Unit**: 4px
- **Gutter**: 24px
- **Mobile margin**: 16px
- **Desktop margin**: 64px
- **Container max**: 1280px

### Elevation
- **Level 0**: Background only
- **Level 1**: Cards with 1px solid border, no shadow
- **Level 2**: Soft shadow: `0 8px 24px -4px hsla(160, 50%, 10%, 0.04)`
- **Active states**: Inner glow using primary at 10% opacity

### Component Patterns
- **Cards**: Flat, 1px border `outline-variant`, bg `surface-container-lowest`
- **Buttons**: Primary solid emerald, Secondary muted bg, Ghost no bg
- **Badges/Chips**: Small, uppercase tracking, rounded-full or rounded-md
- **Input fields**: White bg, outline-variant border, primary ring on focus
- **Lists**: 1px dividers, 12px+ padding between items
- **Left-border accent cards**: 4px left border in primary/secondary/tertiary

## Screens to Implement (12 total)
1. Employee Portal Dashboard
2. HRMS Dashboard
3. Employee Profile 1
4. Employee Profile 2
5. Leave Management
6. Apply for Leave
7. Performance Appraisal
8. Appraisal History
9. Organizational Chart with Icons
10. Payroll Run
11. Asset Management
12. Request Submitted
