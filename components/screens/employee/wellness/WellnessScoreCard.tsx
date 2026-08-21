import React from "react";
import { View, Text } from "react-native";
import Svg, { Circle } from "react-native-svg";
import {
  WELLNESS_SCORE,
  getScoreColor,
  getScoreLabel,
} from "./data";

type CircularProgressProps = {
  size: number;
  strokeWidth: number;
  score: number;
};

const CircularProgress = ({
  size,
  strokeWidth,
  score,
}: CircularProgressProps) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (score / 100) * circumference;
  const color = getScoreColor(score);

  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Svg width={size} height={size} style={{ transform: [{ rotate: "-90deg" }] }}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E5E7EB"
          strokeWidth={strokeWidth}
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </Svg>
      <View
        style={{
          position: "absolute",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 28,
            color: color,
          }}
        >
          {Math.round(score)}
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 10,
            color: "#8A8A82",
            marginTop: 2,
          }}
        >
          {getScoreLabel(score)}
        </Text>
      </View>
    </View>
  );
};

type WellnessScoreCardProps = {
  score?: number;
};

const WellnessScoreCard = ({ score = WELLNESS_SCORE }: WellnessScoreCardProps) => {
  return (
    <View
      className="bg-surface rounded-3xl p-4"
      style={{ alignItems: "center" }}
    >
      <Text
        style={{
          fontFamily: "Inter-SemiBold",
          fontSize: 10,
          color: "#8A8A82",
          textTransform: "uppercase",
          letterSpacing: 0.8,
          marginBottom: 8,
        }}
      >
        Wellness Score
      </Text>
      <CircularProgress size={100} strokeWidth={8} score={score} />
    </View>
  );
};

export default WellnessScoreCard;
