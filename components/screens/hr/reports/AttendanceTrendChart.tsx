import React from "react";
import { View, Text } from "react-native";
import { LineAreaChart } from "@/components/common/charts";
import { ATTENDANCE_TREND } from "./data";
import { useThemeColor } from "heroui-native";

const AttendanceTrendChart = () => {
  const foreground = useThemeColor("foreground");
  const surface = useThemeColor("surface");
  return (
    <View
      style={{
        backgroundColor: surface,
        borderRadius: 24,
        padding: 20,
      }}
    >
      <Text
        style={{
          fontFamily: "SpaceGrotesk-SemiBold",
          fontSize: 17,
          color: foreground,
          lineHeight: 22,
          marginBottom: 16,
        }}
      >
        Monthly Attendance Trend
      </Text>

      <View style={{ alignItems: "center" }}>
        <LineAreaChart
          data={ATTENDANCE_TREND.map((point) => ({ label: point.month, value: point.rate }))}
          width={294}
          height={120}
          strokeColor="#FF5A1F"
          gradientFrom="rgba(255, 90, 31, 0.3)"
          gradientTo="rgba(255, 90, 31, 0.02)"
          strokeWidth={2.5}
          showDots={true}
          dotColor="#FF5A1F"
          showLabels={true}
          labelColor="#8A8A82"
          maxValue={100}
        />
      </View>
    </View>
  );
};

export default AttendanceTrendChart;
