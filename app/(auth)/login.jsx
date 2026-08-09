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
  Chip,
  ControlField,
  Description,
  FieldError,
  Input,
  Label,
  PressableFeedback,
  Separator,
  Spinner,
  Switch,
  TextField,
  useThemeColor,
} from 'heroui-native';
import { AuthBackground } from '@/components/auth/AuthBackground';
import { FrostedCard } from '@/components/auth/FrostedCard';
import { Icon } from '@/components/ui/icon';

/**
 * Login screen — inspired by HeroUI's paywall showcase.
 *
 * Visual: deep navy blurred background image + frosted-glass form card.
 * Components: every interactive element is a HeroUI native component
 * (TextField + Label + Input, ControlField + Switch, Button with gradient
 * + ripple feedback, Avatar for SSO options, Chip for the "Pro" badge,
 * Separator for the SSO divider, Spinner for the loading state).
 */
export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { theme } = useUniwind();
  const prevTheme = useRef(theme);
  const [mutedThemeColor, accentThemeColor] = useThemeColor(['muted', 'accent']);

  // Force dark theme while on auth screens — the premium dark look is the
  // whole point of the design. Restore previous theme on blur.
  useFocusEffect(
    useCallback(() => {
      prevTheme.current = theme;
      Uniwind.setTheme('dark');
      return () => Uniwind.setTheme(prevTheme.current);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
  );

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
              style={({ pressed }) => [
                styles.backBtn,
                { opacity: pressed ? 0.6 : 1 },
              ]}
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

            <Chip size="sm" className="self-center mt-3 bg-sky-500/20 border border-sky-400/30">
              <Chip.Label className="text-sky-200 uppercase font-semibold tracking-widest text-[10px]">
                Precision HR · Secure Sign-in
              </Chip.Label>
            </Chip>
          </Animated.View>

          {/* ── Welcome headline ─────────────────────────────────────────────── */}
          <Animated.View
            entering={FadeInUp.duration(700).delay(150)}
            style={styles.headlineWrap}
          >
            <Text style={styles.headline}>Welcome back.</Text>
            <Text style={styles.subheadline}>
              Sign in to your workspace to continue where you left off.
            </Text>
          </Animated.View>

          {/* ── Frosted glass form card ──────────────────────────────────────── */}
          <Animated.View
            entering={FadeInDown.duration(700)
              .delay(350)
              .springify()
              .damping(18)}
            style={styles.cardWrap}
          >
            <FrostedCard style={styles.card}>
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
                      if (errors.email) setErrors((p) => ({ ...p, email: '' }));
                    }}
                    style={styles.input}
                    inputMode="email"
                  />
                  {errors.email ? (
                    <FieldError style={styles.errorText}>{errors.email}</FieldError>
                  ) : (
                    <Description style={styles.descriptionText}>
                      Use your company-issued email address.
                    </Description>
                  )}
                </TextField>
              </View>

              {/* Password */}
              <View style={styles.fieldGap}>
                <TextField isInvalid={!!errors.password}>
                  <Label>
                    <Label.Text style={styles.labelText}>Password</Label.Text>
                  </Label>
                  <View style={styles.inputRow}>
                    <Input
                      placeholder="••••••••"
                      placeholderTextColor="rgba(226,232,240,0.45)"
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      value={password}
                      onChangeText={(v) => {
                        setPassword(v);
                        if (errors.password) setErrors((p) => ({ ...p, password: '' }));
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
                  {errors.password ? (
                    <FieldError style={styles.errorText}>{errors.password}</FieldError>
                  ) : null}
                </TextField>
              </View>

              {/* Remember me + forgot password */}
              <View style={styles.rememberRow}>
                <ControlField
                  isSelected={rememberMe}
                  onSelectedChange={setRememberMe}
                  style={styles.controlField}
                >
                  <Label>
                    <Label.Text style={styles.rememberText}>Remember me</Label.Text>
                  </Label>
                  <ControlField.Indicator>
                    <Switch
                      className="w-10"
                      animation={{
                        backgroundColor: {
                          // OFF → muted (dark navy in dark theme)
                          // ON  → accent (Precision HR Action Blue)
                          value: [mutedThemeColor, accentThemeColor],
                        },
                      }}
                    >
                      <Switch.Thumb
                        className="size-5"
                        animation={{
                          // Thumb stays white in both states — high contrast
                          // against both the muted-off and accent-on backgrounds.
                          backgroundColor: { value: ['#ffffff', '#ffffff'] },
                        }}
                      />
                    </Switch>
                  </ControlField.Indicator>
                </ControlField>
                <Pressable hitSlop={8} onPress={() => {}}>
                  <Text style={styles.forgotText}>Forgot password?</Text>
                </Pressable>
              </View>

              {/* Primary sign-in button — gradient + ripple (paywall style) */}
              <Button
                size="lg"
                feedbackVariant="scale"
                isDisabled={isSubmitting}
                onPress={handleSignIn}
                style={styles.signInBtn}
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
                    <Button.Label style={styles.signInLabel}>Signing in…</Button.Label>
                  </>
                ) : (
                  <>
                    <Button.Label style={styles.signInLabel}>Sign in</Button.Label>
                    <Icon icon="feather:arrow-right" size={18} color="#ffffff" />
                  </>
                )}
              </Button>
            </FrostedCard>
          </Animated.View>

          {/* ── SSO row ──────────────────────────────────────────────────────── */}
          <Animated.View
            entering={FadeInDown.duration(600).delay(550)}
            style={styles.ssoWrap}
          >
            <View style={styles.ssoDividerRow}>
              <Separator className="flex-1 bg-white/10" />
              <Text style={styles.ssoDividerText}>OR CONTINUE WITH</Text>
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

          {/* ── Footer — switch to register ──────────────────────────────────── */}
          <Animated.View
            entering={FadeIn.duration(700).delay(800)}
            style={styles.footer}
          >
            <View style={styles.footerRow}>
              <Text style={styles.footerText}>Don't have an account?</Text>
              <Pressable onPress={() => router.push('/(auth)/register')} hitSlop={8}>
                <Text style={styles.footerLink}> Create one</Text>
              </Pressable>
            </View>

            <View style={styles.legalRow}>
              <Pressable onPress={() => {}}>
                <Text style={styles.legalText}>Terms of Use</Text>
              </Pressable>
              <Text style={styles.legalDot}>•</Text>
              <Pressable onPress={() => {}}>
                <Text style={styles.legalText}>Privacy Policy</Text>
              </Pressable>
              <Text style={styles.legalDot}>•</Text>
              <Pressable onPress={() => {}}>
                <Text style={styles.legalText}>Need help?</Text>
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
    maxWidth: 280,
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
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  controlField: {
    gap: 8,
  },
  rememberText: {
    fontSize: 13,
    color: 'rgba(226,232,240,0.85)',
    fontWeight: '500',
  },
  forgotText: {
    fontSize: 13,
    color: '#60a5fa',
    fontWeight: '600',
  },
  signInBtn: {
    borderRadius: 14,
    overflow: 'hidden',
    height: 52,
    backgroundColor: 'transparent',
  },
  signInLabel: {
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
  legalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legalText: {
    fontSize: 11,
    color: 'rgba(226,232,240,0.45)',
  },
  legalDot: {
    fontSize: 11,
    color: 'rgba(226,232,240,0.3)',
  },
});
