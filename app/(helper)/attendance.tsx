import React from "react";
import { View, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import {
  AttendanceHeader,
  MonthlyStatsCards,
  AttendanceOverviewCard,
  TodayStatusCard,
  AttendanceHistoryCard,
} from "@/components/screens/helper/attendance";

const AttendanceScreen = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 32 }}
        >
          <AttendanceHeader />

          <MonthlyStatsCards />

          <AttendanceOverviewCard />

          <TodayStatusCard />

          <AttendanceHistoryCard />
        </ScrollView>
      </View>
    </View>
  );
};

export default AttendanceScreen;
