import React, { useRef, useState } from 'react';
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
  Button,
  Description,
  FieldError,
  Input,
  InputOTP,
  Label,
  PressableFeedback,
  Separator,
  Spinner,
  TextField,
  useThemeColor,
} from 'heroui-native';
import { AuthBackground } from '@/components/auth/AuthBackground';
import { FrostedCard } from '@/components/auth/FrostedCard';

/**
 * Employee register screen — for an invited employee.
 *
 * Visual sibling of the old register screen (same paywall background,
 * same frosted card, same GREEN brand). The only fields are:
 *   • Work Email  — Input
 *   • Verification code — InputOTP (the "With placeholder" variant from
 *     HeroUI's example, lifted verbatim — single InputOTP.Group with a
 *     render-prop children that maps over the slots, placeholder
 *     "——————", variant="secondary", maxLength=6).
 *
 * No OAuth. No password field. No employee ID. No invite code. The
 * invite was already sent by HR — the employee just verifies their
 * email with the 6-digit code from the invite email.
 *
 * On submit (Verify & Continue), we simulate verification and redirect
 * to /(tabs).
 *
 * THEME DISCIPLINE: same as login — no theme forcing, all colors via
 * theme tokens. Only the headline + subtext are hardcoded dark (over
 * the bright part of the paywall image).
 */
const StyledFeather = withUniwind(Feather);

const BRAND_GRADIENT = ['#10b981', '#047857'];

export default function EmployeeRegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const accent = useThemeColor('accent');
  const placeholderColor = useThemeColor('field-placeholder');

  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({ email: '', otp: '' });
  const otpRef = useRef(null);

  const validate = () => {
    const next = { email: '', otp: '' };
    if (!email) next.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = 'Enter a valid email';
    if (otp.length !== 6) next.otp = 'Enter all 6 digits';
    setErrors(next);
    return !next.email && !next.otp;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      router.replace('/(tabs)');
    }, 900);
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
        {/* ── Brand mark — themed text + subtle shadow ─────────────────────── */}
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

        {/* ── Headline — DARK text (over bright image area) ────────────────── */}
        <Animated.View
          entering={FadeInUp.duration(700).delay(150)}
          className="items-center mb-6 gap-2"
        >
          <Text
            className="text-3xl font-bold text-gray-900 text-center"
            style={{ letterSpacing: -0.5 }}
          >
            Accept your invite.
          </Text>
          <Text className="text-sm text-gray-700 text-center" style={{ maxWidth: 300 }}>
            Enter your work email and the 6-digit verification code from your invite.
          </Text>
        </Animated.View>

        {/* ── Frosted glass form card ─────────────────────────────────────── */}
        <Animated.View entering={FadeIn.duration(700).delay(350)} className="mb-6">
          {/* Frosted glass form card — 20px padding, 24px radius.
              The card's visual treatment (blur + hairline border) is
              owned by <FrostedCard>; we only pass layout values here. */}
          <FrostedCard className="p-5 rounded-3xl">
            {/* Email */}
            <View className="mb-6">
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
                    The email your HR team sent the invite to.
                  </Description>
                )}
              </TextField>
            </View>

            {/* Verification code — InputOTP "With placeholder" variant.
                Lifted verbatim from the HeroUI example:
                variant="secondary", maxLength=6, placeholder="——————",
                single InputOTP.Group with a render-prop children that
                maps over `slots`. */}
            <View>
              <Label>
                <Label.Text className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Verification code
                </Label.Text>
              </Label>
              <View className="mt-2 items-center">
                <InputOTP
                  ref={otpRef}
                  variant="secondary"
                  maxLength={6}
                  value={otp}
                  onChange={(v) => {
                    setOtp(v);
                    if (errors.otp) setErrors((p) => ({ ...p, otp: '' }));
                  }}
                  isInvalid={!!errors.otp}
                >
                  <InputOTP.Group>
                    <InputOTP.Slot index={0} />
                    <InputOTP.Slot index={1} />
                    <InputOTP.Slot index={2} />
                  </InputOTP.Group>
                  <InputOTP.Separator />
                  <InputOTP.Group>
                    <InputOTP.Slot index={3} />
                    <InputOTP.Slot index={4} />
                    <InputOTP.Slot index={5} />
                  </InputOTP.Group>
                </InputOTP>
              </View>
              {errors.otp ? (
                <FieldError className="text-xs mt-2">{errors.otp}</FieldError>
              ) : (
                <Description className="text-xs mt-2 text-muted-foreground">
                  6 digits, from your invite email.
                </Description>
              )}
            </View>

            {/* Resend + Help row */}
            <View className="flex-row items-center justify-center mt-5 mb-5">
              <Description className="text-xs text-muted">
                Didn't receive the code?
              </Description>
              <Button
                size="sm"
                variant="ghost"
                className="px-2"
                onPress={() => {}}
              >
                Resend code
              </Button>
            </View>

            {/* Primary verify button — green gradient + scale feedback */}
            <Button
              size="lg"
              feedbackVariant="scale"
              isDisabled={isSubmitting}
              onPress={handleSubmit}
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
                    Verifying…
                  </Button.Label>
                </>
              ) : (
                <>
                  <Button.Label className="text-base font-bold text-white mx-2">
                    Verify & Continue
                  </Button.Label>
                  <StyledFeather name="arrow-right" size={18} className="text-white" />
                </>
              )}
            </Button>
          </FrostedCard>
        </Animated.View>

        {/* ── Footer — switch to login ─────────────────────────────────────── */}
        <Animated.View entering={FadeIn.duration(700).delay(800)} className="items-center">
          <View className="flex-row items-center">
            <Text className="text-sm text-muted-foreground">Already have an account?</Text>
            <Pressable onPress={() => router.push('/(auth)/login')} hitSlop={8}>
              <Text className="text-sm font-bold" style={{ color: accent }}>
                {' '}Sign in
              </Text>
            </Pressable>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}
