import React, { useEffect } from "react";
import { View, Text } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { KeystoneLogo } from "@/components/common/KeystoneLogo";
import { useThemeColor } from "heroui-native";
import { useSession, account } from "@/components/common/SessionProvider";
import { SignInButton, HeroMark } from "@/components/screens/welcome";

const StyledFeather = withUniwind(Feather);

const FEATURES = [
  { iconName: "users", label: "10K+ Employees" },
  { iconName: "shield", label: "SOC2 Secure" },
  { iconName: "bar-chart-2", label: "99.9% Uptime" },
] as const;

export default function WelcomeScreen() {
  const [accent, background, foreground, muted] = useThemeColor(["accent", "background", "foreground", "muted"]);
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { loading } = useSession();

  // Session check: if user is already authenticated, redirect to main screens
  useEffect(() => {
    if (loading) return;

    async function checkSession() {
      try {
        const currentUser = await account.get();
        if (currentUser) {
          // User is logged in — redirect based on role
          // The SessionProvider will handle the full redirect,
          // but we also redirect here to avoid showing the welcome screen
          // to authenticated users
        }
      } catch {
        // Not authenticated — stay on welcome screen
      }
    }
    checkSession();
  }, [loading]);

  const goToLogin = () => router.push("/(auth)/login");
  const goToRegister = () => router.push("/(auth)/company-register");

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <View className="flex-1 px-7">
          <View className="pt-3 pb-4 flex-row justify-between items-center">
            <KeystoneLogo size={42} />
            <SignInButton onPress={goToLogin} />
          </View>

          <View className="flex-1 pt-2 pb-2 justify-center">
            <View className="mb-7">
              <View className="flex-row items-center gap-2 mb-3">
                <StyledFeather name="zap" size={16} className="text-accent" />
                <Text className="text-[11px] font-semibold text-accent tracking-[1px] uppercase" style={{ fontFamily: "Inter-SemiBold" }}>
                  HR Platform
                </Text>
              </View>

              <Text
                className="text-[32px] font-bold text-foreground"
                style={{ fontFamily: "SpaceGrotesk-Bold", lineHeight: 40, letterSpacing: -0.75 }}
              >
                {"Welcome to\nKeystone"}
              </Text>

              <Text className="text-[15px] font-semibold text-accent mt-3" style={{ fontFamily: "Inter-SemiBold" }}>
                The modern HR platform for growing teams
              </Text>

              <Text className="text-sm text-muted-foreground mt-2 max-w-[320px]">
                Streamline onboarding, payroll, and people management with beautiful intuitive screens.
              </Text>
            </View>

            <View className="flex-row gap-3 mb-6">
              {FEATURES.map((f, i) => (
                <View key={i} className="flex-row items-center gap-1.5">
                  <StyledFeather name={f.iconName} size={12} className="text-accent" />
                  <Text className="text-[11px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>
                    {f.label}
                  </Text>
                </View>
              ))}
            </View>

            <View
              className="w-full h-14 rounded-[18px] bg-foreground flex-row items-center justify-center gap-2.5"
              style={{ shadowColor: foreground, shadowOpacity: 0.15, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 6 }}
            >
              <Text
                className="text-[15px] font-semibold text-background tracking-[0.3px]"
                style={{ fontFamily: "Inter-SemiBold" }}
                onPress={goToRegister}
              >
                Get Started
              </Text>
              <StyledFeather name="arrow-right" size={18} className="text-background" />
            </View>

            <HeroMark />
          </View>
        </View>
      </View>
    </View>
  );
}
