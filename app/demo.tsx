import React from "react";
import { View, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import {
  DemoHeader,
  DemoSection,
  type DemoScreen,
} from "@/components/screens/demo";

const AUTH_SCREENS: DemoScreen[] = [
  { label: "Login", route: "/(auth)/login" },
  { label: "Forgot Password", route: "/(auth)/forgot-password" },
  { label: "Company Register", route: "/(auth)/company-register" },
  { label: "Accept Invite", route: "/(auth)/accept-invite" },
  { label: "Reset Password", route: "/(auth)/reset-password" },
  { label: "Terminated", route: "/(auth)/terminated" },
];

const TAB_SCREENS: DemoScreen[] = [
  { label: "Dashboard (Index)", route: "/(tabs)" },
  { label: "Announcements", route: "/(tabs)/announcements" },
  { label: "Employees", route: "/(tabs)/employees" },
  { label: "Calendar", route: "/(tabs)/calendar" },
  { label: "Profile", route: "/(tabs)/profile" },
];

const ADMIN_TAB_SCREENS: DemoScreen[] = [
  { label: "Admin Overview", route: "/(admin-tabs)" },
  { label: "Admin People", route: "/(admin-tabs)/employees" },
  { label: "Admin Settings", route: "/(admin-tabs)/settings" },
  { label: "Admin Reports", route: "/(admin-tabs)/analytics" },
];

const HELPER_SCREENS: DemoScreen[] = [
  { label: "Team Detail", route: "/(helper)/team-detail" },
  { label: "Attendance", route: "/(helper)/attendance" },
  { label: "Payroll", route: "/(helper)/payroll" },
];

const HR_SCREENS: DemoScreen[] = [
  { label: "Recruitment", route: "/(hr)/recruitment" },
  { label: "Onboarding", route: "/(hr)/onboarding" },
  { label: "Training", route: "/(hr)/training" },
  { label: "Performance", route: "/(hr)/performance" },
  { label: "Assets", route: "/(hr)/assets" },
  { label: "Reports", route: "/(hr)/reports" },
];

const EMPLOYEE_SCREENS: DemoScreen[] = [
  { label: "Documents", route: "/(employee)/documents" },
  { label: "Wellness", route: "/(employee)/wellness" },
  { label: "Recognition", route: "/(employee)/recognition" },
  { label: "Time Off", route: "/(employee)/time-off" },
  { label: "Self-Service", route: "/(employee)/self-service" },
];

const SETTINGS_SCREENS: DemoScreen[] = [
  { label: "Notifications", route: "/(settings)/notifications" },
  { label: "Settings", route: "/(settings)/settings" },
];

const ADVANCED_SCREENS: DemoScreen[] = [
  { label: "Org Chart", route: "/(advanced)/org-chart" },
  { label: "Expenses", route: "/(advanced)/expenses" },
  { label: "Shifts", route: "/(advanced)/shifts" },
  { label: "Goals & OKR", route: "/(advanced)/goals-okr" },
  { label: "Helpdesk", route: "/(advanced)/helpdesk" },
  { label: "Travel", route: "/(advanced)/travel" },
  { label: "Offboarding", route: "/(advanced)/offboarding" },
  { label: "Surveys", route: "/(advanced)/surveys" },
  { label: "Benefits", route: "/(advanced)/benefits" },
  { label: "Advanced Analytics", route: "/(advanced)/advanced-analytics" },
];

const ADMIN_SCREENS: DemoScreen[] = [
  { label: "Admin Overview", route: "/(admin-tabs)" },
  { label: "Company Setup", route: "/(admin)/company-setup" },
  { label: "Company Settings", route: "/(admin)/company-settings" },
  { label: "Payscale Config", route: "/(admin)/payscale-config" },
  { label: "Data Import", route: "/(admin)/data-import" },
  { label: "Onboarding Builder", route: "/(admin)/onboarding-builder" },
  { label: "Salary Changes", route: "/(admin)/salary-changes" },
  { label: "Billing", route: "/(settings)/billing" },
];

const DemoMenu = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();
  const router = useRouter();

  const handleNavigate = (route: string) => {
    router.push(route);
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <ScrollView
          contentContainerStyle={{ paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
        >
          <DemoHeader onBack={handleBack} />

          <DemoSection
            title="Auth"
            screens={AUTH_SCREENS}
            onNavigate={handleNavigate}
          />
          <DemoSection
            title="Tabs"
            screens={TAB_SCREENS}
            onNavigate={handleNavigate}
          />
          <DemoSection
            title="Admin Tabs"
            screens={ADMIN_TAB_SCREENS}
            onNavigate={handleNavigate}
          />
          <DemoSection
            title="Helper"
            screens={HELPER_SCREENS}
            onNavigate={handleNavigate}
          />
          <DemoSection
            title="HR Only"
            screens={HR_SCREENS}
            onNavigate={handleNavigate}
          />
          <DemoSection
            title="Employee Self-Service"
            screens={EMPLOYEE_SCREENS}
            onNavigate={handleNavigate}
          />
          <DemoSection
            title="Settings"
            screens={SETTINGS_SCREENS}
            onNavigate={handleNavigate}
          />
          <DemoSection
            title="Advanced HR"
            screens={ADVANCED_SCREENS}
            onNavigate={handleNavigate}
          />
          <DemoSection
            title="Admin & Setup"
            screens={ADMIN_SCREENS}
            onNavigate={handleNavigate}
          />
        </ScrollView>
      </View>
    </View>
  );
};

export default DemoMenu;
