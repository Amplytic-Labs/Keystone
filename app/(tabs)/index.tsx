import React from "react";
import { View, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeColor } from "heroui-native";
import { StatusBar } from "@/components/common/StatusBar";
import {
  DashboardHeader,
  MetricsRow,
  CheckInCard,
  QuickActionsGrid,
  RecentActivityCard,
  WellbeingCard,
  TrainingPreviewCard,
  HelpdeskPreviewCard,
  RecognitionPreviewCard,
  ShortcutLinks,
  type Shortcut,
  type MetricCardProps,
  type QuickAction,
  type Activity,
} from "@/components/screens/tabs/dashboard";

const USER = {
  name: "Alex",
  role: "Software Engineer",
  company: "Engineering Team",
  greeting: "Good Morning",
  avatarInitials: "AR",
};

const ACTIVITIES: Activity[] = [
  {
    id: 1,
    text: "Leave request approved",
    time: "2 hours ago",
    initials: "LV",
    avatarColor: "#FF5A1F",
  },
  {
    id: 2,
    text: "Payslip generated for March",
    time: "1 day ago",
    initials: "PY",
    avatarColor: "#EBE8E0",
  },
  {
    id: 3,
    text: "New training assigned: React Native",
    time: "3 days ago",
    initials: "TR",
    avatarColor: "#FF5A1F",
  },
  {
    id: 4,
    text: "Profile updated successfully",
    time: "1 week ago",
    initials: "PR",
    avatarColor: "#8A8A82",
  },
];

const DashboardScreen = () => {
  const router = useRouter();
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();
  const foreground = useThemeColor("foreground");
  const accent = useThemeColor("accent");

  const METRICS: MetricCardProps[] = [
    {
      title: "Team",
      value: 18,
      subtitle: "17 active",
      progress: 94,
      color: foreground,
    },
    {
      title: "Attendance",
      value: "95",
      subtitle: "-",
      progress: 95,
      color: accent,
      showPercentage: true,
    },
    {
      title: "Pending",
      value: 2,
      subtitle: "Pending Items",
      progress: 10,
      color: accent,
    },
  ];

  const QUICK_ACTIONS: QuickAction[] = [
    {
      id: 1,
      label: "Apply Leave",
      iconName: "calendar",
      bgColor: "#FF5A1F",
      value: "12 days left",
      color: "#FFFFFF",
    },
    {
      id: 2,
      label: "View Payslip",
      iconName: "credit-card",
      bgColor: "#EBE8E0",
      value: "March 2025",
      color: foreground,
    },
    {
      id: 3,
      label: "Request Asset",
      iconName: "package",
      bgColor: "#EBE8E0",
      value: "2 pending",
      color: foreground,
    },
    {
      id: 4,
      label: "Training",
      iconName: "book-open",
      bgColor: "#EBE8E0",
      value: "1 course",
      color: foreground,
    },
  ];

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120 }}
        >
          <DashboardHeader
            greeting={USER.greeting}
            name={USER.name}
            role={USER.role}
            company={USER.company}
            avatarInitials={USER.avatarInitials}
          />

          <MetricsRow
            title="Overview"
            subtitle="Today snapshot"
            cards={METRICS}
          />

          <CheckInCard />

          <QuickActionsGrid
            title="Quick Actions"
            actions={QUICK_ACTIONS}
            onActionPress={(action) => {
              const routes: Record<number, string> = {
                1: "/(tabs)/calendar",
                2: "/(helper)/payroll",
                3: "/(hr)/assets",
                4: "/(hr)/training",
              };
              const route = routes[action.id];
              if (route) router.push(route as any);
            }}
          />

          <WellbeingCard />

          <TrainingPreviewCard />

          <RecognitionPreviewCard />

          <HelpdeskPreviewCard />

          <ShortcutLinks
            shortcuts={[
              { icon: "clock", label: "Attendance", subtitle: "View history and timesheet", route: "/(helper)/attendance" },
              { icon: "file-text", label: "Leave Management", subtitle: "12 days available", route: "/(tabs)/calendar" },
              { icon: "trending-up", label: "My Performance", subtitle: "Goals and reviews", route: "/(hr)/performance" },
              { icon: "gift", label: "Benefits", subtitle: "Health and perks", route: "/(advanced)/benefits" },
              { icon: "message-circle", label: "Help and Support", subtitle: "Submit a ticket", route: "/(advanced)/helpdesk" },
              { icon: "file-text", label: "My Documents", subtitle: "View and download", route: "/(employee)/documents" },
              { icon: "users", label: "Team Directory", subtitle: "Browse colleagues", route: "/(tabs)/employees" },
              { icon: "dollar-sign", label: "Expenses", subtitle: "Submit and track", route: "/(advanced)/expenses" },
              { icon: "target", label: "Goals & OKR", subtitle: "Track objectives", route: "/(advanced)/goals-okr" },
              { icon: "git-branch", label: "Org Chart", subtitle: "Company structure", route: "/(advanced)/org-chart" },
            ] as Shortcut[]}
          />

          <RecentActivityCard
            title="Recent Activity"
            activities={ACTIVITIES}
          />
        </ScrollView>
      </View>
    </View>
  );
};

export default DashboardScreen;
