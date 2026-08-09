import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { withUniwind } from 'uniwind';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import Feather from '@react-native-vector-icons/feather';
import {
  Button,
  Checkbox,
  ControlField,
  Description,
  FieldError,
  Input,
  Label,
  PressableFeedback,
  Separator,
  Spinner,
  TextField,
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
 *   • SSO row: frosted glass pills with Ionicons logo glyphs (regular set —
 *     no brand prop needed, no missing-glyph warnings)
 *
 * No back button. No chip. No improvisation.
 *
 * THEME DISCIPLINE (critical):
 * This screen does NOT force the global theme. It uses HARDCODED dark
 * colors (white-family text, white/60 labels) because it always sits on
 * the dark paywall background image. The global uniwind theme stays
 * whatever the user chose via the ThemeToggle — so navigating to auth
 * and back does NOT leak a theme change.
 *
 * The ThemeToggle is the ONLY thing that decides the theme. This screen
 * just happens to look dark because its content is hardcoded for the
 * dark paywall image, regardless of the global theme.
 *
 * Text color discipline (per user clarification):
 *   • ONLY the "Welcome back" headline + subtext are hardcoded DARK
 *     (text-gray-900 / text-gray-700) because they sit over the BRIGHT/white
 *     part of the paywall background image.
 *   • EVERYTHING ELSE is hardcoded white-family (text-white, text-white/60,
 *     text-white/50, text-white/70) because it sits over the DARKER part of
 *     the paywall image (inside the frosted card, footer area).
 *   • The logo text uses text-white + a subtle text shadow for visibility.
 *   • Accent green (#10b981) is used for links / brand accents.
 */
const StyledFeather = withUniwind(Feather);

// Brand gradient — emerald family. Matches the oklch(70% 0.170 150) accent
// token in global.css dark theme so the button reads as the same GREEN as
// the themed Checkbox / ControlField / links.
const BRAND_GRADIENT = ['#10b981', '#047857'];

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Hardcoded dark colors — this screen always sits on the dark paywall
  // background image, so white-family colors are correct regardless of the
  // global theme. The ThemeToggle is the ONLY thing that decides the global
  // theme; this screen doesn't touch it.
  //   • #ffffff       — primary text (input values, remember me, SSO labels)
  //   • rgba(255,255,255,0.6) — labels, descriptions, eye toggle icon
  //   • rgba(255,255,255,0.5) — muted footer text, legal links, separators text
  //   • rgba(255,255,255,0.4) — placeholder text (visible against bg-black/40)
  //   • #10b981       — accent green for links (Forgot password, Create one)
  const PLACEHOLDER = 'rgba(255,255,255,0.4)';
  const ACCENT = '#10b981';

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
    setTimeout(() => {
      setIsSubmitting(false);
      router.replace('/(tabs)');
    }, 900);
  };

  return (
    <View className="flex-1 bg-black" style={{ paddingTop: insets.top }}>
      <AuthBackground />

      <ScrollView
        className="flex-1"
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Brand mark — DARK text (sits over the bright part of the image) ── */}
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
            {/* Logo text — hardcoded white + subtle shadow so it's visible
                even over the brighter part of the paywall image. */}
            <Text
              className="text-xl font-bold text-white"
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
          <FrostedCard style={styles.card}>
            {/* Email */}
            <View className="mb-4">
              <TextField isInvalid={!!errors.email}>
                <Label>
                  <Label.Text className="text-xs font-semibold uppercase tracking-wider text-white/60">
                    Work Email
                  </Label.Text>
                </Label>
                <Input
                  placeholder="you@company.com"
                  placeholderTextColor={PLACEHOLDER}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={email}
                  onChangeText={(v) => {
                    setEmail(v);
                    if (errors.email) setErrors((p) => ({ ...p, email: '' }));
                  }}
                  className="h-12 rounded-xl bg-black/40 border border-white/10 text-white px-3.5"
                  inputMode="email"
                />
                {errors.email ? (
                  <FieldError className="text-xs mt-1.5">{errors.email}</FieldError>
                ) : (
                  <Description className="text-xs mt-1.5 text-white/50">
                    Use your company-issued email address.
                  </Description>
                )}
              </TextField>
            </View>

            {/* Password */}
            <View className="mb-4">
              <TextField isInvalid={!!errors.password}>
                <Label>
                  <Label.Text className="text-xs font-semibold uppercase tracking-wider text-white/60">
                    Password
                  </Label.Text>
                </Label>
                <View className="flex-row items-center relative">
                  <Input
                    placeholder="••••••••"
                    placeholderTextColor={PLACEHOLDER}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={password}
                    onChangeText={(v) => {
                      setPassword(v);
                      if (errors.password) setErrors((p) => ({ ...p, password: '' }));
                    }}
                    className="flex-1 h-12 rounded-xl bg-black/40 border border-white/10 text-white px-3.5"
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
                      className="text-white/60"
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
                  <Label.Text className="text-sm text-white font-medium">
                    Remember me
                  </Label.Text>
                </Label>
              </ControlField>
              <Pressable
                hitSlop={8}
                onPress={() => {}}
                className="flex-shrink-0 ml-2"
              >
                <Text className="text-sm font-semibold" style={{ color: ACCENT }}>
                  Forgot password?
                </Text>
              </Pressable>
            </View>

            {/* Primary sign-in button — green gradient + scale feedback */}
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

        {/* ── SSO row — Ionicons logo glyphs (regular set, no brand prop) ─── */}
        <Animated.View entering={FadeIn.duration(600).delay(550)} className="mb-7">
          <View className="flex-row items-center mb-4 gap-3">
            <Separator className="flex-1 bg-white/15" />
            <Text className="text-[10px] font-bold tracking-widest text-white/50 uppercase">
              Or continue with
            </Text>
            <Separator className="flex-1 bg-white/15" />
          </View>

          <View className="flex-row gap-3">
            <SsoButton icon="logo-google" label="Google" />
            <SsoButton icon="logo-microsoft" label="Microsoft" />
            <SsoButton icon="logo-apple" label="Apple" />
          </View>
        </Animated.View>

        {/* ── Footer — switch to register + legal ─────────────────────────── */}
        <Animated.View entering={FadeIn.duration(700).delay(800)} className="items-center gap-3.5">
          <View className="flex-row items-center">
            <Text className="text-sm text-white/70">Don't have an account?</Text>
            <Pressable onPress={() => router.push('/(auth)/register')} hitSlop={8}>
              <Text className="text-sm font-bold" style={{ color: ACCENT }}>
                {' '}Create one
              </Text>
            </Pressable>
          </View>

          <View className="flex-row items-center gap-1.5">
            <Pressable onPress={() => {}}>
              <Text className="text-[11px] text-white/50">Terms of Use</Text>
            </Pressable>
            <Text className="text-white/40">·</Text>
            <Pressable onPress={() => {}}>
              <Text className="text-[11px] text-white/50">Privacy Policy</Text>
            </Pressable>
            <Text className="text-white/40">·</Text>
            <Pressable onPress={() => {}}>
              <Text className="text-[11px] text-white/50">Need help?</Text>
            </Pressable>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

/**
 * SsoButton — frosted glass pill with an Ionicons logo glyph.
 *
 * Ionicons ships google/microsoft/apple as `logo-google` / `logo-microsoft` /
 * `logo-apple` in the REGULAR icon set — no `brand` prop needed, no missing
 * glyph warnings. This is the correct icon library for SSO logos in RN.
 *
 * Colors are hardcoded white because the pill sits on the dark paywall bg.
 */
function SsoButton({ icon, label }) {
  return (
    <Pressable
      onPress={() => {}}
      className="flex-1"
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
    >
      <FrostedCard style={styles.ssoCard} intensity={60}>
        <Ionicons name={icon} size={16} color="#ffffff" />
        <Text className="text-[13px] font-semibold text-white">{label}</Text>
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
