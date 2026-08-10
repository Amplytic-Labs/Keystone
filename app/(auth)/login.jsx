import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
// NOTE on `StyleSheet`: we keep the import ONLY for the built-in
// `StyleSheet.absoluteFill` constant (the idiomatic RN way to fill a
// parent with an absolutely-positioned child). We do NOT declare a
// `StyleSheet.create({...})` block anywhere in this file — every
// other style is expressed via Tailwind className strings or inline
// style objects. This keeps styling co-located with the JSX that
// uses it, which is easier to maintain and audit.
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { withUniwind } from 'uniwind';
import Feather from '@react-native-vector-icons/feather';
import {
  BottomSheet,
  Button,
  Checkbox,
  ControlField,
  Description,
  FieldError,
  Input,
  Label,
  PressableFeedback,
  Spinner,
  TextField,
  useThemeColor,
} from 'heroui-native';
import { AuthBackground } from '@/components/auth/AuthBackground';
import { FrostedCard } from '@/components/auth/FrostedCard';

/**
 * Login screen — Precision HR.
 *
 * Visual language mirrors HeroUI's paywall showcase EXACTLY:
 *   • root: bg-black
 *   • background: the paywall's own blurred image (paywall-bg.jpeg), blurRadius=50
 *   • card: frosted GlassView
 *   • card entrance: FadeIn (no slide, no spring)
 *   • primary action: filled green button with scale feedback
 *
 * OAuth / SSO has been REMOVED from every screen — the OAuth flow is no
 * longer in the product plan, so login.jsx no longer renders the Google /
 * Microsoft / Apple SSO row.
 *
 * "Create one" (the register entry point) no longer navigates to a single
 * register screen. Instead, it opens a DETACHED bottom sheet (HeroUI
 * pattern — see `multi-step-detached.tsx` in the HeroUI example repo) with
 * two vertically-stacked options:
 *   1. I am an invited Employee → /(auth)/employee-register
 *   2. I am an owner/Admin       → /(auth)/admin-register
 *
 * THEME DISCIPLINE (critical):
 * This screen does NOT touch the global theme. NOT AT ALL. The theme stays
 * whatever the user chose via the ThemeToggle, and this screen FOLLOWS it
 * by using theme tokens (text-foreground, text-muted-foreground,
 * text-accent, bg-surface-secondary, border-border) for every color.
 *
 * The ONLY hardcoded colors that remain are:
 *   • "Welcome back." headline + subtext — `text-gray-900` / `text-gray-700`
 *     because they sit over the BRIGHT/white part of the paywall image.
 *   • Primary button labels — `text-white` because they sit on the GREEN
 *     brand gradient (white-on-green is the intentional brand treatment).
 */
const StyledFeather = withUniwind(Feather);

