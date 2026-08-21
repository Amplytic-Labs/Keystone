import React from "react";
import { View, Text } from "react-native";
import StatsCard from "./StatsCard";
import { statsData } from "./data";

const DepartmentStats = () => {
  return (
    <View style={{ paddingHorizontal: 20, paddingBottom: 20 }}>
      <View style={{ marginBottom: 12 }}>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 16,
            color: "#0E0F0C",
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
            color: "#8A8A82",
          }}
        >
          Overview of organizational metrics
        </Text>
      </View>

      <View style={{ flexDirection: "row", gap: 10 }}>
        {statsData.map((stat) => (
          <StatsCard key={stat.label} stat={stat} />
        ))}
      </View>
    </View>
  );
};

export default DepartmentStats;
