import React from "react";
import { View, Text, Pressable } from "react-native";
import { ATTENDANCE_DATA } from "./data";
import AttendanceBar from "./AttendanceBar";
import { useThemeColor } from "heroui-native";

type AttendanceChartProps = {
  onViewDetails?: () => void;
};

const AttendanceChart = ({ onViewDetails }: AttendanceChartProps) => {
  const muted = useThemeColor("muted");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const accent = useThemeColor("accent");
  const surface = useThemeColor("surface");

  return (
    <View
      style={{
        marginHorizontal: 20,
        marginTop: 20,
        backgroundColor: surface,
        borderRadius: 24,
        padding: 20,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 20,
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 16,
            lineHeight: 22,
            color: foreground,
          }}
        >
          My Attendance
        </Text>
        <Pressable onPress={onViewDetails} hitSlop={8}>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 12,
              color: accent,
            }}
          >
            View Details
          </Text>
        </Pressable>
      </View>
      <Text
        style={{
          fontFamily: "Inter-Medium",
          fontSize: 13,
          color: mutedForeground,
          marginBottom: 16,
        }}
      >
        This Week
      </Text>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "flex-end",
        }}
      >
        {ATTENDANCE_DATA.map((day, index) => (
          <AttendanceBar key={index} day={day} />
        ))}
      </View>
    </View>
  );
};

export default AttendanceChart;
