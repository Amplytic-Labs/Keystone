import React, { useState, useEffect, useRef } from "react";
import { View, Text, TextInput, Pressable, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { BackButton } from "@/components/common/BackButton";
import { OtpInput } from "@/components/screens/auth/employee-register";

const StyledFeather = withUniwind(Feather);

const EMAIL_FIELD_WRAPPER =
  "h-[52px] flex-row items-center gap-3 px-[18px] bg-surface rounded-2xl";

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

export default function EmployeeRegisterScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [countdown, setCountdown] = useState(45);
  const [activeIndex, setActiveIndex] = useState(0);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!otpSent || countdown <= 0) return;
    const interval = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [otpSent, countdown]);

  const handleSendCode = () => {
    if (email.trim()) {
      setOtpSent(true);
      setCountdown(45);
    }
  };

  const handleResend = () => {
    if (countdown === 0) {
      setCountdown(45);
      setOtp(["", "", "", "", "", ""]);
      setActiveIndex(0);
    }
  };

  const isOtpComplete = otp.every((d) => d !== "");

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="pt-3 px-8 pb-6">
            <View className="mb-6">
              <BackButton onPress={() => router.back()} />
            </View>

            <Text
              className="text-[30px] font-bold text-foreground"
              style={{fontFamily: "SpaceGrotesk-Bold", letterSpacing: -0.75, lineHeight: 36 }}
            >
              Join your team
            </Text>

            <Text
              className="text-sm text-muted-foreground mt-3"
              style={{ lineHeight: 20 }}
            >
              Enter your work email to get started
            </Text>
          </View>

          <View className="flex-1 px-8 gap-5">
            <View className="flex-col gap-2">
              <Text className="text-[13px] font-semibold text-foreground tracking-[0.3px]" style={{fontFamily: "Inter-SemiBold"}}>
                Work Email
              </Text>
              <View
                className={EMAIL_FIELD_WRAPPER}
                style={{
                  borderWidth: email ? 2 : 1.5,
                  borderColor: email ? "#FF5A1F" : "#E3E0D7",
                }}
              >
                <StyledFeather name="mail" size={18} className="text-muted-foreground" />
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@company.com"
                  editable={!otpSent}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  className="flex-1 text-[15px] text-foreground"
                  placeholderTextColor="#C4C4BE"
                  style={{ opacity: otpSent ? 0.6 : 1 }}
                />
              </View>
              <Text className="text-xs text-muted-foreground mt-1">
                We'll send a verification code to this email
              </Text>
            </View>

            {!otpSent && (
              <Pressable
                onPress={handleSendCode}
                className="w-full h-14 rounded-[28px] bg-foreground flex-row items-center justify-center gap-2.5 mt-2"
                style={({ pressed }) => ({ opacity: pressed ? 0.92 : 1 })}
              >
                <Text className="text-[15px] font-semibold text-background tracking-[0.3px]" style={{fontFamily: "Inter-SemiBold"}}>
                  Send Verification Code
                </Text>
                <StyledFeather name="arrow-right" size={18} className="text-background" />
              </Pressable>
            )}

            {otpSent && (
              <View className="gap-4 mt-4">
                <View className="flex-row items-center gap-2 mb-1">
                  <StyledFeather name="shield" size={16} className="text-accent" />
                  <Text className="text-[13px] font-medium text-foreground" style={{fontFamily: "Inter-Medium"}}>
                    Enter the 6-digit code sent to your email
                  </Text>
                </View>

                <OtpInput
                  value={otp}
                  onChange={setOtp}
                  activeIndex={activeIndex}
                  onActiveIndexChange={setActiveIndex}
                />

                <View className="items-center mt-1">
                  {countdown > 0 ? (
                    <Text className="text-[13px] text-muted-foreground">
                      Resend code in {formatTime(countdown)}
                    </Text>
                  ) : (
                    <Pressable onPress={handleResend} hitSlop={8}>
                      <Text className="text-[13px] font-semibold text-accent" style={{fontFamily: "Inter-SemiBold"}}>
                        Resend code
                      </Text>
                    </Pressable>
                  )}
                </View>

                <Pressable
                  onPress={() => router.replace("/(tabs)")}
                  disabled={!isOtpComplete}
                  className="w-full h-14 rounded-[28px] flex-row items-center justify-center gap-2.5 mt-3"
                  style={{
                    backgroundColor: isOtpComplete ? "#FF5A1F" : "#E3E0D7",
                    opacity: isOtpComplete ? 1 : 0.5,
                  }}
                >
                  <Text
                    className="text-[15px] font-semibold tracking-[0.3px]"
                    style={{fontFamily: "Inter-SemiBold", color: isOtpComplete ? "#FFFFFF" : "#8A8A82" }}
                  >
                    Verify & Continue
                  </Text>
                  <StyledFeather
                    name="arrow-right"
                    size={18}
                    className={isOtpComplete ? "text-background" : "text-muted-foreground"}
                  />
                </Pressable>
              </View>
            )}

            <View className="flex-row items-center gap-4" style={{ marginTop: otpSent ? 24 : 32 }}>
              <View className="flex-1 h-px bg-border" />
              <Text className="text-xs font-medium text-muted-foreground uppercase tracking-[1px]" style={{fontFamily: "Inter-Medium"}}>
                OR
              </Text>
              <View className="flex-1 h-px bg-border" />
            </View>

            <Pressable
              onPress={() => router.replace("/(tabs)")}
              className="w-full h-[52px] bg-surface rounded-2xl flex-row items-center justify-center gap-2.5"
              style={({ pressed }) => ({
                borderWidth: 2,
                borderColor: pressed ? "#0E0F0C" : "#E3E0D7",
              })}
            >
              <StyledFeather name="shield" size={18} className="text-foreground" />
              <Text className="text-[15px] font-semibold text-foreground" style={{fontFamily: "Inter-SemiBold"}}>
                Continue with SSO
              </Text>
            </Pressable>
          </View>

          <View className="px-8 pt-6 pb-8 items-center">
            <Text
              className="text-[13px] text-muted-foreground text-center"
              style={{ lineHeight: 18 }}
            >
              By continuing, you agree to our{" "}
              <Text className="font-semibold text-foreground" style={{fontFamily: "Inter-SemiBold"}}>Terms of Service</Text>
              {" "}and{" "}
              <Text className="font-semibold text-foreground" style={{fontFamily: "Inter-SemiBold"}}>Privacy Policy</Text>
            </Text>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
