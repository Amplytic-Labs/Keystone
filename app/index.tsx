import React, { useState } from "react";
import { View, Text } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { KeystoneLogo } from "@/components/common/KeystoneLogo";
import {
  SignInButton,
  type Slide,
  FeatureBadges,
  type Feature,
  GetStartedButton,
  CompanyAccountLink,
  FooterNav,
} from "@/components/screens/welcome";

const StyledFeather = withUniwind(Feather);

const SLIDES: Slide[] = [
  {
    title: "Welcome to\nKeystone",
    subtitle: "The modern HR platform for growing teams",
    description:
      "Streamline onboarding, payroll, and people management with beautiful intuitive screens.",
    emoji: "🏢",
    gradient: ["#FF5A1F", "#FF8A5C"],
  },
  {
    title: "Manage Your\nPeople",
    subtitle: "Everything in one place",
    description:
      "Employee directory, attendance tracking, leave management—all connected seamlessly.",
    emoji: "👥",
    gradient: ["#0E0F0C", "#3D3E3A"],
  },
  {
    title: "Scale With\nConfidence",
    subtitle: "Built for growth",
    description:
      "From startup to enterprise. Payroll, benefits, compliance—handled automatically.",
    emoji: "📊",
    gradient: ["#22C55E", "#4ADE80"],
  },
];

const FEATURES: Feature[] = [
  { iconName: "users", label: "10K+ Employees" },
  { iconName: "shield", label: "SOC2 Secure" },
  { iconName: "bar-chart-2", label: "99.9% Uptime" },
];

export default function WelcomeScreen() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const slide = SLIDES[currentSlide];

  const goToTabs = () => router.replace("/(tabs)");
  const goToLogin = () => router.push("/(auth)/login");

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <View className="flex-1 px-7">
          <View className="pt-3 pb-4 flex-row justify-between items-center">
            <KeystoneLogo size={42} />
            <SignInButton onPress={goToLogin} />
          </View>

          <View className="flex-1 pt-8 pb-6 justify-center">
            <View className="mb-8">
              <View className="flex-row items-center gap-2 mb-3">
                <StyledFeather
                  name="zap"
                  size={16}
                  className="text-accent"
                />
                <Text className="text-[11px] font-semibold text-accent tracking-[1px] uppercase">
                  HR Platform
                </Text>
              </View>

              <Text
                className="text-[32px] font-bold text-foreground"
                style={{ lineHeight: 40, letterSpacing: -0.75 }}
              >
                {slide.title}
              </Text>

              <Text className="text-[15px] font-semibold text-accent mt-3">
                {slide.subtitle}
              </Text>

              <Text className="text-sm text-muted-foreground mt-2 max-w-[320px]">
                {slide.description}
              </Text>
            </View>

            <FeatureBadges features={FEATURES} />

            <GetStartedButton onPress={goToTabs} />

            <CompanyAccountLink onPress={goToLogin} />
          </View>

          <FooterNav
            totalSlides={SLIDES.length}
            currentSlide={currentSlide}
            onSlideChange={setCurrentSlide}
            onSkip={goToTabs}
            onGetStarted={goToTabs}
          />
        </View>
      </View>
    </View>
  );
}
