import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { AdvancedHeader } from "@/components/screens/advanced/_shared";
import { useThemeColor } from "heroui-native";
import {
  WeekNavigator,
  MiniCalendarGrid,
  ShiftLegend,
  ShiftList,
  QuickActionsBar,
} from "@/components/screens/advanced/shifts";

const ShiftSchedulingScreen = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [selectedDayIndex, setSelectedDayIndex] = useState(2);

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
          <AdvancedHeader
            title="Schedules"
            subtitle="March 2025 · Week 12"
            titleSize={17}
            onBack={() => router.back()}
          />

          <WeekNavigator />
          <MiniCalendarGrid selectedIndex={selectedDayIndex} onSelect={setSelectedDayIndex} />
          <ShiftLegend />
          <ShiftList selectedIndex={selectedDayIndex} />
          <QuickActionsBar />
        </ScrollView>
      </View>
    </View>
  );
};

export default ShiftSchedulingScreen;
