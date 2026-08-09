import React, { useCallback, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Uniwind, useUniwind, withUniwind } from 'uniwind';
import {
  Button,
  Checkbox,
  Chip,
  ControlField,
  Description,
  FieldError,
  Input,
  Label,
  PressableFeedback,
  Separator,
  Spinner,
  TextField,
  useThemeColor,
} from 'heroui-native';
import Feather from '@react-native-vector-icons/feather';
import { AuthBackground } from '@/components/auth/AuthBackground';
import { FrostedCard } from '@/components/auth/FrostedCard';

/**
 * Login screen — Precision HR.
 *
 * Visual language mirrors HeroUI's paywall showcase:
 *   • full-bleed blurred background image on `bg-background`
 *   • frosted-glass form card (GlassView) for the inputs
 *   • primary action = filled green button (brand color) with scale feedback
 *   • SSO row = frosted glass pills with FontAwesome5 brand glyphs
 *
 * Color discipline:
 *   • Brand color comes from HeroUI's `--accent` token (GREEN oklch(70% 0.170
 *     150) on dark). The button gradient reuses the same family
 *     (#10b981 emerald-500 → #047857 emerald-700) so the brand reads
 *     consistently across both the themed components (Chip, Checkbox,
 *     ControlField) and the gradient button.
 *   • Text colors come from HeroUI tokens via `useThemeColor`:
 *       - default-foreground  → primary copy
 *       - muted-foreground    → secondary copy
 *       - accent              → links, brand accents
 *   No raw hex / rgba for text — that was the source of the "trash" look.
 *
 * No back button on login — it IS the entry point of the (auth) stack, so
 * `router.back()` would throw "GO_BACK was not handled by any navigator".
 */
const StyledFeather = withUniwind(Feather);

