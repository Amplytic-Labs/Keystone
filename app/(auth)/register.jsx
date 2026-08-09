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
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';
import { AuthBackground } from '@/components/auth/AuthBackground';
import { FrostedCard } from '@/components/auth/FrostedCard';

/**
 * Register screen — visual sibling of Login.
 *
 * Same blurred-premium-background language, same frosted-glass form card,
 * same GREEN brand color discipline (button gradient, Chip, links), same
 * HeroUI theme tokens via className for all text/surface colors.
 *
 * Fields: full name, work email, employee ID, password (with strength meter),
 * invite code (optional), terms-of-service agreement checkbox.
 */
const StyledFeather = withUniwind(Feather);

// Brand gradient — emerald family, same as login.
const BRAND_GRADIENT = ['#10b981', '#047857'];

export default function RegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { theme } = useUniwind();
  const prevTheme = useRef(theme);

  useFocusEffect(
    useCallback(() => {
      prevTheme.current = theme;
      Uniwind.setTheme('dark');
      return () => Uniwind.setTheme(prevTheme.current);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
  );

  const mutedFg = useThemeColor('muted-foreground');
  const accent = useThemeColor('accent');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  // ── Password strength meter ──────────────────────────────────────────────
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
          {/* Register IS pushed from login, so router.back() is safe here
              (unlike on login which is the auth stack root). */}
          <Pressable
            onPress={() => router.back()}
            hitSlop={16}
            className="absolute top-0 left-0 p-2 rounded-full"
            style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
          >
            <StyledFeather name="chevron-left" size={26} className="text-default-foreground" />
          </Pressable>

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
              New Account · Setup
            </Chip.Label>
          </Chip>
        </Animated.View>

        {/* ── Headline ─────────────────────────────────────────────────────── */}
        <Animated.View
          entering={FadeInUp.duration(700).delay(150)}
          className="items-center mb-6 gap-2"
        >
          <Animated.Text className="text-3xl font-bold text-default-foreground text-center" style={{ letterSpacing: -0.5 }}>
            Create your account.
          </Animated.Text>
          <Animated.Text className="text-sm text-muted-foreground text-center" style={{ maxWidth: 300 }}>
            Join your team on Loomis HRMS — set up your workspace in under a minute.
          </Animated.Text>
        </Animated.View>

        {/* ── Frosted glass form card ──────────────────────────────────────── */}
        <Animated.View
          entering={FadeInDown.duration(700).delay(350).springify().damping(18)}
          className="mb-6"
        >
          <FrostedCard style={styles.card}>
            {/* Full name */}
            <View className="mb-4">
              <TextField isInvalid={!!errors.fullName}>
                <Label>
                  <Label.Text className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Full Name
                  </Label.Text>
                </Label>
                <Input
                  placeholder="Alex Chen"
                  placeholderTextColor={mutedFg}
                  autoCapitalize="words"
                  autoCorrect={false}
                  value={fullName}
                  onChangeText={(v) => {
                    setFullName(v);
                    if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
                  }}
                  className="h-12 rounded-xl bg-surface/60 border border-border/60 text-default-foreground px-3.5"
                />
                {errors.fullName ? (
                  <FieldError className="text-xs mt-1.5">{errors.fullName}</FieldError>
                ) : (
                  <Description className="text-xs mt-1.5 text-muted-foreground">
                    As it appears on your company ID.
                  </Description>
                )}
              </TextField>
            </View>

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
                    if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                  }}
                  className="h-12 rounded-xl bg-surface/60 border border-border/60 text-default-foreground px-3.5"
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
                    <Label.Text className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Employee ID
                    </Label.Text>
                  </Label>
                  <Input
                    placeholder="EMP-1024"
                    placeholderTextColor={mutedFg}
                    autoCapitalize="characters"
                    autoCorrect={false}
                    value={employeeId}
                    onChangeText={(v) => {
                      setEmployeeId(v);
                      if (errors.employeeId) setErrors((p) => ({ ...p, employeeId: undefined }));
                    }}
                    className="h-12 rounded-xl bg-surface/60 border border-border/60 text-default-foreground px-3.5"
                  />
                  {errors.employeeId ? (
                    <FieldError className="text-xs mt-1.5">{errors.employeeId}</FieldError>
                  ) : null}
                </TextField>
              </View>
              <View className="flex-1">
                <TextField>
                  <Label>
                    <Label.Text className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Invite Code
                    </Label.Text>
                  </Label>
                  <Input
                    placeholder="LOOMIS-XXXX"
                    placeholderTextColor={mutedFg}
                    autoCapitalize="characters"
                    autoCorrect={false}
                    value={inviteCode}
                    onChangeText={setInviteCode}
                    className="h-12 rounded-xl bg-surface/60 border border-border/60 text-default-foreground px-3.5"
                  />
                  <Description className="text-xs mt-1.5 text-muted-foreground">
                    Optional · from your HR
                  </Description>
                </TextField>
              </View>
            </View>

            {/* Password + strength meter */}
            <View className="mb-4">
              <TextField isInvalid={!!errors.password}>
                <Label>
                  <Label.Text className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Password
                  </Label.Text>
                </Label>
                <View className="flex-row items-center relative">
                  <Input
                    placeholder="At least 6 characters"
                    placeholderTextColor={mutedFg}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={password}
                    onChangeText={(v) => {
                      setPassword(v);
                      if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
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

                {/* Strength meter — 5 segments */}
                {password.length > 0 && (
                  <View className="flex-row items-center gap-2.5 mt-2">
                    <View className="flex-1 flex-row gap-1">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <View
                          key={i}
                          className="flex-1 h-1 rounded-full"
                          style={{
                            backgroundColor:
                              i < strength.score ? strength.color : 'rgba(226,232,240,0.12)',
                          }}
                        />
                      ))}
                    </View>
                    <Animated.Text
                      className="text-[11px] font-bold uppercase tracking-wide"
                      style={{ color: strength.color }}
                    >
                      {strength.label}
                    </Animated.Text>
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
                <Animated.Text className="text-[13px] leading-[19px] text-muted-foreground">
                  <Animated.Text>I agree to the </Animated.Text>
                  <Animated.Text className="font-semibold" style={{ color: accent }}>
                    Terms of Service
                  </Animated.Text>
                  <Animated.Text> and </Animated.Text>
                  <Animated.Text className="font-semibold" style={{ color: accent }}>
                    Privacy Policy
                  </Animated.Text>
                  <Animated.Text>.</Animated.Text>
                </Animated.Text>
                {errors.terms ? (
                  <Animated.Text className="text-xs text-danger mt-0.5">
                    {errors.terms}
                  </Animated.Text>
                ) : null}
              </View>
            </View>

            {/* Primary register button — green gradient */}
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

        {/* ── SSO divider ──────────────────────────────────────────────────── */}
        <Animated.View entering={FadeInDown.duration(600).delay(550)} className="mb-7">
          <View className="flex-row items-center mb-4 gap-3">
            <Separator className="flex-1 bg-border/40" />
            <Animated.Text className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
              Or sign up with
            </Animated.Text>
            <Separator className="flex-1 bg-border/40" />
          </View>

          <View className="flex-row gap-3">
            <SsoButton name="google" label="Google" />
            <SsoButton name="microsoft" label="Microsoft" />
            <SsoButton name="apple" label="Apple" />
          </View>
        </Animated.View>

        {/* ── Footer — switch to login ─────────────────────────────────────── */}
        <Animated.View entering={FadeIn.duration(700).delay(800)} className="items-center">
          <View className="flex-row items-center">
            <Animated.Text className="text-sm text-muted-foreground">
              Already have an account?
            </Animated.Text>
            <Pressable onPress={() => router.push('/(auth)/login')} hitSlop={8}>
              <Animated.Text className="text-sm font-bold" style={{ color: accent }}>
                {' '}Sign in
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
 * Uses FontAwesome5 brand icons (google / microsoft / apple) — the `brand`
 * prop is required so the glyphs render instead of "noSuchGlyph" warnings.
 */
function SsoButton({ name, label, tintColor = '#ffffff' }) {
  return (
    <Pressable
      onPress={() => {}}
      className="flex-1"
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
    >
      <FrostedCard style={styles.ssoCard} intensity={60}>
        <FontAwesome5 name={name} brand size={16} color={tintColor} />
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
