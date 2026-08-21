import React from "react";
import { View, Text } from "react-native";
import { useThemeColor } from "heroui-native";

type StatItem = {
  label: string;
  value: number;
  color: string;
};

type QuickStatsProps = {
  stats: StatItem[];
};

const QuickStats = ({ stats }: QuickStatsProps) => {
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  return (
    <View style={{ flexDirection: "row", gap: 10 }}>
      {stats.map((stat) => (
        <View
          key={stat.label}
          style={{
            flex: 1,
            backgroundColor: surface,
            borderRadius: 14,
            paddingVertical: 12,
            paddingHorizontal: 10,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 11,
              color: mutedForeground,
            }}
          >
            {stat.label}
          </Text>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 22,
              color: stat.color,
              marginTop: 4,
            }}
          >
            {stat.value}
          </Text>
        </View>
      ))}
    </View>
  );
};

export default QuickStats;
