import React from "react";
import { View, Text } from "react-native";
import { Card, useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { HelpStat } from "./data";

const StyledFeather = withUniwind(Feather);

type StatCardProps = {
  stat: HelpStat;
};

const StatCard = ({ stat }: StatCardProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <Card
      className="bg-surface"
      style={{
        flex: 1,
        borderRadius: 16,
        paddingHorizontal: 12,
        paddingVertical: 14,
        alignItems: "center",
        gap: 8,
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          backgroundColor: stat.bgColor,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <StyledFeather name={stat.icon as any} size={18} color={stat.color} />
      </View>
      <Text
        style={{
          fontFamily: "SpaceGrotesk-Bold",
          fontSize: 18,
          lineHeight: 24,
          color: foreground,
        }}
      >
        {stat.value}
      </Text>
      <Text
        style={{
          fontFamily: "Inter-Medium",
          fontSize: 10,
          color: mutedForeground,
          textAlign: "center",
          letterSpacing: 0.2,
        }}
      >
        {stat.label}
      </Text>
    </Card>
  );
};

export default StatCard;
