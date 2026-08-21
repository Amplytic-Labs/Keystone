import React from "react";
import { View, Text } from "react-native";
import { Card } from "heroui-native";
import type { OrgStat } from "./data";

type StatsCardProps = {
  stat: OrgStat;
};

const StatsCard = ({ stat }: StatsCardProps) => {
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
            color: "#0E0F0C",
            lineHeight: 22,
          }}
        >
          {stat.value}
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 10,
            color: "#8A8A82",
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
