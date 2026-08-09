import React, { useCallback, useRef, useState } from 'react';
import { StyleSheet, View, Text, Pressable, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Uniwind, useUniwind } from 'uniwind';
import {
  Avatar,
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
} from 'heroui-native';
import { AuthBackground } from '@/components/auth/AuthBackground';
import { FrostedCard } from '@/components/auth/FrostedCard';
import { Icon } from '@/components/ui/icon';

/**
 * Register screen — visual sibling of Login.
 *
 * Same blurred-premium-background language, same frosted-glass form card.
 * Fields: full name, work email, employee ID, password, invite code.
 * Includes password strength meter and terms-of-service agreement checkbox
 * (both HeroUI components used directly).
 */
export default function RegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { theme } = useUniwind();
  const prevTheme = useRef(theme);

  // Force dark theme while on auth screens — matches login.
  useFocusEffect(
    useCallback(() => {
      prevTheme.current = theme;
      Uniwind.setTheme('dark');
      return () => Uniwind.setTheme(prevTheme.current);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
  );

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
    <View style={styles.root}>
      <AuthBackground />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
        keyboardVerticalOffset={insets.top}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Brand mark + tagline ─────────────────────────────────────────── */}
          <Animated.View entering={FadeIn.duration(900)} style={styles.brand}>
            <Pressable
              onPress={() => router.back()}
              hitSlop={16}
              style={({ pressed }) => [styles.backBtn, { opacity: pressed ? 0.6 : 1 }]}
            >
              <Icon icon="feather:chevron-left" size={26} color="#f9fafb" />
            </Pressable>

            <View style={styles.logoRow}>
              <View style={styles.logoMark}>
                <LinearGradient
                  colors={['#3b82f6', '#1d4ed8']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />
                <Icon icon="material-community:shield-check-outline" size={22} color="#ffffff" />
              </View>
              <Text style={styles.logoText}>Loomis HRMS</Text>
            </View>

            <Chip size="sm" className="self-center mt-3 bg-emerald-500/20 border border-emerald-400/30">
              <Chip.Label className="text-emerald-200 uppercase font-semibold tracking-widest text-[10px]">
                New Account · Setup
              </Chip.Label>
            </Chip>
          </Animated.View>

          {/* ── Headline ─────────────────────────────────────────────────────── */}
          <Animated.View
            entering={FadeInUp.duration(700).delay(150)}
            style={styles.headlineWrap}
          >
            <Text style={styles.headline}>Create your account.</Text>
            <Text style={styles.subheadline}>
              Join your team on Loomis HRMS — set up your workspace in under a minute.
            </Text>
          </Animated.View>

          {/* ── Frosted glass form card ──────────────────────────────────────── */}
          <Animated.View
            entering={FadeInDown.duration(700).delay(350).springify().damping(18)}
            style={styles.cardWrap}
          >
            <FrostedCard style={styles.card}>
              {/* Full name */}
              <View style={styles.fieldGap}>
                <TextField isInvalid={!!errors.fullName}>
                  <Label>
                    <Label.Text style={styles.labelText}>Full Name</Label.Text>
                  </Label>
                  <Input
                    placeholder="Alex Chen"
                    placeholderTextColor="rgba(226,232,240,0.45)"
                    autoCapitalize="words"
                    autoCorrect={false}
                    value={fullName}
                    onChangeText={(v) => {
                      setFullName(v);
                      if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
                    }}
                    style={styles.input}
                  />
                  {errors.fullName ? (
                    <FieldError style={styles.errorText}>{errors.fullName}</FieldError>
                  ) : (
                    <Description style={styles.descriptionText}>
                      As it appears on your company ID.
                    </Description>
                  )}
                </TextField>
              </View>

              {/* Email */}
              <View style={styles.fieldGap}>
                <TextField isInvalid={!!errors.email}>
                  <Label>
                    <Label.Text style={styles.labelText}>Work Email</Label.Text>
                  </Label>
                  <Input
                    placeholder="you@company.com"
                    placeholderTextColor="rgba(226,232,240,0.45)"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={email}
                    onChangeText={(v) => {
                      setEmail(v);
                      if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                    }}
                    style={styles.input}
                    inputMode="email"
                  />
                  {errors.email ? (
                    <FieldError style={styles.errorText}>{errors.email}</FieldError>
                  ) : null}
                </TextField>
              </View>

              {/* Employee ID + Invite code (two-up) */}
              <View style={styles.rowGap}>
                <View style={{ flex: 1 }}>
                  <TextField isInvalid={!!errors.employeeId}>
                    <Label>
                      <Label.Text style={styles.labelText}>Employee ID</Label.Text>
                    </Label>
                    <Input
                      placeholder="EMP-1024"
                      placeholderTextColor="rgba(226,232,240,0.45)"
                      autoCapitalize="characters"
                      autoCorrect={false}
                      value={employeeId}
                      onChangeText={(v) => {
                        setEmployeeId(v);
                        if (errors.employeeId) setErrors((p) => ({ ...p, employeeId: undefined }));
                      }}
                      style={styles.input}
                    />
                    {errors.employeeId ? (
                      <FieldError style={styles.errorText}>{errors.employeeId}</FieldError>
                    ) : null}
                  </TextField>
                </View>
                <View style={{ flex: 1 }}>
                  <TextField>
                    <Label>
                      <Label.Text style={styles.labelText}>Invite Code</Label.Text>
                    </Label>
                    <Input
                      placeholder="LOOMIS-XXXX"
                      placeholderTextColor="rgba(226,232,240,0.45)"
                      autoCapitalize="characters"
                      autoCorrect={false}
                      value={inviteCode}
                      onChangeText={setInviteCode}
                      style={styles.input}
                    />
                    <Description style={styles.descriptionText}>
                      Optional · from your HR
                    </Description>
                  </TextField>
                </View>
              </View>

              {/* Password + strength meter */}
              <View style={styles.fieldGap}>
                <TextField isInvalid={!!errors.password}>
                  <Label>
                    <Label.Text style={styles.labelText}>Password</Label.Text>
                  </Label>
                  <View style={styles.inputRow}>
                    <Input
                      placeholder="At least 6 characters"
                      placeholderTextColor="rgba(226,232,240,0.45)"
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      value={password}
                      onChangeText={(v) => {
                        setPassword(v);
                        if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
                      }}
                      style={[styles.input, { flex: 1, paddingRight: 44 }]}
                    />
                    <Pressable
                      onPress={() => setShowPassword((s) => !s)}
                      hitSlop={10}
                      style={styles.eyeBtn}
                    >
                      <Icon
                        icon={showPassword ? 'feather:eye-off' : 'feather:eye'}
                        size={18}
                        color="rgba(226,232,240,0.7)"
                      />
                    </Pressable>
                  </View>

                  {/* Strength meter — 5 segments */}
                  {password.length > 0 && (
                    <View style={styles.strengthWrap}>
                      <View style={styles.strengthBars}>
                        {[0, 1, 2, 3, 4].map((i) => (
                          <View
                            key={i}
                            style={[
                              styles.strengthBar,
                              {
                                backgroundColor:
                                  i < strength.score ? strength.color : 'rgba(226,232,240,0.12)',
                              },
                            ]}
                          />
                        ))}
                      </View>
                      <Text style={[styles.strengthLabel, { color: strength.color }]}>
                        {strength.label}
                      </Text>
                    </View>
                  )}

                  {errors.password ? (
                    <FieldError style={styles.errorText}>{errors.password}</FieldError>
                  ) : null}
                </TextField>
              </View>

              {/* Terms checkbox */}
              <View style={styles.termsRow}>
                <Checkbox
                  isSelected={agreeToTerms}
                  onSelectedChange={setAgreeToTerms}
                />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.termsText}>
                    I agree to the{' '}
                    <Text style={styles.termsLink}>Terms of Service</Text>
                    {' '}and{' '}
                    <Text style={styles.termsLink}>Privacy Policy</Text>.
                  </Text>
                  {errors.terms ? (
                    <Text style={styles.errorText}>{errors.terms}</Text>
                  ) : null}
                </View>
              </View>

              {/* Primary register button */}
              <Button
                size="lg"
                feedbackVariant="scale"
                isDisabled={isSubmitting}
                onPress={handleRegister}
                style={styles.submitBtn}
              >
                <LinearGradient
                  colors={['#3b82f6', '#1d4ed8']}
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
                    <Button.Label style={styles.submitLabel}>Creating account…</Button.Label>
                  </>
                ) : (
                  <>
                    <Button.Label style={styles.submitLabel}>Create account</Button.Label>
                    <Icon icon="feather:arrow-right" size={18} color="#ffffff" />
                  </>
                )}
              </Button>
            </FrostedCard>
          </Animated.View>

          {/* ── SSO divider ──────────────────────────────────────────────────── */}
          <Animated.View entering={FadeInDown.duration(600).delay(550)} style={styles.ssoWrap}>
            <View style={styles.ssoDividerRow}>
              <Separator className="flex-1 bg-white/10" />
              <Text style={styles.ssoDividerText}>OR SIGN UP WITH</Text>
              <Separator className="flex-1 bg-white/10" />
            </View>

            <View style={styles.ssoRow}>
              <Pressable
                onPress={() => {}}
                style={({ pressed }) => [styles.ssoBtn, { opacity: pressed ? 0.7 : 1 }]}
              >
                <FrostedCard style={styles.ssoCard} intensity={50}>
                  <Avatar size="sm" color="default">
                    <Avatar.Fallback style={styles.ssoAvatarFallback}>
                      <Text style={styles.ssoLetter}>G</Text>
                    </Avatar.Fallback>
                  </Avatar>
                  <Text style={styles.ssoLabel}>Google</Text>
                </FrostedCard>
              </Pressable>

              <Pressable
                onPress={() => {}}
                style={({ pressed }) => [styles.ssoBtn, { opacity: pressed ? 0.7 : 1 }]}
              >
                <FrostedCard style={styles.ssoCard} intensity={50}>
                  <Avatar size="sm" color="default">
                    <Avatar.Fallback style={[styles.ssoAvatarFallback, { backgroundColor: '#0078d4' }]}>
                      <Icon icon="fontawesome5:microsoft" size={16} color="#ffffff" />
                    </Avatar.Fallback>
                  </Avatar>
                  <Text style={styles.ssoLabel}>Microsoft</Text>
                </FrostedCard>
              </Pressable>

              <Pressable
                onPress={() => {}}
                style={({ pressed }) => [styles.ssoBtn, { opacity: pressed ? 0.7 : 1 }]}
              >
                <FrostedCard style={styles.ssoCard} intensity={50}>
                  <Avatar size="sm" color="default">
                    <Avatar.Fallback style={[styles.ssoAvatarFallback, { backgroundColor: '#000000' }]}>
                      <Icon icon="fontawesome5:apple" size={16} color="#ffffff" />
                    </Avatar.Fallback>
                  </Avatar>
                  <Text style={styles.ssoLabel}>Apple</Text>
                </FrostedCard>
              </Pressable>
            </View>
          </Animated.View>

          {/* ── Footer — switch to login ─────────────────────────────────────── */}
          <Animated.View entering={FadeIn.duration(700).delay(800)} style={styles.footer}>
            <View style={styles.footerRow}>
              <Text style={styles.footerText}>Already have an account?</Text>
              <Pressable onPress={() => router.push('/(auth)/login')} hitSlop={8}>
                <Text style={styles.footerLink}> Sign in</Text>
              </Pressable>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#070b18',
  },
  scroll: {
    paddingHorizontal: 24,
    flexGrow: 1,
  },
  brand: {
    alignItems: 'center',
    marginBottom: 28,
  },
  backBtn: {
    position: 'absolute',
    top: 0,
    left: 0,
    padding: 8,
    borderRadius: 999,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
  },
  logoMark: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logoText: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.2,
    color: '#f9fafb',
  },
  headlineWrap: {
    alignItems: 'center',
    marginBottom: 24,
    gap: 8,
  },
  headline: {
    fontSize: 30,
    lineHeight: 38,
    fontWeight: '700',
    letterSpacing: -0.5,
    color: '#ffffff',
    textAlign: 'center',
  },
  subheadline: {
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(226,232,240,0.7)',
    textAlign: 'center',
    maxWidth: 300,
  },
  cardWrap: {
    marginBottom: 24,
  },
  card: {
    padding: 20,
    borderRadius: 24,
  },
  fieldGap: {
    marginBottom: 16,
  },
  rowGap: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  labelText: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(226,232,240,0.85)',
    letterSpacing: 0.1,
    marginBottom: 6,
  },
  input: {
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#f9fafb',
    backgroundColor: 'rgba(15,23,42,0.55)',
    borderColor: 'rgba(255,255,255,0.10)',
    borderWidth: 1,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  eyeBtn: {
    position: 'absolute',
    right: 10,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  errorText: {
    fontSize: 12,
    color: '#fca5a5',
    marginTop: 6,
  },
  descriptionText: {
    fontSize: 12,
    color: 'rgba(226,232,240,0.55)',
    marginTop: 6,
  },
  strengthWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
  },
  strengthBars: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
  },
  strengthBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  strengthLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 20,
  },
  termsText: {
    fontSize: 13,
    lineHeight: 19,
    color: 'rgba(226,232,240,0.75)',
  },
  termsLink: {
    color: '#60a5fa',
    fontWeight: '600',
  },
  submitBtn: {
    borderRadius: 14,
    overflow: 'hidden',
    height: 52,
    backgroundColor: 'transparent',
  },
  submitLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 0.1,
    marginHorizontal: 8,
  },
  ssoWrap: {
    marginBottom: 28,
  },
  ssoDividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  ssoDividerText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: 'rgba(226,232,240,0.5)',
  },
  ssoRow: {
    flexDirection: 'row',
    gap: 12,
  },
  ssoBtn: {
    flex: 1,
  },
  ssoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 14,
    borderRadius: 16,
  },
  ssoAvatarFallback: {
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ssoLetter: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2563eb',
  },
  ssoLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#f9fafb',
  },
  footer: {
    marginTop: 'auto',
    alignItems: 'center',
    gap: 14,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: 'rgba(226,232,240,0.7)',
  },
  footerLink: {
    fontSize: 14,
    fontWeight: '700',
    color: '#60a5fa',
  },
});
