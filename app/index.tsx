import React from "react";
import { View, Text } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { KeystoneLogo } from "@/components/common/KeystoneLogo";
import { useThemeColor } from "heroui-native";
import {
  SignInButton,
  HeroMark,
  FeatureBadges,
  type Feature,
  GetStartedButton,
  CompanyAccountLink,
  FooterNav,
  DemoMenuLink,
} from "@/components/screens/welcome";

const StyledFeather = withUniwind(Feather);

const FEATURES: Feature[] = [
  { iconName: "users", label: "10K+ Employees" },
  { iconName: "shield", label: "SOC2 Secure" },
  { iconName: "bar-chart-2", label: "99.9% Uptime" },
];

export default function WelcomeScreen() {
  const [accent, background, foreground, muted] = useThemeColor(["accent", "background", "foreground", "muted"]);

  const insets = useSafeAreaInsets();
  const router = useRouter();

  const goToTabs = () => router.replace("/(tabs)");
  const goToLogin = () => router.push("/(auth)/login");
  const goToDemo = () => router.push("/demo");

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
            <HeroMark />

            <View className="mb-7">
              <View className="flex-row items-center gap-2 mb-3">
                <StyledFeather
                  name="zap"
                  size={16}
                  className="text-accent"
                />
                <Text className="text-[11px] font-semibold text-accent tracking-[1px] uppercase" style={{fontFamily: "Inter-SemiBold"}}>
                  HR Platform
                </Text>
              </View>

              <Text
                className="text-[32px] font-bold text-foreground"
                style={{fontFamily: "SpaceGrotesk-Bold", lineHeight: 40, letterSpacing: -0.75 }}
              >
                {"Welcome to\nKeystone"}
              </Text>

              <Text className="text-[15px] font-semibold text-accent mt-3" style={{fontFamily: "Inter-SemiBold"}}>
                The modern HR platform for growing teams
              </Text>

              <Text className="text-sm text-muted-foreground mt-2 max-w-[320px]">
                Streamline onboarding, payroll, and people management with
                beautiful intuitive screens.
              </Text>
            </View>

            <FeatureBadges features={FEATURES} />

            <GetStartedButton onPress={goToTabs} />

            <CompanyAccountLink onPress={goToLogin} />
          </View>

          <View className="pb-6">
            <FooterNav onSkip={goToTabs} onGetStarted={goToTabs} />
            <DemoMenuLink onPress={goToDemo} />
          </View>
        </View>
      </View>
    </View>
  );
}
