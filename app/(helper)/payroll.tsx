import React from "react";
import { View, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import {
  PayrollHeader,
  SalarySummaryCard,
  SalaryBreakdownCard,
  QuickStatsCards,
  PayrollRunCard,
  PreviousPayslipsList,
} from "@/components/screens/helper/payroll";

const PayrollScreen = () => {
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
          <PayrollHeader />

          <SalarySummaryCard />

          <SalaryBreakdownCard />

          <QuickStatsCards />

          <PayrollRunCard />

          <PreviousPayslipsList />
        </ScrollView>
      </View>
    </View>
  );
};

export default PayrollScreen;
