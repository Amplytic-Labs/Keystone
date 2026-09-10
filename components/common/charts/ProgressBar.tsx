import React from "react";
import { View, Text } from "react-native";
import Svg, { Rect } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  withDelay,
  Easing,
} from "react-native-reanimated";

const AnimatedRect = Animated.createAnimatedComponent(Rect);

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

type ProgressBarProps = {
  progress: number;
  width?: number;
  height?: number;
  color?: string;
  trackColor?: string;
  radius?: number;
  showLabel?: boolean;
  label?: string;
  labelColor?: string;
};

const ProgressBar = ({
  progress,
  width = 200,
  height = 8,
  color = "#FF5A1F",
  trackColor = "#E3E0D7",
  radius,
  showLabel = false,
  label,
  labelColor = "#0E0F0C",
}: ProgressBarProps) => {
  const clampedProgress = Math.max(0, Math.min(100, progress));
  const fillWidth = (clampedProgress / 100) * width;
  const resolvedRadius = radius ?? height / 2;
  const trackRadius = Math.min(resolvedRadius, width / 2, height / 2);
  const fillRadius = Math.min(trackRadius, fillWidth / 2);

  const animatedWidth = useSharedValue(0);

  React.useEffect(() => {
    animatedWidth.value = 0;
    animatedWidth.value = withDelay(100, withTiming(fillWidth, { duration: 700, easing: EASE_OUT }));
  }, [fillWidth]);

  const animatedProps = useAnimatedProps(() => {
    return {
      width: animatedWidth.value,
    };
  });

  return (
    <View>
      <Svg width={width} height={height}>
        <Rect
          x={0}
          y={0}
          width={width}
          height={height}
          rx={trackRadius}
          ry={trackRadius}
          fill={trackColor}
        />
        <AnimatedRect
          x={0}
          y={0}
          height={height}
          rx={fillRadius}
          ry={fillRadius}
          fill={color}
          animatedProps={animatedProps}
        />
      </Svg>
      {showLabel && (
        <Text
          style={{
            fontFamily: "Inter-Medium",
            fontSize: 11,
            color: labelColor,
            marginTop: 4,
          }}
        >
          {label || `${clampedProgress}%`}
        </Text>
      )}
    </View>
  );
};

export default ProgressBar;
