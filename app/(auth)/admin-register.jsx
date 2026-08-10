import React, { useCallback, useEffect, useRef, useState } from 'react';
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
  Checkbox,
  Description,
  FieldError,
  Input,
  Label,
  PressableFeedback,
  Spinner,
  TextField,
  useThemeColor,
  useToast,
} from 'heroui-native';
import { AuthBackground } from '@/components/auth/AuthBackground';
import { FrostedCard } from '@/components/auth/FrostedCard';
import { CreatingAccountToast } from '@/components/auth/CreatingAccountToast';
import { OtpBottomSheet } from '@/components/auth/OtpBottomSheet';

/**
 * Admin register screen — for an owner/admin creating a new company
 * workspace.
 *
 * Visual sibling of the old register screen (same paywall background,
 * same frosted card, same GREEN brand). Fields:
 *   • Full Name    — Input
 *   • User Name    — Input (auto-capitalize none)
 *   • Admin Email  — Input (email keyboard)
 *   • Password     — Input (secure entry + eye toggle, strength meter)
 *
 * No OAuth. No SSO row.
 *
 * SUBMIT FLOW (the main reason this screen exists):
 *   1. User fills all 4 fields + accepts terms → taps "Create account".
 *   2. We show a LOADING TOAST at the top — uses the
 *      `CreatingAccountToast` component (adapted from HeroUI's
 *      `loading-toast.tsx`). Loading state shows "Creating Account" +
 *      spinner. This toast is `duration: 'persistent'` so it stays
 *      visible during the simulated API call.
 *   3. After ~2s (simulated API), we flip the toast to its success
 *      state — label becomes "OTP send" + green checkmark. The toast
 *      auto-hides after 750ms (same as the upstream example).
 *   4. Simultaneously, we open the OTP bottom sheet (`OtpBottomSheet`,
 *      adapted from HeroUI's `with-otp-input.tsx`). It shows the admin
 *      email, the InputOTP, the resend timer (60s), and the success /
 *      warning toasts on verify / resend.
 *   5. On successful OTP verification, we redirect to `/(tabs)`.
 *
 * THEME DISCIPLINE: same as login — no theme forcing, all colors via
 * theme tokens. Only the headline + subtext are hardcoded dark.
 */
const StyledFeather = withUniwind(Feather);

const BRAND_GRADIENT = ['#10b981', '#047857'];

const CREATING_ACCOUNT_TOAST_ID = 'creating-account-toast';

