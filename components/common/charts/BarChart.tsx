import React, { useEffect } from "react";
import { View, Text } from "react-native";
import Svg, { Rect, Defs, LinearGradient, Stop } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  withDelay,
  Easing,
} from "react-native-reanimated";

const AnimatedRect = Animated.createAnimatedComponent(Rect);

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

export type BarDataPoint = {
  label: string;
  value: number;
  color?: string;
};

type BarChartProps = {
  data: BarDataPoint[];
  width?: number;
  height?: number;
  barWidth?: number;
  barRadius?: number;
  gap?: number;
  maxValue?: number;
  showLabels?: boolean;
  showValues?: boolean;
  labelColor?: string;
  valueColor?: string;
  useGradient?: boolean;
  gradientFrom?: string;
  gradientTo?: string;
};

const BarChart = ({
  data,
  width = 320,
  height = 160,
  barWidth = 24,
  barRadius = 6,
  gap = 12,
  maxValue,
  showLabels = true,
  showValues = false,
  labelColor = "#8A8A82",
  valueColor = "#0E0F0C",
  useGradient = false,
  gradientFrom = "#FF5A1F",
  gradientTo = "#FF8A5C",
}: BarChartProps) => {
  const max = maxValue || Math.max(...data.map((d) => d.value), 1);
  const chartHeight = height - (showLabels ? 24 : 0) - (showValues ? 20 : 0);
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = 0;
    progress.value = withDelay(100, withTiming(1, { duration: 700, easing: EASE_OUT }));
  }, [data]);

  return (
    <View style={{ width, height }}>
      <Svg width={width} height={chartHeight}>
        {useGradient && (
          <Defs>
            <LinearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={gradientFrom} />
              <Stop offset="1" stopColor={gradientTo} />
            </LinearGradient>
          </Defs>
        )}
        {data.map((point, index) => {
          const barHeight = (point.value / max) * chartHeight;
          const x = index * (barWidth + gap);

          const animatedProps = useAnimatedProps(() => {
            return {
              height: barHeight * progress.value,
              y: chartHeight - barHeight * progress.value,
            };
          });

          const fill = useGradient ? "url(#barGradient)" : point.color || "#FF5A1F";

          return (
            <AnimatedRect
              key={index}
              x={x}
              width={barWidth}
              rx={barRadius}
              ry={barRadius}
              fill={fill}
              animatedProps={animatedProps}
            />
          );
        })}
      </Svg>
      {showLabels && (
        <View style={{ flexDirection: "row", marginTop: 4 }}>
          {data.map((point, index) => (
            <View key={index} style={{ width: barWidth, marginRight: gap, alignItems: "center" }}>
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 10,
                  color: labelColor,
                }}
              >
                {point.label}
              </Text>
            </View>
          ))}
        </View>
      )}
      {showValues && (
        <View style={{ flexDirection: "row", position: "absolute", top: 0 }}>
          {data.map((point, index) => (
            <View key={index} style={{ width: barWidth, marginRight: gap, alignItems: "center" }}>
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 10,
                  color: valueColor,
                }}
              >
                {point.value}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

export default BarChart;
