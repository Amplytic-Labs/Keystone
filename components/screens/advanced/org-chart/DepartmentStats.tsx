import React from "react";
import { View, Text } from "react-native";
import StatsCard from "./StatsCard";
import { statsData } from "./data";
import { useThemeColor } from "heroui-native";

const DepartmentStats = () => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <View style={{ paddingHorizontal: 20, paddingBottom: 20 }}>
      <View style={{ marginBottom: 12 }}>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 16,
            color: foreground,
            lineHeight: 22,
            marginBottom: 2,
          }}
        >
          Department Stats
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 11,
            color: mutedForeground,
          }}
        >
          Overview of organizational metrics
        </Text>
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {statsData.map((stat) => (
          <View key={stat.label} style={{ width: "48%" }}>
            <StatsCard stat={stat} />
          </View>
        ))}
      </View>
    </View>
  );
};

export default DepartmentStats;
