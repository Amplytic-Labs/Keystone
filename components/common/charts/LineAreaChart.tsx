import React, { useEffect, useMemo } from "react";
import { View, Text } from "react-native";
import Svg, { Path, Defs, LinearGradient, Stop } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  withDelay,
  Easing,
} from "react-native-reanimated";

const AnimatedPath = Animated.createAnimatedComponent(Path);

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

export type LineDataPoint = {
  label: string;
  value: number;
};

type LineAreaChartProps = {
  data: LineDataPoint[];
  width?: number;
  height?: number;
  strokeColor?: string;
  fillColor?: string;
  gradientFrom?: string;
  gradientTo?: string;
  showLabels?: boolean;
  labelColor?: string;
  strokeWidth?: number;
  showDots?: boolean;
  dotColor?: string;
  maxValue?: number;
};

const LineAreaChart = ({
  data,
  width = 320,
  height = 140,
  strokeColor = "#FF5A1F",
  gradientFrom = "rgba(255, 90, 31, 0.25)",
  gradientTo = "rgba(255, 90, 31, 0)",
  showLabels = true,
  labelColor = "#8A8A82",
  strokeWidth = 2,
  showDots = false,
  dotColor = "#FF5A1F",
  maxValue,
}: LineAreaChartProps) => {
  const max = maxValue || Math.max(...data.map((d) => d.value), 1);
  const chartHeight = height - (showLabels ? 20 : 0);
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = 0;
    progress.value = withDelay(100, withTiming(1, { duration: 1000, easing: EASE_OUT }));
  }, [data]);

  const { linePath, areaPath, dotPositions } = useMemo(() => {
    if (data.length === 0) return { linePath: "", areaPath: "", dotPositions: [] };

    const stepX = width / Math.max(data.length - 1, 1);
    const points = data.map((d, i) => ({
      x: i * stepX,
      y: chartHeight - (d.value / max) * chartHeight,
    }));

    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      const midX = (prev.x + curr.x) / 2;
      path += ` Q ${prev.x} ${prev.y} ${midX} ${(prev.y + curr.y) / 2}`;
      path += ` Q ${midX} ${(prev.y + curr.y) / 2} ${curr.x} ${curr.y}`;
    }

    const area = `${path} L ${width} ${chartHeight} L 0 ${chartHeight} Z`;

    return { linePath: path, areaPath: area, dotPositions: points };
  }, [data, width, chartHeight, max]);

  const animatedLineProps = useAnimatedProps(() => {
    const totalLength = linePath.length * 0.5;
    return {
      strokeDasharray: `${totalLength * progress.value} ${totalLength * 2}`,
    };
  });

  const animatedAreaProps = useAnimatedProps(() => {
    return {
      opacity: progress.value,
    };
  });

  return (
    <View style={{ width, height }}>
      <Svg width={width} height={chartHeight}>
        <Defs>
          <LinearGradient id="lineAreaGradient" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={gradientFrom} />
            <Stop offset="1" stopColor={gradientTo} />
          </LinearGradient>
        </Defs>
        <AnimatedPath d={areaPath} fill="url(#lineAreaGradient)" animatedProps={animatedAreaProps} />
        <AnimatedPath
          d={linePath}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          animatedProps={animatedLineProps}
        />
        {showDots &&
          dotPositions.map((pos, i) => (
            <View
              key={i}
              style={{
                position: "absolute",
                left: pos.x - 3,
                top: pos.y - 3,
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: dotColor,
              }}
            />
          ))}
      </Svg>
      {showLabels && (
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 4 }}>
          {data.map((d, i) => (
            <Text
              key={i}
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 10,
                color: labelColor,
              }}
            >
              {d.label}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
};

export default LineAreaChart;
