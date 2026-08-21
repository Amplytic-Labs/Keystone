import React from "react";
import { View, Text } from "react-native";
import Svg, { Circle } from "react-native-svg";

type ProgressRingProps = {
  size?: number;
  strokeWidth?: number;
  progress: number;
  color: string;
  children?: React.ReactNode;
};

const ProgressRing = ({
  size = 72,
  strokeWidth = 7,
  progress,
  color,
  children,
}: ProgressRingProps) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const clampedProgress = Math.max(0, Math.min(100, progress));
  const offset = circumference - (clampedProgress / 100) * circumference;

  return (
    <View style={{ width: size, height: size, position: "relative" }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: "-90deg" }] }}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E3E0D7"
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
          top: 0,
          left: 0,
          width: size,
          height: size,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {children}
      </View>
    </View>
  );
};

export default ProgressRing;

type ProgressRingValueProps = {
  value: string | number;
  progress: number;
  showPercentage?: boolean;
};

export const ProgressRingValue = ({
  value,
  progress,
  showPercentage = false,
}: ProgressRingValueProps) => {
  return (
    <Text
      style={{
        fontFamily: "Geist-Bold",
        fontSize: showPercentage ? 16 : 18,
        lineHeight: 22,
        color: "#0E0F0C",
      }}
    >
      {showPercentage ? `${progress}%` : value}
    </Text>
  );
};
