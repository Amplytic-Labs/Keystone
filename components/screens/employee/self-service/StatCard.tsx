import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { QuickStat } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type StatCardProps = {
  stat: QuickStat;
};

const StatCard = ({ stat }: StatCardProps) => {
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  return (
    <View
      style={{
        backgroundColor: surface,
        borderRadius: 20,
        padding: 14,
        flex: 1,
        alignItems: "center",
        gap: 8,
      }}
    >
      <StyledFeather name={stat.iconName} size={20} color={stat.color} />
      <Text
        style={{
          fontFamily: "SpaceGrotesk-Bold",
          fontSize: 16,
          lineHeight: 20,
          color: stat.color,
        }}
      >
        {stat.value}
      </Text>
      <Text
        style={{
          fontFamily: "Inter-Medium",
          fontSize: 11,
          color: mutedForeground,
        }}
      >
        {stat.label}
      </Text>
    </View>
  );
};

export default StatCard;