export default function AdminRegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { toast } = useToast();

  // ═══════════════════════════════════════════════════════════════════════
  // FROZEN BOTTOM INSET FOR THE OTP BOTTOM SHEET
  // ═══════════════════════════════════════════════════════════════════════
  // Same theme-toggle glitch as login.jsx: `useSafeAreaInsets()` transiently
  // re-emits when the user toggles theme on (tabs) (ThemeToggle →
  // Uniwind.setTheme → SafeAreaProvider re-measures). This screen stays
  // mounted in memory while the user is on (tabs), so the always-mounted
  // <OtpBottomSheet> below would receive a transiently-changed bottom
  // inset → gorhom recomputes snap points → the closed sheet briefly
  // slides on-screen → after the glitch settles the sheet is left
  // partially visible.
  //
  // FIX: capture the first measured (non-zero) `insets.bottom` once, then
  // freeze it forever in a ref. The frozen value is passed to
  // <OtpBottomSheet> as `bottomInset`, which forwards it to
  // <BottomSheet.Content>. The ScrollView's `paddingBottom` is left live
  // (content padding, not a gorhom snap point).
  //
  // While we haven't captured a non-zero measurement yet, we fall back to
  // the live value — fine because the sheet is closed at that point.
  const frozenBottomInsetRef = useRef(null);
  useEffect(() => {
    if (frozenBottomInsetRef.current === null && insets.bottom > 0) {
      frozenBottomInsetRef.current = insets.bottom;
    }
  }, [insets.bottom]);
  const sheetBottomInset =
    (frozenBottomInsetRef.current ?? insets.bottom) + 12;
  // ═══════════════════════════════════════════════════════════════════════

  const accent = useThemeColor('accent');
  const placeholderColor = useThemeColor('field-placeholder');
  const separatorColor = useThemeColor('separator');

  const [fullName, setFullName] = useState('');
  const [userName, setUserName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  // OTP bottom sheet — opens after the loading toast flips to "OTP send".
  const [isOtpSheetOpen, setIsOtpSheetOpen] = useState(false);

  const calcStrength = (pw) => {
    if (!pw) return { score: 0, label: 'Empty', color: separatorColor };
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
    if (!userName.trim()) next.userName = 'User name is required';
    if (!adminEmail) next.adminEmail = 'Admin email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) next.adminEmail = 'Enter a valid email';
    if (!password) next.password = 'Password is required';
    else if (password.length < 6) next.password = 'Min 6 characters';
    if (!agreeToTerms) next.terms = 'Please accept the terms to continue';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  /**
   * Renders the creating-account toast with the current loading state.
   * The `isLoading` flag is captured in the closure at the moment
   * `toast.show` is called — so we re-call `toast.show` with a fresh
   * component closure whenever the loading state flips. This mirrors
   * the upstream example's `useLoadingState` shared-state approach but
   * without the extra dependency.
   */
  const renderCreatingAccountToast = useCallback(
    (isLoading) => (props) => (
      <CreatingAccountToast {...props} isLoading={isLoading} />
    ),
    []
  );

  /**
   * Submit flow — see the docstring at the top of this file for the
   * full state machine. Briefly:
   *   1. Show persistent loading toast ("Creating Account")
   *   2. Simulate API call (~2s)
   *   3. Flip toast to success state ("OTP send") — auto-hides 750ms later
   *   4. Open the OTP bottom sheet
   */
  const handleCreateAccount = async () => {
    if (!validate()) return;
    setIsSubmitting(true);

    // 1. Show persistent loading toast at the TOP.
    toast.show({
      id: CREATING_ACCOUNT_TOAST_ID,
      placement: 'top',
      duration: 'persistent',
      component: renderCreatingAccountToast(true),
    });

    // 2. Simulate the API call.
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // 3. Flip the toast to its success state. The CreatingAccountToast
    //    component reads `isLoading` from props — passing false here
    //    re-renders it with the "OTP send" label + green checkmark, and
    //    its internal useEffect auto-hides it after 750ms.
    toast.show({
      id: CREATING_ACCOUNT_TOAST_ID,
      placement: 'top',
      duration: 'persistent',
      component: renderCreatingAccountToast(false),
    });

    setIsSubmitting(false);
    // 4. Open the OTP bottom sheet. The user types the 6-digit code
    //    from their email → handleVerified fires → router.replace.
    setIsOtpSheetOpen(true);
  };

  const handleOtpVerified = () => {
    setIsOtpSheetOpen(false);
    router.replace('/(tabs)');
  };

  return (
    <View className="flex-1 bg-black" >
      <AuthBackground />

      <ScrollView
        className="flex-1"
        contentContainerClassName="px-6 flex-grow pt-5"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Brand mark ──────────────────────────────────────────────────── */}
        <Animated.View entering={FadeIn.duration(900)} className="items-center mb-4">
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

        {/* ── Headline ────────────────────────────────────────────────────── */}
        <Animated.View
          entering={FadeInUp.duration(700).delay(150)}
          className="items-center mb-6 gap-2"
        >
          <Text
            className="text-3xl font-bold text-gray-900 text-center"
            style={{ letterSpacing: -0.5 }}
          >
            Create your workspace.
          </Text>
          <Text className="text-sm text-gray-700 text-center" style={{ maxWidth: 300 }}>
            You're the owner — set up your admin account and we'll send a verification code.
          </Text>
        </Animated.View>

        {/* ── Frosted glass form card ─────────────────────────────────────── */}
        <Animated.View entering={FadeIn.duration(700).delay(350)} className="mb-6">
          {/* Frosted glass form card — 20px padding, 24px radius.
              The card's visual treatment (blur + hairline border) is
              owned by <FrostedCard>; we only pass layout values here. */}
          <FrostedCard className="p-5 rounded-3xl">
            {/* Full name + User name (two-up) */}
            <View className="flex-column gap-3 mb-4">
              <View className="flex-1">
                <TextField isInvalid={!!errors.fullName}>
                  <Label>
                    <Label.Text className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Full Name
                    </Label.Text>
                  </Label>
                  <Input
                    placeholder="Alex Chen"
                    placeholderTextColor={placeholderColor}
                    autoCapitalize="words"
                    autoCorrect={false}
                    value={fullName}
                    onChangeText={(v) => {
                      setFullName(v);
                      if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
                    }}
                    className="h-12 rounded-xl bg-surface-secondary border border-border text-foreground px-3.5"
                  />
                  {errors.fullName ? (
                    <FieldError className="text-xs mt-1.5">{errors.fullName}</FieldError>
                  ) : null}
                </TextField>
              </View>
              <View className="flex-1">
                <TextField isInvalid={!!errors.userName}>
                  <Label>
                    <Label.Text className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      User Name
                    </Label.Text>
                  </Label>
                  <Input
                    placeholder="alexchen"
                    placeholderTextColor={placeholderColor}
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={userName}
                    onChangeText={(v) => {
                      setUserName(v);
                      if (errors.userName) setErrors((p) => ({ ...p, userName: undefined }));
                    }}
                    className="h-12 rounded-xl bg-surface-secondary border border-border text-foreground px-3.5"
                  />
                  {errors.userName ? (
                    <FieldError className="text-xs mt-1.5">{errors.userName}</FieldError>
                  ) : (
                    <Description className="text-xs mt-1.5 text-muted-foreground">
                      Your login handle.
                    </Description>
                  )}
                </TextField>
              </View>
            </View>

            {/* Admin email */}
            <View className="mb-4">
              <TextField isInvalid={!!errors.adminEmail}>
                <Label>
                  <Label.Text className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Admin Email
                  </Label.Text>
                </Label>
                <Input
                  placeholder="admin@company.com"
                  placeholderTextColor={placeholderColor}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={adminEmail}
                  onChangeText={(v) => {
                    setAdminEmail(v);
                    if (errors.adminEmail) setErrors((p) => ({ ...p, adminEmail: undefined }));
                  }}
                  className="h-12 rounded-xl bg-surface-secondary border border-border text-foreground px-3.5"
                  inputMode="email"
                />
                {errors.adminEmail ? (
                  <FieldError className="text-xs mt-1.5">{errors.adminEmail}</FieldError>
                ) : (
                  <Description className="text-xs mt-1.5 text-muted-foreground">
                    We'll send a 6-digit verification code here.
                  </Description>
                )}
              </TextField>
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
                    placeholderTextColor={placeholderColor}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={password}
                    onChangeText={(v) => {
                      setPassword(v);
                      if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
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

                {password.length > 0 && (
                  <View className="flex-row items-center gap-2.5 mt-2">
                    <View className="flex-1 flex-row gap-1">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <View
                          key={i}
                          className="flex-1 h-1 rounded-full"
                          style={{
                            backgroundColor:
                              i < strength.score ? strength.color : separatorColor,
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
                <Text className="text-[13px] leading-[19px] text-muted-foreground">
                  <Text>I agree to the </Text>
                  <Text className="font-semibold" style={{ color: accent }}>
                    Terms of Service
                  </Text>
                  <Text> and </Text>
                  <Text className="font-semibold" style={{ color: accent }}>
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
              onPress={handleCreateAccount}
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

      {/* ════════════════════════════════════════════════════════════════════
       * OTP VERIFICATION — BOTTOM SHEET
       * ════════════════════════════════════════════════════════════════════
       *
       * WHAT
       *   A HeroUI BottomSheet that collects the 6-digit email verification
       *   code after the admin-register API call returns. Contains:
       *     • Avatar + "Verify your email" label + destination email
       *     • InputOTP (6 digits, two groups of 3 + separator)
       *     • Verify button + Resend row + 60s resend timer
       *     • Success / warning toasts on verify / resend
       *
       * INVOCATION
       *   Opened programmatically by `handleCreateAccount` AFTER the
       *   loading toast flips to its success state ("OTP send"). The
       *   sheet itself is the LAST step in the submit flow:
       *     1. User taps "Create account"
       *     2. Persistent loading toast appears ("Creating Account")
       *     3. After ~2s simulated API call, toast flips to success
       *        ("OTP send"), auto-hides after 750ms
       *     4. THIS sheet opens ← you are here
       *     5. User types 6-digit code → success toast → redirect to /(tabs)
       *
       * CONTROLLED STATE
       *   • isOtpSheetOpen — controlled `isOpen` prop. Set true at step 4
       *     above. Set false by `handleOtpVerified` after successful
       *     verification (which also calls router.replace('/(tabs)')).
       *
       * COMPONENT CONTRACT (OtpBottomSheet)
       *   <OtpBottomSheet
       *     isOpen={boolean}                        ← controlled open state
       *     onOpenChange={(open) => ...}            ← required by HeroUI BottomSheet
       *     email={adminEmail}                      ← shown as the destination
       *     onVerified={() => router.replace(...)}  ← fired after OTP verifies
       *   />
       *
       * The component itself handles:
       *   • The OTP input state, the 60s resend timer, the success/warning
       *     toasts on verify/resend, and the navigation callback.
       *   • The <BottomSheet> is always mounted (matches the HeroUI
       *     `with-otp-input.tsx` example — no `shouldRender` flag, no
       *     delayed-unmount timer). `isOpen` controls visibility; the
       *     sheet sits off-screen at `index={-1}` until invoked.
       *
       * REFERENCE
       *   Copied + adapted from HeroUI's `with-otp-input.tsx` example
       *   (heroui-native/example/src/components/bottom-sheet/).
       * ════════════════════════════════════════════════════════════════════ */}
      <OtpBottomSheet
        isOpen={isOtpSheetOpen}
        onOpenChange={setIsOtpSheetOpen}
        email={adminEmail}
        onVerified={handleOtpVerified}
        bottomInset={sheetBottomInset}
      />
    </View>
  );
}
