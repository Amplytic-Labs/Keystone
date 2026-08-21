import React from "react";
import { View, Text } from "react-native";
import { Card, useThemeColor } from "heroui-native";
import type { OrgStat } from "./data";

type StatsCardProps = {
  stat: OrgStat;
};

const StatsCard = ({ stat }: StatsCardProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <Card
      className="bg-surface"
      style={{
        flex: 1,
        borderRadius: 16,
        paddingHorizontal: 14,
        paddingVertical: 12,
      }}
    >
      <View style={{ gap: 6 }}>
        <Text style={{ fontSize: 18 }}>{stat.icon}</Text>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 18,
            color: foreground,
            lineHeight: 22,
          }}
        >
          {stat.value}
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 10,
            color: mutedForeground,
            lineHeight: 14,
          }}
        >
          {stat.label}
        </Text>
      </View>
    </Card>
  );
};

export default StatsCard;
