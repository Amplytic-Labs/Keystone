import React, { useEffect } from "react";
import { View, Text } from "react-native";
import Svg, { Circle, G } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  withDelay,
  Easing,
} from "react-native-reanimated";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

export type DonutSegment = {
  value: number;
  color: string;
  label?: string;
};

type DonutChartProps = {
  segments: DonutSegment[];
  size?: number;
  strokeWidth?: number;
  centerLabel?: string;
  centerSubLabel?: string;
  centerLabelColor?: string;
  centerSubLabelColor?: string;
  gap?: number;
};

const DonutChart = ({
  segments,
  size = 120,
  strokeWidth = 12,
  centerLabel,
  centerSubLabel,
  centerLabelColor = "#0E0F0C",
  centerSubLabelColor = "#8A8A82",
  gap = 0,
}: DonutChartProps) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((sum, s) => sum + s.value, 0);

  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = 0;
    progress.value = withDelay(100, withTiming(1, { duration: 800, easing: EASE_OUT }));
  }, [segments]);

  let cumulativeOffset = 0;

  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size}>
        <G rotation="-90" origin={size / 2}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#E3E0D7"
            strokeWidth={strokeWidth}
            fill="none"
          />
          {segments.map((segment, index) => {
            const percentage = total > 0 ? segment.value / total : 0;
            const strokeDasharray = `${circumference * percentage} ${circumference}`;
            const strokeDashoffset = -cumulativeOffset * circumference;

            const animatedProps = useAnimatedProps(() => {
              return {
                strokeDasharray: `${circumference * percentage * progress.value} ${circumference}`,
              };
            });

            cumulativeOffset += percentage + (gap / circumference);

            return (
              <AnimatedCircle
                key={index}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke={segment.color}
                strokeWidth={strokeWidth}
                fill="none"
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                animatedProps={animatedProps}
              />
            );
          })}
        </G>
      </Svg>
      {(centerLabel || centerSubLabel) && (
        <View style={{ position: "absolute", alignItems: "center" }}>
          {centerLabel && (
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: size * 0.22,
                color: centerLabelColor,
              }}
            >
              {centerLabel}
            </Text>
          )}
          {centerSubLabel && (
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: size * 0.1,
                color: centerSubLabelColor,
                marginTop: 2,
              }}
            >
              {centerSubLabel}
            </Text>
          )}
        </View>
      )}
    </View>
  );
};

export default DonutChart;