// Brand gradient — emerald family. Picked so that the button visually matches
// the oklch accent token in `global.css` (dark theme: oklch(70% 0.170 150) ≈
// #34d399). A 2-stop gradient from #10b981 → #047857 keeps contrast for white
// label text while adding depth, exactly like the paywall's primary action.
const BRAND_GRADIENT = ['#10b981', '#047857'];

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { theme } = useUniwind();
  const prevTheme = useRef(theme);

  // Force dark theme on auth screens — the premium dark look is the whole
  // point of the design. Restore previous theme on blur so the rest of the
  // app (when it exists) doesn't get stuck in dark.
  useFocusEffect(
    useCallback(() => {
      prevTheme.current = theme;
      Uniwind.setTheme('dark');
      return () => Uniwind.setTheme(prevTheme.current);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
  );

  // Resolve HeroUI semantic color tokens at runtime — used for any color that
  // has to live inside StyleSheet (where className can't reach).
  const defaultFg = useThemeColor('default-foreground');
  const mutedFg = useThemeColor('muted-foreground');
  const accent = useThemeColor('accent');
  const accentSoft = useThemeColor('accent-soft');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({ email: '', password: '' });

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
    // Simulate network roundtrip — real auth would go here.
    setTimeout(() => {
      setIsSubmitting(false);
      router.replace('/(tabs)');
    }, 900);
  };

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      <AuthBackground />

      <ScrollView
        className="flex-1"
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 24 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Brand mark + tagline ─────────────────────────────────────────── */}
        <Animated.View entering={FadeIn.duration(900)} className="items-center mb-7">
          <View className="flex-row items-center gap-2.5">
            <View style={styles.logoMark}>
              <LinearGradient
                colors={BRAND_GRADIENT}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <StyledFeather name="shield" size={20} className="text-white" />
            </View>
            <Animated.Text
              className="text-xl font-bold text-default-foreground"
              style={{ letterSpacing: -0.3 }}
            >
              Loomis HRMS
            </Animated.Text>
          </View>

          <Chip
            size="sm"
            className="self-center mt-3 bg-accent-soft border border-accent/30"
          >
            <Chip.Label className="text-accent uppercase font-semibold tracking-widest text-[10px]">
              Precision HR · Secure Sign-in
            </Chip.Label>
          </Chip>
        </Animated.View>

        {/* ── Welcome headline ─────────────────────────────────────────────── */}
        <Animated.View
          entering={FadeInUp.duration(700).delay(150)}
          className="items-center mb-6 gap-2"
        >
          <Animated.Text className="text-3xl font-bold text-default-foreground text-center" style={{ letterSpacing: -0.5 }}>
            Welcome back.
          </Animated.Text>
          <Animated.Text className="text-sm text-muted-foreground text-center" style={{ maxWidth: 280 }}>
            Sign in to your workspace to continue where you left off.
          </Animated.Text>
        </Animated.View>

        {/* ── Frosted glass form card ──────────────────────────────────────── */}
        <Animated.View
          entering={FadeInDown.duration(700).delay(350).springify().damping(18)}
          className="mb-6"
        >
          <FrostedCard style={styles.card}>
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
                  placeholderTextColor={mutedFg}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={email}
                  onChangeText={(v) => {
                    setEmail(v);
                    if (errors.email) setErrors((p) => ({ ...p, email: '' }));
                  }}
                  className="h-12 rounded-xl bg-surface/60 border border-border/60 text-default-foreground px-3.5"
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
                    placeholderTextColor={mutedFg}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={password}
                    onChangeText={(v) => {
                      setPassword(v);
                      if (errors.password) setErrors((p) => ({ ...p, password: '' }));
                    }}
                    className="flex-1 h-12 rounded-xl bg-surface/60 border border-border/60 text-default-foreground px-3.5"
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

            {/* Remember me + forgot password */}
            <View className="flex-row items-center justify-between mb-5">
              <ControlField
                isSelected={rememberMe}
                onSelectedChange={setRememberMe}
                className="gap-2"
              >
                <ControlField.Indicator>
                  {/* Checkbox inherits HeroUI accent (GREEN) automatically —
                      no manual color wiring needed. */}
                  <Checkbox />
                </ControlField.Indicator>
                <Label>
                  <Label.Text className="text-sm text-default-foreground font-medium">
                    Remember me
                  </Label.Text>
                </Label>
              </ControlField>
              <Pressable hitSlop={8} onPress={() => {}}>
                <Animated.Text className="text-sm font-semibold" style={{ color: accent }}>
                  Forgot password?
                </Animated.Text>
              </Pressable>
            </View>

            {/* Primary sign-in button — green gradient + scale feedback
                (paywall aesthetic, brand color) */}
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

        {/* ── SSO row — frosted glass pills with brand glyphs ─────────────── */}
        <Animated.View entering={FadeInDown.duration(600).delay(550)} className="mb-7">
          <View className="flex-row items-center mb-4 gap-3">
            <Separator className="flex-1 bg-border/40" />
            <Animated.Text className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
              Or continue with
            </Animated.Text>
            <Separator className="flex-1 bg-border/40" />
          </View>

          <View className="flex-row gap-3">
            <SsoButton
              library="fontawesome5"
              name="google"
              brand
              label="Google"
              tintColor="#ffffff"
            />
            <SsoButton
              library="fontawesome5"
              name="microsoft"
              brand
              label="Microsoft"
              tintColor="#ffffff"
            />
            <SsoButton
              library="fontawesome5"
              name="apple"
              brand
              label="Apple"
              tintColor="#ffffff"
            />
          </View>
        </Animated.View>

        {/* ── Footer — switch to register + legal ─────────────────────────── */}
        <Animated.View entering={FadeIn.duration(700).delay(800)} className="items-center gap-3.5">
          <View className="flex-row items-center">
            <Animated.Text className="text-sm text-muted-foreground">
              Don't have an account?
            </Animated.Text>
            <Pressable onPress={() => router.push('/(auth)/register')} hitSlop={8}>
              <Animated.Text className="text-sm font-bold" style={{ color: accent }}>
                {' '}Create one
              </Animated.Text>
            </Pressable>
          </View>

          <View className="flex-row items-center gap-1.5">
            <Pressable onPress={() => {}}>
              <Animated.Text className="text-[11px] text-muted-foreground">
                Terms of Use
              </Animated.Text>
            </Pressable>
            <Animated.Text className="text-muted-foreground">·</Animated.Text>
            <Pressable onPress={() => {}}>
              <Animated.Text className="text-[11px] text-muted-foreground">
                Privacy Policy
              </Animated.Text>
            </Pressable>
            <Animated.Text className="text-muted-foreground">·</Animated.Text>
            <Pressable onPress={() => {}}>
              <Animated.Text className="text-[11px] text-muted-foreground">
                Need help?
              </Animated.Text>
            </Pressable>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

/**
 * SsoButton — single frosted-glass pill for a social sign-in provider.
 *
 * Replaces the previous "Pressable → FrostedCard → Avatar → Avatar.Fallback
 * → Text" chain with a flat, theme-correct implementation:
 *   • FrostedCard gives the glass background + hairline border
 *   • FontAwesome5 brand icon (google / microsoft / apple) renders correctly
 *     because `brand` is now plumbed through the Icon wrapper
 *   • Label uses `text-default-foreground` so it tracks the dark theme
 *
 * `tintColor` is kept as a prop in case a provider needs a colored glyph
 * (e.g., Google's 4-color logo) — by default we use white for the dark
 * frosted glass.
 */
function SsoButton({ library, name, brand, label, tintColor = '#ffffff' }) {
  // Lazy import the icon family — keeps the hot path clean and avoids
  // requiring every icon family in the Icon wrapper for SSO usage.
  const IconFamily = React.useMemo(() => {
    if (library === 'fontawesome5') {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const FA5 = require('@react-native-vector-icons/fontawesome5').FontAwesome5;
      return FA5;
    }
    return null;
  }, [library]);

  return (
    <Pressable
      onPress={() => {}}
      className="flex-1"
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
    >
      <FrostedCard style={styles.ssoCard} intensity={60}>
        {IconFamily && (
          <IconFamily name={name} brand={brand} size={16} color={tintColor} />
        )}
        <Animated.Text className="text-[13px] font-semibold text-default-foreground">
          {label}
        </Animated.Text>
      </FrostedCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 24,
    flexGrow: 1,
  },
  logoMark: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  card: {
    padding: 20,
    borderRadius: 24,
  },
  ssoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 16,
  },
});
