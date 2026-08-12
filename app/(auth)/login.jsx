import React, { useEffect, useRef, useState } from 'react';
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
// SVG logo — imported directly as a React component via
// `react-native-svg-transformer` (see metro.config.js). Scales crisply
// at any size, unlike a PNG/raster. The official UniferaHR mark: an
// indigo rounded-square tile with a white "U" monogram + dot + stem.
import LogoMark from '@/assets/Unifera.svg';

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

  // ═══════════════════════════════════════════════════════════════════════
  // FROZEN BOTTOM INSET FOR THE DETACHED REGISTER SHEET
  // ═══════════════════════════════════════════════════════════════════════
  // Two problems to solve:
  //
  // 1. INSET NOT YET MEASURED ON FIRST RENDER
  //    Before SafeAreaProvider has emitted, `insets.bottom` can be 0.
  //    With edge-to-edge enabled, it will report the real nav bar height
  //    shortly after — but on the very first frame it may still be 0.
  //    If we pass `bottomInset = 0 + 12 = 12`, the detached sheet sits
  //    only 12px from the screen bottom, and even at index={-1} the
  //    handle + a sliver of background peeks above the edge.
  //
  // 2. THEME TOGGLE GLITCH
  //    `useSafeAreaInsets()` can transiently re-emit when the user toggles
  //    the theme on the (tabs) screen (ThemeToggle → Uniwind.setTheme →
  //    SafeAreaProvider re-measures). This screen stays mounted in memory
  //    while the user is on (tabs), so the always-mounted detached sheet
  //    would receive a transiently-changed `bottomInset`, gorhom would
  //    recompute snap points, and the closed sheet would briefly slide
  //    on-screen.
  //
  // FIX:
  //  - Capture the first measured (non-zero) `insets.bottom` once, then
  //    freeze it forever in a ref. After that, theme-toggle glitches can
  //    no longer flow through to `bottomInset`.
  //  - Until we capture a real value, use a HARD MINIMUM of 34 (typical
  //    Android nav bar height). This guarantees the sheet sits far enough
  //    below the screen edge that nothing peeks, even on the first frame
  //    when insets.bottom hasn't been measured yet. Once the real inset
  //    arrives, it replaces the minimum.
  const MIN_BOTTOM_INSET = 34; // typical Android navigation bar height
  const frozenBottomInsetRef = useRef(null);
  useEffect(() => {
    if (frozenBottomInsetRef.current === null && insets.bottom > 0) {
      frozenBottomInsetRef.current = insets.bottom;
      console.log('[LoginSheet] 🔒 Frozen bottom inset captured:', insets.bottom);
    }
  }, [insets.bottom]);
  // Stable bottom inset for the detached sheet — frozen after first
  // measurement, immune to later safe-area re-emissions. Uses a hard
  // minimum so the sheet never peeks on first render.
  const rawBottomInset = frozenBottomInsetRef.current ?? insets.bottom;
  const sheetBottomInset =
    Math.max(rawBottomInset, MIN_BOTTOM_INSET) + 12;

  // ── Debug logging: safe area insets + sheet bottomInset ──
  // Helps diagnose the peeking issue across Android versions.
  // Check Metro/adb logcat for [LoginSheet] prefixed logs.
  useEffect(() => {
    console.log('[LoginSheet] Safe area insets:', {
      top: insets.top,
      bottom: insets.bottom,
      left: insets.left,
      right: insets.right,
    });
    console.log('[LoginSheet] bottomInset calc:', {
      rawBottomInset,
      frozenRef: frozenBottomInsetRef.current,
      liveInsetBottom: insets.bottom,
      minBottomInset: MIN_BOTTOM_INSET,
      finalSheetBottomInset: sheetBottomInset,
    });
  }, [insets.top, insets.bottom, insets.left, insets.right, sheetBottomInset]);
  // ═══════════════════════════════════════════════════════════════════════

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

  // Register picker bottom sheet (detached). State is a single boolean —
  // matches the HeroUI example pattern exactly (see `multi-step-detached.tsx`:
  // `const [isOpen, setIsOpen] = useState(false)`).
  //
  // CONDITIONAL MOUNT (lazy render):
  // The <BottomSheet> is NOT in the React tree on first render.
  // It only mounts when the user taps "Create one" for the first time.
  // After mounting it stays in the tree so the close animation can play.
  // It unmounts 400ms after close animation completes.
  //
  // WHY: In Expo Go, the detached gorhom BottomSheet at index={-1} still
  // renders a visible sliver proportional to bottomInset, regardless of
  // handleIndicatorClassName or bottomInset value. Dev builds don't have
  // this issue. The only reliable fix across both is to not have the
  // sheet in the tree until it's actually needed.
  const [isRegisterSheetOpen, setIsRegisterSheetOpen] = useState(false);
  const [shouldRenderSheet, setShouldRenderSheet] = useState(false);

  // Mount the sheet on first open, unmount after close animation
  const handleRegisterSheetOpenChange = (open) => {
    setIsRegisterSheetOpen(open);
    if (open) {
      setShouldRenderSheet(true);
    } else {
      // Delay unmount to let gorhom close animation finish (~300ms)
      setTimeout(() => setShouldRenderSheet(false), 400);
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

  // Routing helpers — close the sheet, then push the chosen register
  // screen. The close animation runs while the screen transition is in
  // flight, so the user never sees a half-closed sheet.
  const goToEmployeeRegister = () => {
    handleRegisterSheetOpenChange(false);
    router.push('/(auth)/employee-register');
  };

  const goToAdminRegister = () => {
    handleRegisterSheetOpenChange(false);
    router.push('/(auth)/admin-register');
  };

  return (
    <View className="flex-1 bg-black h-full " >
      <AuthBackground />

      <ScrollView
        className="flex-1"
        contentContainerClassName="px-6 flex-grow pt-20"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Brand mark — themed text + subtle shadow for legibility ──────── */}
        <Animated.View entering={FadeIn.duration(900)} className="items-center mb-7">
          <View className="flex-row items-center gap-2.5">
            {/* Logo mark — 36×36 SVG. Replaces the previous gradient-tile +
                feather-shield construction. The SVG already encodes the
                indigo tile + white "U" monogram + dot + stem, so all we do
                here is size it. Scales crisply at any size. */}
            <LogoMark width={36} height={36} />
            {/* Wordmark — themed (text-foreground) + subtle shadow so it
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
              UniferaHR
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
              onPress={() => {
                setShouldRenderSheet(true);
                setIsRegisterSheetOpen(true);
              }}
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

      {shouldRenderSheet && (
      <BottomSheet
        isOpen={isRegisterSheetOpen}
        onOpenChange={handleRegisterSheetOpenChange}
      >
        <BottomSheet.Portal>
          <BottomSheet.Overlay />
          <BottomSheet.Content
            detached
            bottomInset={sheetBottomInset}
            className="mx-4"
            backgroundClassName="rounded-4xl"
            contentContainerClassName="pb-4 pt-0"
            handleIndicatorClassName="h-0"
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
