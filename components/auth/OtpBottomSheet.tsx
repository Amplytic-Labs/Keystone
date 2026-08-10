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
}: {
  email: string;
  onVerified: () => void;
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
      onClose={() => {
        setOtpValue('');
        setResendTimer(0);
      }}
    >
      <BottomSheetScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="pb-safe-offset-3"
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
 * `onOpenChange`, the destination `email`, and `onVerified` (fired when
 * the OTP verifies successfully). Everything else is handled internally.
 *
 * CONDITIONAL MOUNT: the entire <BottomSheet> is gated by an internal
 * `shouldRender` flag. This is necessary because gorhom leaves a thin
 * sliver of the sheet visible at the bottom edge when closed
 * (`index={-1}`). By only mounting the sheet when the user actually
 * asks for it, nothing is rendered — and nothing is visible — until
 * invoked. The `shouldRender` flag stays true for 500ms after close so
 * the close animation can play out before unmount.
 */
export const OtpBottomSheet = ({
  isOpen,
  onOpenChange,
  email,
  onVerified,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  email: string;
  onVerified: () => void;
}) => {
  const [shouldRender, setShouldRender] = useState(false);

  // Sync shouldRender with the parent's isOpen:
  //   • When isOpen flips to true → mount the sheet immediately so it
  //     can animate open.
  //   • When isOpen flips to false → keep the sheet mounted for 500ms
  //     so gorhom's close animation can play out, then unmount.
  // This handles BOTH close paths — user dismissal (which calls
  // onOpenChange(false)) AND programmatic close (parent sets isOpen
  // to false directly, e.g. after OTP verification).
  useEffect(() => {
    if (isOpen && !shouldRender) {
      setShouldRender(true);
    } else if (!isOpen && shouldRender) {
      const timer = setTimeout(() => setShouldRender(false), 500);
      return () => clearTimeout(timer);
    }
  }, [isOpen, shouldRender]);

  if (!shouldRender) {
    return null;
  }

  return (
    <BottomSheet isOpen={isOpen} onOpenChange={onOpenChange}>
      <BottomSheet.Portal>
        <BottomSheet.Overlay />
        <BottomSheet.Title className="sr-only">
          Email Verification
        </BottomSheet.Title>
        <OTPBottomSheetContent email={email} onVerified={onVerified} />
      </BottomSheet.Portal>
    </BottomSheet>
  );
};
