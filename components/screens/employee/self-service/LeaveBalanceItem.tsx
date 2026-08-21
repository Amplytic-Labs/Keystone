import React from "react";
import { View, Text } from "react-native";
import type { LeaveBalance } from "./data";
import { useThemeColor } from "heroui-native";

type LeaveBalanceItemProps = {
  leave: LeaveBalance;
};

const LeaveBalanceItem = ({ leave }: LeaveBalanceItemProps) => {
  const muted = useThemeColor("muted");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const background = useThemeColor("background");

  const percentage = (leave.used / leave.total) * 100;
  return (
    <View style={{ flex: 1, gap: 8 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text
          style={{
            fontFamily: "Inter-Medium",
            fontSize: 13,
            color: foreground,
          }}
        >
          {leave.type}
        </Text>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 12,
            color: mutedForeground,
          }}
        >
          {leave.used} / {leave.total} days
        </Text>
      </View>
      <View
        style={{
          width: "100%",
          height: 6,
          backgroundColor: background,
          borderRadius: 3,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            width: `${percentage}%`,
            height: "100%",
            backgroundColor: leave.color,
            borderRadius: 3,
          }}
        />
      </View>
    </View>
  );
};

export default LeaveBalanceItem;
