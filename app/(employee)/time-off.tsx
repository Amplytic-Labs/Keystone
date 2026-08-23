import React from "react";
import { View, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import {
  TimeOffHeader,
  TimeOffBalanceGrid,
  TimeOffCalendar,
  TeamAwayList,
  UpcomingHolidays,
} from "@/components/screens/employee/time-off";

const TimeOffScreen = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View
        style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 32 }}
        >
          <TimeOffHeader
            onBackPress={() => router.back()}
            onRequestPress={() => {}}
          />
          <TimeOffBalanceGrid />
          <TimeOffCalendar />
          <TeamAwayList onViewAll={() => {}} />
          <UpcomingHolidays />
        </ScrollView>
      </View>
    </View>
  );
};

export default TimeOffScreen;
