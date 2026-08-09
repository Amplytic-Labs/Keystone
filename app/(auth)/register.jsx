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
 * Register screen — visual sibling of Login.
 *
 * Same exact background as HeroUI's paywall (same image, same blur, same
 * bg-black root). Same GREEN brand. Same Ionicons SSO glyphs. No back
 * button. No chip. Card enters with FadeIn (no slide, no spring).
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
 *   • ONLY the "Create your account" headline + subtext are hardcoded DARK
 *     (text-gray-900 / text-gray-700) because they sit over the BRIGHT/white
 *     part of the paywall background image.
 *   • EVERYTHING ELSE is hardcoded white-family (text-white, text-white/60,
 *     text-white/50, text-white/70) because it sits over the DARKER part of
 *     the paywall image.
 *   • The logo text uses text-white + a subtle text shadow.
 *   • Accent green (#10b981) is used for Terms of Service / Privacy Policy
 *     links and the "Sign in" link.
 */
const StyledFeather = withUniwind(Feather);

const BRAND_GRADIENT = ['#10b981', '#047857'];

export default function RegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Hardcoded dark colors — this screen always sits on the dark paywall
  // background image, so white-family colors are correct regardless of the
  // global theme. The ThemeToggle is the ONLY thing that decides the global
  // theme; this screen doesn't touch it.
  const PLACEHOLDER = 'rgba(255,255,255,0.4)';
  const ACCENT = '#10b981';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const calcStrength = (pw) => {
    if (!pw) return { score: 0, label: 'Empty', color: 'rgba(226,232,240,0.2)' };
    let score = 0;
    if (pw.length >= 6) score += 1;
    if (pw.length >= 10) score += 1;
    if (/[A-Z]/.test(pw)) score += 1;
    if (/[0-9]/.test(pw)) score += 1;
    if (/[^a-zA-Z0-9]/.test(pw)) score += 1;
    const map = [
      { label: 'Too short', color: '#ef4444' },
      { label: 'Weak', color: '#f59e0b' },
      { label: 'Fair', color: '#eab308' },
      { label: 'Good', color: '#84cc16' },
      { label: 'Strong', color: '#10b981' },
      { label: 'Excellent', color: '#22c55e' },
    ];
    return { score, ...map[score] };
  };
  const strength = calcStrength(password);

  const validate = () => {
    const next = {};
    if (!fullName.trim()) next.fullName = 'Full name is required';
    if (!email) next.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = 'Enter a valid email';
    if (!employeeId.trim()) next.employeeId = 'Employee ID is required';
    if (!password) next.password = 'Password is required';
    else if (password.length < 6) next.password = 'Min 6 characters';
    if (!agreeToTerms) next.terms = 'Please accept the terms to continue';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleRegister = () => {
    if (!validate()) return;
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      router.replace('/(tabs)');
    }, 1100);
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
        {/* ── Brand mark — DARK text (over bright image area) ─────────────── */}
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
            {/* Logo text — hardcoded white + subtle shadow for visibility
                over the brighter part of the image. */}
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

        {/* ── Headline — DARK text (over bright image area) ────────────────── */}
        <Animated.View
          entering={FadeInUp.duration(700).delay(150)}
          className="items-center mb-6 gap-2"
        >
          <Text
            className="text-3xl font-bold text-gray-900 text-center"
            style={{ letterSpacing: -0.5 }}
          >
            Create your account.
          </Text>
          <Text className="text-sm text-gray-700 text-center" style={{ maxWidth: 300 }}>
            Join your team on Loomis HRMS — set up your workspace in under a minute.
          </Text>
        </Animated.View>

        {/* ── Frosted glass form card — FadeIn, no slide, no spring ───────── */}
        <Animated.View entering={FadeIn.duration(700).delay(350)} className="mb-6">
          <FrostedCard style={styles.card}>
            {/* Full name */}
            <View className="mb-4">
              <TextField isInvalid={!!errors.fullName}>
                <Label>
                  <Label.Text className="text-xs font-semibold uppercase tracking-wider text-white/60">
                    Full Name
                  </Label.Text>
                </Label>
                <Input
                  placeholder="Alex Chen"
                  placeholderTextColor={PLACEHOLDER}
                  autoCapitalize="words"
                  autoCorrect={false}
                  value={fullName}
                  onChangeText={(v) => {
                    setFullName(v);
                    if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
                  }}
                  className="h-12 rounded-xl bg-black/40 border border-white/10 text-white px-3.5"
                />
                {errors.fullName ? (
                  <FieldError className="text-xs mt-1.5">{errors.fullName}</FieldError>
                ) : (
                  <Description className="text-xs mt-1.5 text-white/50">
                    As it appears on your company ID.
                  </Description>
                )}
              </TextField>
            </View>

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
                    if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                  }}
                  className="h-12 rounded-xl bg-black/40 border border-white/10 text-white px-3.5"
                  inputMode="email"
                />
                {errors.email ? (
                  <FieldError className="text-xs mt-1.5">{errors.email}</FieldError>
                ) : null}
              </TextField>
            </View>

            {/* Employee ID + Invite code (two-up) */}
            <View className="flex-row gap-3 mb-4">
              <View className="flex-1">
                <TextField isInvalid={!!errors.employeeId}>
                  <Label>
                    <Label.Text className="text-xs font-semibold uppercase tracking-wider text-white/60">
                      Employee ID
                    </Label.Text>
                  </Label>
                  <Input
                    placeholder="EMP-1024"
                    placeholderTextColor={PLACEHOLDER}
                    autoCapitalize="characters"
                    autoCorrect={false}
                    value={employeeId}
                    onChangeText={(v) => {
                      setEmployeeId(v);
                      if (errors.employeeId) setErrors((p) => ({ ...p, employeeId: undefined }));
                    }}
                    className="h-12 rounded-xl bg-black/40 border border-white/10 text-white px-3.5"
                  />
                  {errors.employeeId ? (
                    <FieldError className="text-xs mt-1.5">{errors.employeeId}</FieldError>
                  ) : null}
                </TextField>
              </View>
              <View className="flex-1">
                <TextField>
                  <Label>
                    <Label.Text className="text-xs font-semibold uppercase tracking-wider text-white/60">
                      Invite Code
                    </Label.Text>
                  </Label>
                  <Input
                    placeholder="LOOMIS-XXXX"
                    placeholderTextColor={PLACEHOLDER}
                    autoCapitalize="characters"
                    autoCorrect={false}
                    value={inviteCode}
                    onChangeText={setInviteCode}
                    className="h-12 rounded-xl bg-black/40 border border-white/10 text-white px-3.5"
                  />
                  <Description className="text-xs mt-1.5 text-white/50">
                    Optional · from your HR
                  </Description>
                </TextField>
              </View>
            </View>

            {/* Password + strength meter */}
            <View className="mb-4">
              <TextField isInvalid={!!errors.password}>
                <Label>
                  <Label.Text className="text-xs font-semibold uppercase tracking-wider text-white/60">
                    Password
                  </Label.Text>
                </Label>
                <View className="flex-row items-center relative">
                  <Input
                    placeholder="At least 6 characters"
                    placeholderTextColor={PLACEHOLDER}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={password}
                    onChangeText={(v) => {
                      setPassword(v);
                      if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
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

                {password.length > 0 && (
                  <View className="flex-row items-center gap-2.5 mt-2">
                    <View className="flex-1 flex-row gap-1">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <View
                          key={i}
                          className="flex-1 h-1 rounded-full"
                          style={{
                            backgroundColor:
                              i < strength.score ? strength.color : 'rgba(255,255,255,0.12)',
                          }}
                        />
                      ))}
                    </View>
                    <Text
                      className="text-[11px] font-bold uppercase tracking-wide"
                      style={{ color: strength.color }}
                    >
                      {strength.label}
                    </Text>
                  </View>
                )}

                {errors.password ? (
                  <FieldError className="text-xs mt-1.5">{errors.password}</FieldError>
                ) : null}
              </TextField>
            </View>

            {/* Terms checkbox */}
            <View className="flex-row items-start gap-2.5 mb-5">
              <Checkbox
                isSelected={agreeToTerms}
                onSelectedChange={setAgreeToTerms}
              />
              <View className="flex-1 gap-0.5">
                <Text className="text-[13px] leading-[19px] text-white/70">
                  <Text>I agree to the </Text>
                  <Text className="font-semibold" style={{ color: ACCENT }}>
                    Terms of Service
                  </Text>
                  <Text> and </Text>
                  <Text className="font-semibold" style={{ color: ACCENT }}>
                    Privacy Policy
                  </Text>
                  <Text>.</Text>
                </Text>
                {errors.terms ? (
                  <Text className="text-xs text-danger mt-0.5">{errors.terms}</Text>
                ) : null}
              </View>
            </View>

            {/* Primary register button */}
            <Button
              size="lg"
              feedbackVariant="scale"
              isDisabled={isSubmitting}
              onPress={handleRegister}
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
                    Creating account…
                  </Button.Label>
                </>
              ) : (
                <>
                  <Button.Label className="text-base font-bold text-white mx-2">
                    Create account
                  </Button.Label>
                  <StyledFeather name="arrow-right" size={18} className="text-white" />
                </>
              )}
            </Button>
          </FrostedCard>
        </Animated.View>

        {/* ── SSO divider — Ionicons logo glyphs ───────────────────────────── */}
        <Animated.View entering={FadeIn.duration(600).delay(550)} className="mb-7">
          <View className="flex-row items-center mb-4 gap-3">
            <Separator className="flex-1 bg-white/15" />
            <Text className="text-[10px] font-bold tracking-widest text-white/50 uppercase">
              Or sign up with
            </Text>
            <Separator className="flex-1 bg-white/15" />
          </View>

          <View className="flex-row gap-3">
            <SsoButton icon="logo-google" label="Google" />
            <SsoButton icon="logo-microsoft" label="Microsoft" />
            <SsoButton icon="logo-apple" label="Apple" />
          </View>
        </Animated.View>

        {/* ── Footer — switch to login ─────────────────────────────────────── */}
        <Animated.View entering={FadeIn.duration(700).delay(800)} className="items-center">
          <View className="flex-row items-center">
            <Text className="text-sm text-white/70">Already have an account?</Text>
            <Pressable onPress={() => router.push('/(auth)/login')} hitSlop={8}>
              <Text className="text-sm font-bold" style={{ color: ACCENT }}>
                {' '}Sign in
              </Text>
            </Pressable>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

/**
 * SsoButton — frosted glass pill with an Ionicons logo glyph.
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