// Brand gradient — emerald family. Matches the oklch(70% 0.170 150) accent
// token in global.css dark theme so the button reads as the same GREEN as
// the themed Checkbox / ControlField / links.
const BRAND_GRADIENT = ['#10b981', '#047857'];

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Theme tokens — resolved from the global theme (whatever the user chose
  // via the ThemeToggle). This screen does NOT force any theme; it just
  // reads the current one and adapts.
  const accent = useThemeColor('accent');
  const placeholderColor = useThemeColor('field-placeholder');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({ email: '', password: '' });

  // Register picker bottom sheet (detached). Opens when user taps
  // "Create one" — replaced the old direct navigation to /(auth)/register.
  //
  // Two pieces of state drive the sheet:
  //   • shouldRenderRegisterSheet — gates whether the <BottomSheet> is
  //     mounted at all. We keep this true for ~500ms AFTER the sheet
  //     closes so the close animation can finish before unmount.
  //   • isRegisterSheetOpen — the controlled `isOpen` prop.
  //
  // WHY: gorhom's detached mode leaves a small sliver of the sheet
  // visible at the bottom edge when `index={-1}` (closed). With the
  // handle notch visible (handleIndicatorClassName="h-1"), that sliver
  // is visible. Conditionally rendering the whole sheet means nothing
  // is mounted — and therefore nothing is visible — until the user
  // actually asks for it.
  const [isRegisterSheetOpen, setIsRegisterSheetOpen] = useState(false);
  const [shouldRenderRegisterSheet, setShouldRenderRegisterSheet] =
    useState(false);

  const openRegisterSheet = () => {
    setShouldRenderRegisterSheet(true);
    setIsRegisterSheetOpen(true);
  };

  const handleRegisterSheetOpenChange = (open) => {
    if (open) {
      setIsRegisterSheetOpen(true);
    } else {
      setIsRegisterSheetOpen(false);
      // Keep the sheet mounted briefly so gorhom's close animation
      // can play out before we unmount the portal content.
      setTimeout(() => setShouldRenderRegisterSheet(false), 500);
    }
  };

  const validate = () => {
    const next = { email: '', password: '' };
    if (!email) next.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = 'Enter a valid email';
    if (!password) next.password = 'Password is required';
    else if (password.length < 6) next.password = 'Min 6 characters';
    setErrors(next);
    return !next.email && !next.password;
  };

  const handleSignIn = () => {
    if (!validate()) return;
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      router.replace('/(tabs)');
    }, 900);
  };

  const goToEmployeeRegister = () => {
    handleRegisterSheetOpenChange(false);
    router.push('/(auth)/employee-register');
  };

  const goToAdminRegister = () => {
    handleRegisterSheetOpenChange(false);
    router.push('/(auth)/admin-register');
  };

  return (
    <View className="flex-1 bg-black" style={{ paddingTop: insets.top+10 }}>
      <AuthBackground />

      <ScrollView
        className="flex-1"
        contentContainerClassName="px-6 flex-grow"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Brand mark — themed text + subtle shadow for legibility ──────── */}
        <Animated.View entering={FadeIn.duration(900)} className="items-center mb-7">
          <View className="flex-row items-center gap-2.5">
            {/* Logo mark tile — 36×36 rounded-[10px] filled with the
                GREEN brand gradient. `overflow-hidden` clips the gradient
                to the rounded corners. */}
            <View className="w-9 h-9 rounded-[10px] items-center justify-center overflow-hidden">
              <LinearGradient
                colors={BRAND_GRADIENT}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <StyledFeather name="shield" size={20} className="text-white" />
            </View>
            {/* Logo text — themed (text-foreground) + subtle shadow so it
                stays legible on either theme's paywall image. */}
            <Text
              className="text-xl font-bold text-foreground"
              style={{
                letterSpacing: -0.3,
                textShadowColor: 'rgba(0,0,0,0.25)',
                textShadowOffset: { width: 0, height: 1 },
                textShadowRadius: 3,
              }}
            >
              Loomis HRMS
            </Text>
          </View>
        </Animated.View>

        {/* ── Welcome headline — DARK text (over bright image area) ────────── */}
        <Animated.View
          entering={FadeInUp.duration(700).delay(150)}
          className="items-center mb-6 gap-2"
        >
          <Text
            className="text-3xl font-bold text-gray-900 text-center"
            style={{ letterSpacing: -0.5 }}
          >
            Welcome back.
          </Text>
          <Text className="text-sm text-gray-700 text-center" style={{ maxWidth: 280 }}>
            Sign in to your workspace to continue where you left off.
          </Text>
        </Animated.View>

        {/* ── Frosted glass form card — FadeIn, no slide, no spring ───────── */}
        <Animated.View entering={FadeIn.duration(700).delay(350)} className="mb-6">
          {/* Frosted glass form card — 20px padding, 24px radius.
              The card's visual treatment (blur + hairline border) is
              owned by <FrostedCard>; we only pass layout values here. */}
          <FrostedCard className="p-5 rounded-3xl">
            {/* Email */}
            <View className="mb-4">
              <TextField isInvalid={!!errors.email}>
                <Label>
                  <Label.Text className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Work Email
                  </Label.Text>
                </Label>
                <Input
                  placeholder="you@company.com"
                  placeholderTextColor={placeholderColor}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={email}
                  onChangeText={(v) => {
                    setEmail(v);
                    if (errors.email) setErrors((p) => ({ ...p, email: '' }));
                  }}
                  className="h-12 rounded-xl bg-surface-secondary border border-border text-foreground px-3.5"
                  inputMode="email"
                />
                {errors.email ? (
                  <FieldError className="text-xs mt-1.5">{errors.email}</FieldError>
                ) : (
                  <Description className="text-xs mt-1.5 text-muted-foreground">
                    Use your company-issued email address.
                  </Description>
                )}
              </TextField>
            </View>

            {/* Password */}
            <View className="mb-4">
              <TextField isInvalid={!!errors.password}>
                <Label>
                  <Label.Text className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Password
                  </Label.Text>
                </Label>
                <View className="flex-row items-center relative">
                  <Input
                    placeholder="••••••••"
                    placeholderTextColor={placeholderColor}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={password}
                    onChangeText={(v) => {
                      setPassword(v);
                      if (errors.password) setErrors((p) => ({ ...p, password: '' }));
                    }}
                    className="flex-1 h-12 rounded-xl bg-surface-secondary border border-border text-foreground px-3.5"
                    style={{ paddingRight: 44 }}
                  />
                  <Pressable
                    onPress={() => setShowPassword((s) => !s)}
                    hitSlop={10}
                    className="absolute right-2.5 top-0 bottom-0 justify-center px-2"
                  >
                    <StyledFeather
                      name={showPassword ? 'eye-off' : 'eye'}
                      size={18}
                      className="text-muted-foreground"
                    />
                  </Pressable>
                </View>
                {errors.password ? (
                  <FieldError className="text-xs mt-1.5">{errors.password}</FieldError>
                ) : null}
              </TextField>
            </View>

            {/* Remember me + Forgot password — flex-shrink-0 on the Pressable
                so "Forgot password?" never truncates to "Forgot". */}
            <View className="flex-row items-center justify-between mb-5">
              <ControlField
                isSelected={rememberMe}
                onSelectedChange={setRememberMe}
                className="gap-2 flex-shrink"
              >
                <ControlField.Indicator>
                  <Checkbox />
                </ControlField.Indicator>
                <Label>
                  <Label.Text className="text-sm text-foreground font-medium">
                    Remember me
                  </Label.Text>
                </Label>
              </ControlField>
              <Pressable
                hitSlop={8}
                onPress={() => {}}
                className="flex-shrink-0 ml-2"
              >
                <Text className="text-sm font-semibold" style={{ color: accent }}>
                  Forgot password?
                </Text>
              </Pressable>
            </View>

            {/* Primary sign-in button — green gradient + scale feedback.
                Button labels stay text-white because they sit on the GREEN
                brand gradient (intentional white-on-green brand treatment). */}
            <Button
              size="lg"
              feedbackVariant="scale"
              isDisabled={isSubmitting}
              onPress={handleSignIn}
              className="rounded-2xl overflow-hidden h-[52px]"
              style={{ backgroundColor: 'transparent' }}
            >
              <LinearGradient
                colors={BRAND_GRADIENT}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={StyleSheet.absoluteFill}
              />
              <PressableFeedback.Ripple
                animation={{
                  backgroundColor: { value: 'white' },
                  opacity: { value: [0, 0.4, 0] },
                }}
              />
              {isSubmitting ? (
                <>
                  <Spinner color="white" size="sm" />
                  <Button.Label className="text-base font-bold text-white mx-2">
                    Signing in…
                  </Button.Label>
                </>
              ) : (
                <>
                  <Button.Label className="text-base font-bold text-white mx-2">
                    Sign in
                  </Button.Label>
                  <StyledFeather name="arrow-right" size={18} className="text-white" />
                </>
              )}
            </Button>
          </FrostedCard>
        </Animated.View>

        {/* ── Footer — switch to register + legal ───────────────────────────
            "Create one" no longer navigates. It opens a detached bottom
            sheet (rendered below) with two register paths. */}
        <Animated.View entering={FadeIn.duration(700).delay(550)} className="items-center gap-3.5">
          <View className="flex-row items-center">
            <Text className="text-sm text-[#fff]">Don't have an account?</Text>
            <Pressable
              onPress={openRegisterSheet}
              hitSlop={8}
            >
              <Text className="text-sm font-bold" style={{ color: accent }}>
                {' '}Create one
              </Text>
            </Pressable>
          </View>

          <View className="flex-row items-center gap-1.5">
            <Pressable onPress={() => {}}>
              <Text className="text-[11px] text-[#fff]">Terms of Use</Text>
            </Pressable>
            <Text className="text-muted-foreground">·</Text>
            <Pressable onPress={() => {}}>
              <Text className="text-[11px] text-[#fff]">Privacy Policy</Text>
            </Pressable>
            <Text className="text-muted-foreground">·</Text>
            <Pressable onPress={() => {}}>
              <Text className="text-[11px] text-[#fff]">Need help?</Text>
            </Pressable>
          </View>
        </Animated.View>
      </ScrollView>

      {/* ════════════════════════════════════════════════════════════════════
       * REGISTER PICKER — DETACHED BOTTOM SHEET
       * ════════════════════════════════════════════════════════════════════
       *
       * WHAT
       *   A floating, detached HeroUI BottomSheet that asks the user which
       *   kind of account they want to register:
       *     1. "I am an invited Employee" → /(auth)/employee-register
       *     2. "I am an owner / Admin"      → /(auth)/admin-register
       *
       * INVOCATION
       *   Triggered by `openRegisterSheet()` — bound to the "Create one"
       *   Pressable in the footer above. NOT mounted by default.
       *
       * ANATOMY (HeroUI BottomSheet primitive tree)
       *   <BottomSheet isOpen onOpenChange>            ← controlled open state
       *     <BottomSheet.Portal>                       ← lifts children into HeroUI's internal PortalHost
       *       <BottomSheet.Overlay />                  ← dimmed backdrop, tap to dismiss
       *       <BottomSheet.Content
       *         detached                               ← floats with a margin (vs. edge-to-edge)
       *         bottomInset={insets.bottom + 12}       ← lifts above the safe area
       *         className="mx-4"                       ← horizontal margin around the floating sheet
       *         backgroundClassName="rounded-4xl"      ← pill-shaped corners on the sheet background
       *         contentContainerClassName="pb-4 pt-0" ← padding inside the sheet content
       *         handleIndicatorClassName="h-1"        ← thin notch pill on top (default would be taller)
       *       >
       *         <BottomSheet.Title>Choose your account type</BottomSheet.Title>
       *         <RegisterOptionCard ... />             ← see component below
       *         <RegisterOptionCard ... />
       *       </BottomSheet.Content>
       *     </BottomSheet.Portal>
       *   </BottomSheet>
       *
       * STATE MACHINE
       *   • shouldRenderRegisterSheet — gates whether <BottomSheet> is mounted
       *     at all. Default false. Flipped to true by openRegisterSheet(),
       *     flipped back to false 500ms AFTER the sheet closes (so the close
       *     animation can play out before unmount).
       *   • isRegisterSheetOpen — the controlled `isOpen` prop. Default false.
       *     Set true by openRegisterSheet(), set false by
       *     handleRegisterSheetOpenChange(false).
       *   • openRegisterSheet() — convenience method. Sets both flags to true.
       *   • handleRegisterSheetOpenChange(open) — the onOpenChange handler.
       *     When open flips to false, schedules shouldRender=false after 500ms.
       *
       * WHY CONDITIONAL MOUNT (IMPORTANT)
       *   gorhom's detached mode leaves a thin sliver of the sheet visible
       *   at the bottom edge when `index={-1}` (closed). With the handle
       *   notch visible (`handleIndicatorClassName="h-1"`), that sliver
       *   shows as a small floating bar at the bottom of the screen — the
       *   user sees the sheet "already opened a bit" even though they never
       *   invoked it. By gating the entire <BottomSheet> behind
       *   `shouldRenderRegisterSheet`, nothing is mounted — and therefore
       *   nothing is visible — until the user actually asks for it.
       *
       * ROUTING ON SELECT
       *   Each RegisterOptionCard's `onPress` calls
       *   `handleRegisterSheetOpenChange(false)` first (closes the sheet,
       *   starts the 500ms unmount timer) and then `router.push()`es to
       *   the chosen register screen. The 500ms unmount delay is invisible
       *   to the user because the screen transition covers it.
       *
       * REFERENCE
       *   Pattern lifted from HeroUI's `multi-step-detached.tsx` example
       *   (heroui-native/example/src/components/bottom-sheet/).
       * ════════════════════════════════════════════════════════════════════ */}
      {shouldRenderRegisterSheet && (
        <BottomSheet
          isOpen={isRegisterSheetOpen}
          onOpenChange={handleRegisterSheetOpenChange}
        >
          <BottomSheet.Portal>
            <BottomSheet.Overlay />
            <BottomSheet.Content
              detached
              bottomInset={insets.bottom + 12}
              className="mx-4"
              backgroundClassName="rounded-4xl"
              contentContainerClassName="pb-4 pt-0"
              handleIndicatorClassName="h-1"
            >
              <BottomSheet.Title className="text-center text-xl font-almarai-semibold">Choose your account type</BottomSheet.Title>

              <View className="gap-3 mt-5">
                <RegisterOptionCard
                  icon="user-check"
                  title="I am an invited Employee"
                  subtitle="You received an invite email from your HR team."
                  onPress={goToEmployeeRegister}
                />
                <RegisterOptionCard
                  icon="briefcase"
                  title="I am an owner / Admin"
                  subtitle="Set up your company workspace and invite your team."
                  onPress={goToAdminRegister}
                />
              </View>


            </BottomSheet.Content>
          </BottomSheet.Portal>
        </BottomSheet>
      )}
    </View>
  );
}

