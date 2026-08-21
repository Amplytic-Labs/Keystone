import React from "react";
import { View, Text } from "react-native";
import Svg, { Circle } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  withDelay,
  Easing,
} from "react-native-reanimated";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

type ProgressRingProps = {
  progress: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  centerLabel?: string;
  centerSubLabel?: string;
  centerLabelColor?: string;
  centerSubLabelColor?: string;
};

const ProgressRing = ({
  progress,
  size = 72,
  strokeWidth = 7,
  color = "#FF5A1F",
  trackColor = "#E3E0D7",
  centerLabel,
  centerSubLabel,
  centerLabelColor = "#0E0F0C",
  centerSubLabelColor = "#8A8A82",
}: ProgressRingProps) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedProgress = Math.max(0, Math.min(100, progress));
  const strokeDasharray = `${(clampedProgress / 100) * circumference} ${circumference}`;

  const animatedProgress = useSharedValue(0);

  React.useEffect(() => {
    animatedProgress.value = 0;
    animatedProgress.value = withDelay(100, withTiming(clampedProgress / 100, { duration: 800, easing: EASE_OUT }));
  }, [clampedProgress]);

  const animatedProps = useAnimatedProps(() => {
    return {
      strokeDasharray: `${animatedProgress.value * circumference} ${circumference}`,
    };
  });

  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={trackColor}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={strokeDasharray}
          strokeLinecap="round"
          rotation="-90"
          originX={size / 2}
          originY={size / 2}
          animatedProps={animatedProps}
        />
      </Svg>
      {(centerLabel || centerSubLabel) && (
        <View style={{ position: "absolute", alignItems: "center" }}>
          {centerLabel && (
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: size * 0.25,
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
                fontSize: size * 0.13,
                color: centerSubLabelColor,
                marginTop: 1,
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

export default ProgressRing;
