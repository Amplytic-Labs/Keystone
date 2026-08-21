import React from "react";
import { View, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import {
  SelfServiceHeader,
  QuickStatsRow,
  AttendanceChart,
  LeaveBalanceCard,
  PayslipsCard,
  QuickActionsGrid,
} from "@/components/screens/employee/self-service";

const SelfServiceScreen = () => {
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
          <SelfServiceHeader
            onBackPress={() => router.back()}
            onBellPress={() => {}}
          />
          <QuickStatsRow />
          <AttendanceChart onViewDetails={() => {}} />
          <LeaveBalanceCard onApplyLeave={() => {}} />
          <PayslipsCard onSeeAll={() => {}} />
          <QuickActionsGrid />
        </ScrollView>
      </View>
    </View>
  );
};

export default SelfServiceScreen;
