import React from "react";
import { View, Text } from "react-native";
import { PIPELINE_STATS } from "./data";

const PipelineStats = () => {
  return (
    <View style={{ paddingHorizontal: 20, paddingBottom: 20, flexDirection: "row", gap: 10 }}>
      {PIPELINE_STATS.map((stat) => (
        <View
          key={stat.label}
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 14,
            paddingHorizontal: 8,
            backgroundColor: stat.isHighlighted ? "#FF5A1F" : "#EBE8E0",
            borderRadius: 16,
            gap: 4,
          }}
        >
          <Text
            style={{
              fontFamily: stat.isHighlighted ? "Inter-SemiBold" : "Inter-Medium",
              fontSize: 10,
              color: stat.isHighlighted ? "#FFFFFF" : "#8A8A82",
              textTransform: "uppercase",
              letterSpacing: 0.5,
            }}
          >
            {stat.label}
          </Text>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 20,
              color: stat.isHighlighted ? "#FFFFFF" : "#0E0F0C",
              lineHeight: 24,
            }}
          >
            {stat.value}
          </Text>
        </View>
      ))}
    </View>
  );
};

export default PipelineStats;
