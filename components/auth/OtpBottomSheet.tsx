import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { View , Text} from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { withUniwind } from 'uniwind';
import Feather from '@react-native-vector-icons/feather';
import {
  Avatar,
  BottomSheet,
  Button,
  Description,
  InputOTP,
  Label,
  useToast,
  type InputOTPRef,
} from 'heroui-native';

/**
 * OtpBottomSheet — copied + adapted from HeroUI's example
 * `with-otp-input.tsx` (in heroui-native/example/src/components/bottom-sheet/).
 *
 * Differences from the upstream example:
 *   • Drives `isOpen` + `onOpenChange` from the parent (the admin-register
 *     screen controls when to show this sheet).
 *   • Shows the admin email instead of a phone number (the admin-register
 *     flow sends the OTP to the admin email, not a phone).
 *   • On successful verification, redirects to `/(tabs)` via the passed
 *     `onVerified` callback (the parent passes router.replace).
 *   • Uses the same Avatar + checkmark glyph, the same InputOTP layout
 *     (6 digits, two groups of 3 with a separator), the same 60-second
 *     resend timer, and the same success / resend / warning toasts.
 *
 * Everything else is verbatim from the HeroUI example — same props on
 * InputOTP, same BottomSheet.Content layout, same gap structure.
 */
const StyledFeather = withUniwind(Feather);

/**
 * Renders the Avatar + "Verify your email" label + the destination email
 * + the InputOTP. Lifted from `BottomSheetInputOTP` in the upstream
 * example. The only change is the destination label: "Verify your email"
 * instead of "Verify your phone number" + the email is shown verbatim
 * (no phone-formatting).
 */
const BottomSheetInputOTP = memo(
  ({
    otpRef,
    value,
    onChange,
    onComplete,
    email,
  }: {
    otpRef: React.RefObject<InputOTPRef | null>;
    value: string;
    onChange: (value: string) => void;
    onComplete: (code: string) => void;
    email: string;
  }) => {
    return (
      <View className="gap-6 items-center">
        <Avatar
                  size="lg"
                  color="accent"
                  variant="soft"
                  alt={`Verification icon`}
                >
                  <Avatar.Fallback>
                    <Text className="text-2xl text-foreground font-semibold">
                      ✓
                    </Text>
                  </Avatar.Fallback>
                </Avatar>

        <View className="gap-1 items-center px-2">
          <Label className="text-2xl font-semibold text-center">
            Verify your email
          </Label>
          <Description className="text-base text-center text-muted">
            We sent a verification code to
          </Description>
          <Animated.Text
            entering={FadeIn.duration(300)}
            className="text-base font-semibold text-center text-foreground mt-1"
          >
            {email}
          </Animated.Text>
        </View>

        <View className="w-full items-center">
          {/* Same InputOTP layout as the HeroUI example: 6 digits, two
              groups of 3 separated by an InputOTP.Separator. */}
          <InputOTP
            ref={otpRef}
            variant="secondary"
            maxLength={6}
            value={value}
            onChange={onChange}
            onComplete={onComplete}
          >
            <InputOTP.Group>
              <InputOTP.Slot index={0} />
              <InputOTP.Slot index={1} />
              <InputOTP.Slot index={2} />
            </InputOTP.Group>
            <InputOTP.Separator  />
            <InputOTP.Group>
              <InputOTP.Slot index={3} />
              <InputOTP.Slot index={4} />
              <InputOTP.Slot index={5} />
            </InputOTP.Group>
          </InputOTP>
        </View>
      </View>
    );
  }
);

/**
 * The actual bottom sheet content: OTP input + Verify button + Resend row.
 *
 * State machine:
 *   • User types 6 digits → handleComplete fires → simulate API call →
 *     success toast → onVerified callback (parent redirects).
 *   • User taps "Verify Code" with <6 digits → warning toast.
 *   • User taps "Resend" → 60s timer starts → success toast → input clears.
 *
 * The 60-second `resendTimer` countdown uses a useEffect + setTimeout
 * chain — same approach as the upstream example.
 */
