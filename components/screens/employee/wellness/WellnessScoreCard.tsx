import React from "react";
import { View, Text } from "react-native";
import { ProgressRing } from "@/components/common/charts";
import { useThemeColor } from "heroui-native";
import {
  WELLNESS_SCORE,
  getScoreColor,
  getScoreLabel,
} from "./data";

type WellnessScoreCardProps = {
  score?: number;
};

const WellnessScoreCard = ({ score = WELLNESS_SCORE }: WellnessScoreCardProps) => {
  const mutedForeground = useThemeColor("muted");
  const color = getScoreColor(score);
  return (
    <View
      className="bg-surface rounded-3xl p-4"
      style={{ alignItems: "center" }}
    >
      <Text
        style={{
          fontFamily: "Inter-SemiBold",
          fontSize: 10,
          color: mutedForeground,
          textTransform: "uppercase",
          letterSpacing: 0.8,
          marginBottom: 8,
        }}
      >
        Wellness Score
      </Text>
      <ProgressRing
        progress={score}
        size={100}
        strokeWidth={8}
        color={color}
        trackColor="#E5E7EB"
        centerLabel={String(Math.round(score))}
        centerLabelColor={color}
        centerSubLabel={getScoreLabel(score)}
      />
    </View>
  );
};

export default WellnessScoreCard;
