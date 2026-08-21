import React, { type ComponentProps } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type IconName = ComponentProps<typeof Feather>["name"];

type NavItem = {
  label: string;
  route: string;
  icon: IconName;
  badge?: string;
};

type NavSection = {
  title: string;
  items: NavItem[];
};

const SECTIONS: NavSection[] = [
  {
    title: "Self-Service",
    items: [
      { label: "Documents", route: "/(employee)/documents", icon: "file-text" },
      { label: "Wellness", route: "/(employee)/wellness", icon: "heart" },
      { label: "Recognition", route: "/(employee)/recognition", icon: "award" },
      { label: "Time Off", route: "/(employee)/time-off", icon: "calendar" },
      { label: "Self-Service Hub", route: "/(employee)/self-service", icon: "grid" },
    ],
  },
  {
    title: "Employment",
    items: [
      { label: "Attendance", route: "/(helper)/attendance", icon: "clock" },
      { label: "Payroll", route: "/(helper)/payroll", icon: "credit-card" },
      { label: "Team Detail", route: "/(helper)/team-detail", icon: "users" },
    ],
  },
  {
    title: "HR Tools",
    items: [
      { label: "Recruitment", route: "/(hr)/recruitment", icon: "user-plus", badge: "8 open" },
      { label: "Onboarding", route: "/(hr)/onboarding", icon: "check-circle", badge: "3 active" },
      { label: "Training", route: "/(hr)/training", icon: "book-open" },
      { label: "Performance", route: "/(hr)/performance", icon: "trending-up" },
      { label: "Assets", route: "/(hr)/assets", icon: "package" },
      { label: "Reports", route: "/(hr)/reports", icon: "bar-chart-2" },
    ],
  },
  {
    title: "Advanced HR",
    items: [
      { label: "Org Chart", route: "/(advanced)/org-chart", icon: "git-branch" },
      { label: "Expenses", route: "/(advanced)/expenses", icon: "dollar-sign" },
      { label: "Shifts", route: "/(advanced)/shifts", icon: "clock" },
      { label: "Goals & OKR", route: "/(advanced)/goals-okr", icon: "target" },
      { label: "Helpdesk", route: "/(advanced)/helpdesk", icon: "help-circle", badge: "5 open" },
      { label: "Travel", route: "/(advanced)/travel", icon: "send" },
      { label: "Offboarding", route: "/(advanced)/offboarding", icon: "log-out" },
      { label: "Surveys", route: "/(advanced)/surveys", icon: "check-square" },
      { label: "Benefits", route: "/(advanced)/benefits", icon: "gift" },
      { label: "Skills Marketplace", route: "/(advanced)/skills-marketplace", icon: "award" },
      { label: "Advanced Analytics", route: "/(advanced)/advanced-analytics", icon: "activity" },
    ],
  },
  {
    title: "Settings",
    items: [
      { label: "Notifications", route: "/(settings)/notifications", icon: "bell" },
      { label: "App Settings", route: "/(settings)/settings", icon: "settings" },
    ],
  },
  {
    title: "Admin",
    items: [
      { label: "Admin Dashboard", route: "/(admin)/dashboard", icon: "layout" },
      { label: "Company Setup", route: "/(admin)/company-setup", icon: "briefcase" },
      { label: "Company Settings", route: "/(admin)/company-settings", icon: "settings" },
      { label: "Employee Management", route: "/(admin)/employee-mgmt", icon: "users" },
      { label: "Payscale Config", route: "/(admin)/payscale-config", icon: "dollar-sign" },
      { label: "Data Import", route: "/(admin)/data-import", icon: "upload" },
      { label: "Onboarding Builder", route: "/(admin)/onboarding-builder", icon: "git-branch" },
    ],
  },
];

const MoreScreen = () => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const accent = useThemeColor("accent");

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120, paddingHorizontal: 20, paddingTop: 12 }}
        >
          <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 30, color: foreground, letterSpacing: -0.75, marginBottom: 24 }}>
            Browse
          </Text>

          {SECTIONS.map((section) => (
            <View key={section.title} style={{ marginBottom: 28 }}>
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 11,
                  color: mutedForeground,
                  letterSpacing: 1,
                  textTransform: "uppercase",
                  marginBottom: 12,
                }}
              >
                {section.title}
              </Text>

              <View style={{ gap: 8 }}>
                {section.items.map((item) => (
                  <Pressable
                    key={item.route}
                    onPress={() => router.push(item.route as any)}
                    style={({ pressed }) => ({
                      backgroundColor: surface,
                      borderRadius: 14,
                      padding: 14,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 12,
                      opacity: pressed ? 0.9 : 1,
                    })}
                  >
                    <View
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        backgroundColor: "rgba(255, 90, 31, 0.1)",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <StyledFeather name={item.icon} size={18} color={accent} />
                    </View>
                    <Text
                      style={{
                        fontFamily: "Inter-SemiBold",
                        fontSize: 14,
                        color: foreground,
                        flex: 1,
                      }}
                    >
                      {item.label}
                    </Text>
                    {item.badge && (
                      <Text
                        style={{
                          fontFamily: "Inter-Medium",
                          fontSize: 11,
                          color: accent,
                          backgroundColor: "rgba(255, 90, 31, 0.1)",
                          paddingHorizontal: 8,
                          paddingVertical: 3,
                          borderRadius: 6,
                        }}
                      >
                        {item.badge}
                      </Text>
                    )}
                    <StyledFeather name="chevron-right" size={18} color={mutedForeground} />
                  </Pressable>
                ))}
              </View>
            </View>
          ))}
        </ScrollView>
      </View>
    </View>
  );
};

export default MoreScreen;
