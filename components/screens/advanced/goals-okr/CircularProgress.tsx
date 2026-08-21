import React from "react";
import { View, Text } from "react-native";
import Svg, { Circle } from "react-native-svg";

type CircularProgressProps = {
  size?: number;
  strokeWidth?: number;
  progress?: number;
  color?: string;
  trackColor?: string;
};

const CircularProgress = ({
  size = 120,
  strokeWidth = 10,
  progress = 0,
  color = "#FF5A1F",
  trackColor = "rgba(255, 255, 255, 0.12)",
}: CircularProgressProps) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const clamped = Math.max(0, Math.min(100, progress));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <View style={{ width: size, height: size, position: "relative" }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: "-90deg" }] }}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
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
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 32,
            lineHeight: 38,
            color: "#FFFFFF",
          }}
        >
          {progress}%
        </Text>
      </View>
    </View>
  );
};

export default CircularProgress;
