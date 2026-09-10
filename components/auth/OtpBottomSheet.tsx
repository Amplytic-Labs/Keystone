import { BottomSheetScrollView } from '@expo/ui/community/bottom-sheet';
import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { View, Text } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { withUniwind } from 'uniwind';
import Feather from '@react-native-vector-icons/feather';
import {
  Avatar,
  Button,
  Description,
  InputOTP,
  useToast,
  type InputOTPRef,
} from 'heroui-native';
import BottomSheet, { BottomSheetView } from '@expo/ui/community/bottom-sheet';
import { useTheme } from '@/lib/theme-context'; // adjust import to your actual path

const StyledFeather = withUniwind(Feather);

/**
 * Renders the Avatar + "Verify your email" label + the destination email
 * + the InputOTP. Unchanged from original.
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
          alt="Verification icon"
        >
          <Avatar.Fallback>
            <Text className="text-2xl text-foreground font-semibold" style={{fontFamily: "SpaceGrotesk-SemiBold"}}>✓</Text>
          </Avatar.Fallback>
        </Avatar>

        <View className="gap-1 items-center px-2">
          <Text className="text-2xl font-semibold text-center" style={{fontFamily: "SpaceGrotesk-SemiBold"}}>
            Verify your email
          </Text>
          <Description className="text-base text-center text-muted">
            We sent a verification code to
          </Description>
          <Animated.Text
            entering={FadeIn.duration(300)}
            className="text-base font-semibold text-center text-foreground mt-1"
           style={{fontFamily: "Inter-SemiBold"}}>
            {email}
          </Animated.Text>
        </View>

        <View className="w-full items-center">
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
            <InputOTP.Separator />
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

const OTPBottomSheetContent = memo(
  ({
    email,
    onVerified,
    onCancel,
  }: {
    email: string;
    onVerified: () => void;
    onCancel: () => void;
  }) => {
    const otpRef = useRef<InputOTPRef>(null);
    const [otpValue, setOtpValue] = useState('');
    const [isVerifying, setIsVerifying] = useState(false);
    const [resendTimer, setResendTimer] = useState(0);
    const { toast } = useToast();

    // Resend countdown
    useEffect(() => {
      if (resendTimer > 0) {
        const timer = setTimeout(() => {
          setResendTimer(resendTimer - 1);
        }, 1000);
        return () => clearTimeout(timer);
      }
      return undefined;
    }, [resendTimer]);

    const handleComplete = useCallback(
      async (_code: string) => {
        setIsVerifying(true);
        await new Promise((resolve) => setTimeout(resolve, 1500));
        setIsVerifying(false);
        toast.show({
          variant: 'success',
          label: 'Email verified',
          description: 'Your email has been successfully verified.',
        });
        setTimeout(() => {
          setOtpValue('');
          otpRef.current?.clear();
          onVerified();
        }, 1200);
      },
      [toast, onVerified]
    );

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

    // Cancel — the user wants to close the sheet to change the email
    // (or back out entirely). We clear the in-progress OTP value so the
    // next time the sheet opens it starts fresh.
    const handleCancel = useCallback(() => {
      setOtpValue('');
      otpRef.current?.clear();
      onCancel();
    }, [onCancel]);

    return (
      <BottomSheetView style={{ flex: 1 }}>
        <BottomSheetScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 12 }}
        >
          <BottomSheetInputOTP
            otpRef={otpRef}
            value={otpValue}
            onChange={setOtpValue}
            onComplete={handleComplete}
            email={email}
          />

          <View style={{ marginTop: 32, gap: 12, maxWidth: 320, alignSelf: 'center' }}>
            {/*
              Verify + Cancel — side by side.

              The sheet has `enablePanDownToClose={false}` so the user
              can't dismiss it by swiping down or tapping the backdrop.
              The only way out (short of completing verification) is the
              Cancel button — placed beside Verify so the user can bail
              out to change the email without first having to enter a
              valid code.
            */}
            <View className='w-full' style={{ flexDirection: 'row', gap: 8 }}>
              <Button
                variant="outline"
                onPress={handleCancel}
                isDisabled={isVerifying}
                style={{ flex: 1 }}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onPress={handleVerify}
                isDisabled={isVerifying || otpValue.length !== 6}
                style={{ flex: 1 }}
              >
                {isVerifying ? 'Verifying...' : 'Verify Code'}
              </Button>
            </View>

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: 8,
              }}
            >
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

          <View
            style={{
              marginTop: 16,
              paddingHorizontal: 8,
              marginBottom: 16,
            }}
          >
            <Description className="text-xs text-center leading-5 text-muted">
              By continuing, you agree to receive verification emails. The code
              expires after 1 hour.
            </Description>
          </View>
        </BottomSheetScrollView>
      </BottomSheetView>
    );
  }
);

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
  const { isDark } = useTheme();

  // HeroUI's `--color-surface` token, resolved via the theme context
  // (NOT `useThemeColor('surface')` — that returns raw `oklch(...)`
  // strings in dark mode that RN's `backgroundColor` cannot parse,
  // causing the sheet to silently render transparent).
  //   light: `var(--white)` = `#ffffff`
  //   dark:  `oklch(0.2103 0.0059 285.89)` ≈ `#18181b` (RGB 24,24,27)
  // Same values used by `DetachedBottomSheet` so both sheets match.
  const backgroundColor = isDark ? '#18181b' : '#ffffff';

  // Cancel — invoked by the Cancel button inside the sheet. Just flips
  // the controlled open state to false; the parent decides what that
  // means (typically: keep them on the registration form so they can
  // edit the email and re-submit).
  const handleCancel = useCallback(() => {
    onOpenChange(false);
  }, [onOpenChange]);

  return (
    <BottomSheet
      index={isOpen ? 0 : -1}
      onChange={(index) => {
        // The user managed to dismiss the sheet (Android back gesture,
        // etc.). Keep our controlled state in sync.
        if (index === -1) onOpenChange(false);
      }}
      enableDynamicSizing={true}
      // Block swipe-down-to-close — the user must explicitly tap Verify
      // (to complete verification) or Cancel (to go back and change the
      // email). This matches the user's request: "dont let user close
      // otp bottom sheet untill he has clicked verify but he may want
      // to cancle it so put a cancle button beside it".
      enablePanDownToClose={false}
      backgroundStyle={{ backgroundColor }}
    >
      <OTPBottomSheetContent
        email={email}
        onVerified={onVerified}
        onCancel={handleCancel}
      />
    </BottomSheet>
  );
};