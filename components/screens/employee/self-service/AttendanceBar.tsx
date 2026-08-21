import React from "react";
import { View, Text } from "react-native";
import type { AttendanceDay } from "./data";
import { useThemeColor } from "heroui-native";

type AttendanceBarProps = {
  day: AttendanceDay;
};

const AttendanceBar = ({ day }: AttendanceBarProps) => {
  const border = useThemeColor("border");
  return (
    <View
      style={{
        alignItems: "center",
        gap: 8,
        flex: 1,
      }}
    >
      <View
        style={{
          width: 36,
          height: 100,
          alignItems: "flex-end",
          justifyContent: "flex-end",
        }}
      >
        {day.isFuture ? (
          <View
            style={{
              width: 36,
              height: 100,
              borderRadius: 8,
              borderWidth: 2,
              borderStyle: "dashed",
              borderColor: border,
            }}
          />
        ) : (
          <View
            style={{
              width: 36,
              height: `${day.percentage}%`,
              borderTopLeftRadius: 8,
              borderTopRightRadius: 8,
              borderBottomLeftRadius: 4,
              borderBottomRightRadius: 4,
              backgroundColor: day.isToday ? "#FF5A1F" : "#0E0F0C",
            }}
          />
        )}
      </View>
      <Text
        style={{
          fontFamily: day.isToday ? "Inter-SemiBold" : "Inter-Regular",
          fontSize: 11,
          color: day.isToday ? "#0E0F0C" : "#8A8A82",
        }}
      >
        {day.day}
      </Text>
    </View>
  );
};

export default AttendanceBar;
