import React from "react";
import { View, Text } from "react-native";
import { PIPELINE_STAGES } from "./data";

type PipelineStatsProps = {
  counts: Record<string, number>;
};

const PipelineStats = ({ counts }: PipelineStatsProps) => {
  const total = PIPELINE_STAGES.reduce((sum, s) => sum + (counts[s.key] || 0), 0);
  return (
    <View style={{ paddingHorizontal: 20, paddingBottom: 20, flexDirection: "row", gap: 10 }}>
      {PIPELINE_STAGES.map((stage) => {
        const value = counts[stage.key] || 0;
        const isHighlighted = stage.key === "interviewed" || stage.key === "hired";
        return (
          <View
            key={stage.key}
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              paddingVertical: 14,
              paddingHorizontal: 8,
              backgroundColor: isHighlighted ? "#FF5A1F" : "#EBE8E0",
              borderRadius: 16,
              gap: 4,
            }}
          >
            <Text
              style={{
                fontFamily: isHighlighted ? "Inter-SemiBold" : "Inter-Medium",
                fontSize: 10,
                color: isHighlighted ? "#FFFFFF" : "#8A8A82",
                textTransform: "uppercase",
                letterSpacing: 0.5,
              }}
            >
              {stage.label}
            </Text>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 20,
                color: isHighlighted ? "#FFFFFF" : "#0E0F0C",
                lineHeight: 24,
              }}
            >
              {value}
            </Text>
          </View>
        );
      })}
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingVertical: 14,
          paddingHorizontal: 8,
          backgroundColor: "#0E0F0C",
          borderRadius: 16,
          gap: 4,
        }}
      >
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 10,
            color: "#FFFFFF",
            textTransform: "uppercase",
            letterSpacing: 0.5,
          }}
        >
          Total
        </Text>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 20,
            color: "#FFFFFF",
            lineHeight: 24,
          }}
        >
          {total}
        </Text>
      </View>
    </View>
  );
};

export default PipelineStats;
