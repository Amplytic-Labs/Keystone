import React from "react";
import { View, Text } from "react-native";
import { useThemeColor } from "heroui-native";
import { statusConfig } from "./data";

type StatusBadgeProps = { status: string };

const StatusBadge = ({ status }: StatusBadgeProps) => {
  const cfg = statusConfig(status);
  return (
    <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: cfg.bg, borderRadius: 9999, paddingHorizontal: 10, paddingVertical: 4 }}>
      <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 10, color: cfg.color }}>{cfg.label}</Text>
    </View>
  );
};
export default StatusBadge;
