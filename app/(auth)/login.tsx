import React, { useState } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { KeystoneLogo } from "@/components/common/KeystoneLogo";
import { useThemeColor } from "heroui-native";
import {
  EmailField,
  PasswordField,
  RememberForgotRow,
  GoogleButton,
  MicrosoftButton,
  RegisterCompanyCta,
} from "@/components/screens/auth/login";

const StyledFeather = withUniwind(Feather);

export default function LoginScreen() {
  const [accent, background, border, foreground, muted] = useThemeColor(["accent", "background", "border", "foreground", "muted"]);

  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <View
          className="absolute inset-0"
          pointerEvents="none"
          style={{ overflow: "hidden" }}
        >
          <View
            style={{
              position: "absolute",
              top: -120,
              right: -120,
              width: 300,
              height: 300,
              borderRadius: 150,
              backgroundColor: "rgba(255, 90, 31, 0.06)",
            }}
          />
          <View
            style={{
              position: "absolute",
              bottom: -120,
              left: -120,
              width: 300,
              height: 300,
              borderRadius: 150,
              backgroundColor: "rgba(255, 90, 31, 0.05)",
            }}
          />
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="pt-5 px-7">
            <KeystoneLogo size={48} />

            <Text
              className="text-[34px] font-bold text-foreground mt-3 mb-2.5"
              style={{fontFamily: "SpaceGrotesk-Bold", letterSpacing: -1, lineHeight: 40 }}
            >
              Welcome <Text className="text-accent">back</Text>
            </Text>

            <Text
              className="text-[15px] text-muted-foreground"
              style={{ lineHeight: 22 }}
            >
              Sign in to continue to Keystone
            </Text>
          </View>

          <View className="px-7 mt-9 gap-5">
            <EmailField
              value={email}
              onChangeText={setEmail}
              onFocus={() => setEmailFocused(true)}
              onBlur={() => setEmailFocused(false)}
              focused={emailFocused}
            />

            <PasswordField
              value={password}
              onChangeText={setPassword}
              onFocus={() => setPasswordFocused(true)}
              onBlur={() => setPasswordFocused(false)}
              focused={passwordFocused}
              showPassword={showPassword}
              onTogglePassword={() => setShowPassword((s) => !s)}
            />

            <RememberForgotRow
              rememberMe={rememberMe}
              onToggleRemember={() => setRememberMe((r) => !r)}
              onForgotPassword={() => router.push("/(auth)/forgot-password")}
            />

            <Pressable
              onPress={() => router.replace("/(tabs)")}
              className="w-full h-14 rounded-[18px] bg-foreground flex-row items-center justify-center gap-2.5 mt-1.5"
              style={({ pressed }) => ({ opacity: pressed ? 0.92 : 1 })}
            >
              <Text className="text-[15px] font-semibold text-background tracking-[0.3px]" style={{fontFamily: "Inter-SemiBold"}}>
                Sign In
              </Text>
              <StyledFeather name="arrow-right" size={18} className="text-background" />
            </Pressable>

            <View className="flex-row items-center gap-4 mt-2">
              <View className="flex-1 h-px bg-border" />
              <Text className="text-[13px] text-muted-foreground">or continue with</Text>
              <View className="flex-1 h-px bg-border" />
            </View>

            <View className="flex-row gap-3">
              <GoogleButton onPress={() => router.replace("/(tabs)")} />
              <MicrosoftButton onPress={() => router.replace("/(tabs)")} />
            </View>
          </View>

          <View className="mt-auto px-7 pt-8 pb-8">
            <RegisterCompanyCta onRegisterCompany={() => router.push("/(auth)/company-register")} />

            <Pressable
              onPress={() => router.push("/(auth)/employee-register")}
              hitSlop={8}
              className="items-center"
            >
              <Text className="text-sm text-muted-foreground text-center" style={{ lineHeight: 20 }}>
                Are you an employee?{" "}
                <Text className="font-semibold text-accent" style={{fontFamily: "Inter-SemiBold"}}>Join your team</Text>
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