const OTPBottomSheetContent = ({
  email,
  onVerified,
  bottomInset,
}: {
  email: string;
  onVerified: () => void;
  bottomInset: number;
}) => {
  const otpRef = useRef<InputOTPRef>(null);
  const [otpValue, setOtpValue] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const { toast } = useToast();

  /**
   * Resend countdown — ticks down by 1 each second until 0. Same as the
   * upstream example.
   */
  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => {
        setResendTimer(resendTimer - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [resendTimer]);

  /**
   * OTP completion handler — simulates an API call to verify the code,
   * shows a success toast, and then fires `onVerified` (which the parent
   * uses to redirect to `/(tabs)`). Mirrors the upstream example.
   */
  const handleComplete = useCallback(
    async (_code: string) => {
      setIsVerifying(true);

      // Simulate API call — same delay as the upstream example.
      await new Promise((resolve) => setTimeout(resolve, 1500));

      setIsVerifying(false);
      toast.show({
        variant: 'success',
        label: 'Email verified',
        description: 'Your email has been successfully verified.',
      });

      // Give the toast a moment to breathe before redirecting.
      setTimeout(() => {
        setOtpValue('');
        otpRef.current?.clear();
        onVerified();
      }, 1200);
    },
    [toast, onVerified]
  );

  /**
   * Resend handler — restarts the 60s countdown, clears the input, shows
   * a success toast. Verbatim from the upstream example (only the toast
   * copy was changed from "phone" → "email").
   */
  const handleResend = useCallback(() => {
    if (resendTimer > 0) return;

    setResendTimer(60);
    setOtpValue('');
    otpRef.current?.clear();
    toast.show({
      variant: 'success',
      label: 'Code sent',
      description: 'A new verification code has been sent to your email.',
    });
  }, [resendTimer, toast]);

  /**
   * Manual verify button — fires handleComplete if the user has typed all
   * 6 digits, otherwise shows a warning toast. Verbatim from upstream.
   */
  const handleVerify = useCallback(() => {
    if (otpValue.length === 6) {
      handleComplete(otpValue);
    } else {
      toast.show({
        variant: 'warning',
        label: 'Incomplete code',
        description: 'Please enter all 6 digits to continue.',
      });
    }
  }, [otpValue, handleComplete, toast]);

  return (
    <BottomSheet.Content
      // Frozen `bottomInset` from the parent — decouples gorhom's snap
      // points from `useSafeAreaInsets()` so theme-toggle glitches on
      // (tabs) can't slide the closed sheet on-screen.
      bottomInset={bottomInset}
      onClose={() => {
        setOtpValue('');
        setResendTimer(0);
      }}
    >
      <BottomSheetScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        // Was `pb-safe-offset-3` — that class reads from SafeAreaProvider,
        // which transiently re-emits during the theme-toggle glitch,
        // causing the content height to change → gorhom recomputes snap
        // points → closed sheet briefly slides. Replaced with a stable
        // `pb-3` (12px) — the sheet is already shifted up by `bottomInset`
        // above, so we just need a small visual breathing room at the
        // bottom of the scrollable content.
        contentContainerClassName="pb-3"
      >
        <BottomSheetInputOTP
          otpRef={otpRef}
          value={otpValue}
          onChange={setOtpValue}
          onComplete={handleComplete}
          email={email}
        />

        <View className="mt-8 gap-3">
          <Button
            variant="primary"
            onPress={handleVerify}
            isDisabled={isVerifying || otpValue.length !== 6}
          >
            {isVerifying ? 'Verifying...' : 'Verify Code'}
          </Button>

          <View className="flex-row items-center justify-center mt-2">
            <Description className="text-sm text-center text-muted">
              Didn't receive the code?
            </Description>
            <Button
              variant="ghost"
              size="sm"
              onPress={handleResend}
              isDisabled={resendTimer > 0}
            >
              {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend'}
            </Button>
          </View>
        </View>
        <View className="mt-4 px-2 mb-4">
          <Description className="text-xs text-center leading-5 text-muted">
            By continuing, you agree to receive verification emails. The code
            expires after 1 hour.
          </Description>
        </View>
      </BottomSheetScrollView>
    </BottomSheet.Content>
  );
};

/**
 * OtpBottomSheet — exported wrapper. The parent passes `isOpen`,
 * `onOpenChange`, the destination `email`, `onVerified` (fired when the
 * OTP verifies successfully), and `bottomInset` (frozen bottom safe-area
 * inset for the sheet — see admin-register.jsx for why this is frozen).
 * Everything else is handled internally.
 *
 * STRUCTURE — matches HeroUI's `with-otp-input.tsx` example, with the
 * `bottomInset` addition for the theme-toggle glitch fix (no conditional
 * render, no `shouldRender` flag, no delayed-unmount timer). The
 * <BottomSheet> is always mounted; `isOpen` controls visibility. The
 * sheet sits at `index={-1}` (off-screen) when closed.
 *
 * `bottomInset` IS FROZEN BY THE CALLER
 *   The parent (admin-register.jsx) captures the first non-zero
 *   `useSafeAreaInsets().bottom` measurement in a ref and passes the
 *   frozen value here. This decouples the sheet's snap points from
 *   `useSafeAreaInsets()` so that theme-toggle glitches on the (tabs)
 *   screen can't perturb the sheet's geometry. See admin-register.jsx
 *   for the full rationale.
 *
 * NO HANDLE INDICATOR NEEDED HERE
 *   This sheet is NOT in detached mode — it slides up from the bottom
 *   edge edge-to-edge. gorhom's closed sliver issue only affects
 *   detached sheets (where a margin leaves the closed sheet's outline
 *   visible). For a non-detached sheet, when `isOpen=false` the sheet
 *   is fully off-screen, so there's nothing to hide. The default
 *   handle indicator is fine — it's only visible when the sheet is
 *   actually open (which is what we want).
 */
export const OtpBottomSheet = ({
  isOpen,
  onOpenChange,
  email,
  onVerified,
  bottomInset,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  email: string;
  onVerified: () => void;
  bottomInset: number;
}) => {
  return (
    <BottomSheet isOpen={isOpen} onOpenChange={onOpenChange}>
      <BottomSheet.Portal>
        <BottomSheet.Overlay />
        <BottomSheet.Title className="sr-only">
          Email Verification
        </BottomSheet.Title>
        {/* `bottomInset` is the frozen safe-area value from the parent.
            Passing it explicitly here means gorhom uses our frozen value
            instead of its own internal safe-area lookup — so theme-toggle
            glitches on (tabs) can't recompute the sheet's snap points. */}
        <OTPBottomSheetContent
          email={email}
          onVerified={onVerified}
          bottomInset={bottomInset}
        />
      </BottomSheet.Portal>
    </BottomSheet>
  );
};