/**
 * RegisterOptionCard
 * ════════════════════════════════════════════════════════════════════════
 * A single selectable row in the register picker bottom sheet.
 *
 * USAGE
 *   <RegisterOptionCard
 *     icon="user-check"                                    ← Feather icon name
 *     title="I am an invited Employee"
 *     subtitle="You received an invite email from your HR team."
 *     onPress={() => router.push('/(auth)/employee-register')}
 *   />
 *
 * ANATOMY (visual layout, left → right)
 *   ┌───────────────────────────────────────────────────────────────────┐
 *   │  ┌──────┐                                                │   ›   │
 *   │  │ ICON │   Title (text-foreground, font-bold)            │       │
 *   │  │ TILE │   Subtitle (text-muted-foreground, text-xs)     │       │
 *   │  └──────┘                                                │       │
 *   └───────────────────────────────────────────────────────────────────┘
 *
 *   • Outer    — Pressable, themed surface (bg-surface-secondary) +
 *                 hairline border (border-border), rounded-3xl, p-4.
 *                 Follows the global theme via theme tokens.
 *   • Icon tile — 40×40 rounded-xl filled with the GREEN brand gradient
 *                 (BRAND_GRADIENT). overflow-hidden clips the gradient.
 *                 The Feather glyph on top is text-white.
 *   • Text     — title (text-foreground, text-[15px], font-bold) above
 *                 subtitle (text-muted-foreground, text-xs, leading-[16px]).
 *   • Chevron  — Feather `chevron-right`, text-muted-foreground.
 *
 * THEME DISCIPLINE
 *   Every color is a theme token — the card follows the global theme
 *   automatically. The ONLY hardcoded color is the GREEN brand gradient
 *   on the icon tile, which is non-negotiable across both themes (client
 *   brand mandate: GREEN = #10b981 → #047857).
 *
 * FEEDBACK
 *   Pressable opacity drops to 0.7 when pressed. No ripple, no haptic —
 *   the brand-gradient tile is the visual affordance, so additional
 *   feedback would be noise.
 *
 * WHERE IT'S USED
 *   Only inside the register picker bottom sheet in this file (see the
 *   BottomSheet.Content block above). Not exported.
 * ════════════════════════════════════════════════════════════════════════
 */
function RegisterOptionCard({ icon, title, subtitle, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center gap-3.5 p-4 rounded-3xl bg-surface-secondary border border-border"
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
    >
      {/* Icon tile — 40×40 rounded-xl filled with the GREEN brand
          gradient. overflow-hidden clips the gradient to the rounded
          corners. Same tile treatment as the logo mark above. */}
      <View className="w-10 h-10 rounded-xl items-center justify-center overflow-hidden">
        <LinearGradient
          colors={BRAND_GRADIENT}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <StyledFeather name={icon} size={20} className="text-white" />
      </View>
      <View className="flex-1 gap-0.5">
        <Text className="text-[15px] font-bold text-foreground">{title}</Text>
        <Text className="text-xs text-muted-foreground leading-[16px]">{subtitle}</Text>
      </View>
      <StyledFeather name="chevron-right" size={20} className="text-muted-foreground" />
    </Pressable>
  );
}
