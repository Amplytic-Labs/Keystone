import React from "react";
import { View, Text, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeColor } from "heroui-native";
import { StatusBar } from "@/components/common/StatusBar";
import {
  StatCardItem,
  type StatCard,
  LeaveApprovals,
  type LeaveRequest,
  TodaySchedule,
  type ScheduleItem,
  QuickLinks,
  type QuickLink,
} from "@/components/screens/admin-tabs/overview";
import { BarChart, type BarDataPoint } from "@/components/common/charts";

const LEAVE_REQUESTS: LeaveRequest[] = [
  { id: "1", name: "Sarah Kim", type: "Annual Leave", days: 3, initials: "SK" },
  { id: "2", name: "Mike Chen", type: "Sick Leave", days: 1, initials: "MC" },
  { id: "3", name: "Lisa Wang", type: "Personal", days: 2, initials: "LW" },
];

const SCHEDULE: ScheduleItem[] = [
  { id: "1", time: "09:00", title: "Interview - Senior Dev", type: "interview" },
  { id: "2", time: "11:00", title: "New Hire Orientation", type: "orientation" },
  { id: "3", time: "15:00", title: "Exit Interview - John D.", type: "exit" },
];

const QUICK_LINKS: QuickLink[] = [
  { label: "Company Setup", route: "/(admin)/company-setup", icon: "briefcase" },
  { label: "Payscale", route: "/(admin)/payscale-config", icon: "dollar-sign", badge: "8 grades" },
  { label: "Data Import", route: "/(admin)/data-import", icon: "upload" },
  { label: "Onboarding", route: "/(admin)/onboarding-builder", icon: "git-branch", badge: "3 active" },
];

const HIRING_DATA: BarDataPoint[] = [
  { label: "Mon", value: 5 },
  { label: "Tue", value: 8 },
  { label: "Wed", value: 3 },
  { label: "Thu", value: 6 },
  { label: "Fri", value: 4 },
];

export default function AdminDashboardTab() {
  const [background, muted] = useThemeColor(["background", "muted"]);

  const insets = useSafeAreaInsets();
  const router = useRouter();
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const accent = useThemeColor("accent");
  const surface = useThemeColor("surface");

  const STATS: StatCard[] = [
    { label: "Total Employees", value: "248", sub: "231 active", progress: 93, color: foreground, iconName: "users" },
    { label: "Attendance", value: "89%", sub: "201 present", progress: 89, color: accent, iconName: "check-circle" },
    { label: "Pending", value: "15", sub: "Approvals", progress: 75, color: accent, iconName: "clock" },
  ];

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120, paddingHorizontal: 20, paddingTop: 12 }}
        >
          <View style={{ marginBottom: 20 }}>
            <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: mutedForeground }}>
              Good morning,
            </Text>
            <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 24, color: foreground, letterSpacing: -0.5 }}>
              Admin Overview
            </Text>
          </View>

          <View style={{ flexDirection: "row", gap: 10, marginBottom: 20 }}>
            {STATS.map((stat) => (
              <StatCardItem key={stat.label} stat={stat} />
            ))}
          </View>

          <View style={{ marginBottom: 20 }}>
            <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 16, color: foreground, marginBottom: 12 }}>
              Weekly Hiring Activity
            </Text>
            <View style={{ backgroundColor: surface, borderRadius: 16, padding: 16, alignItems: "center" }}>
              <BarChart data={HIRING_DATA} width={280} height={120} useGradient />
            </View>
          </View>

          <View style={{ marginBottom: 20 }}>
            <LeaveApprovals requests={LEAVE_REQUESTS} />
          </View>

          <View style={{ marginBottom: 20 }}>
            <TodaySchedule items={SCHEDULE} />
          </View>

          <View>
            <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 16, color: foreground, marginBottom: 12 }}>
              Quick Access
            </Text>
            <QuickLinks links={QUICK_LINKS} onNavigate={(route) => router.push(route as any)} />
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
