import React, { useEffect, useMemo } from "react";
import { View, Text } from "react-native";
import Svg, { Path, Defs, LinearGradient, Stop, Circle } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  withDelay,
  Easing,
} from "react-native-reanimated";
import { useTheme } from "@/lib/theme-context";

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
  gradientFrom?: string;
  gradientTo?: string;
  gradientFromOpacity?: number;
  gradientToOpacity?: number;
  showLabels?: boolean;
  labelColor?: string;
  strokeWidth?: number;
  showDots?: boolean;
  dotColor?: string;
  maxValue?: number;
  showGrid?: boolean;
  gridColor?: string;
};

const LineAreaChart = ({
  data,
  width = 320,
  height = 140,
  strokeColor,
  gradientFrom,
  gradientTo,
  gradientFromOpacity = 0.4,
  gradientToOpacity = 0,
  showLabels = true,
  labelColor,
  strokeWidth = 2.5,
  showDots = false,
  dotColor,
  maxValue,
  showGrid = true,
  gridColor,
}: LineAreaChartProps) => {
  const { isDark } = useTheme();
  const resolvedStroke = strokeColor || (isDark ? "#FF6B2F" : "#FF5A1F");
  const resolvedGradientFrom = gradientFrom || resolvedStroke;
  const resolvedGradientTo = gradientTo || resolvedStroke;
  const resolvedLabelColor = labelColor || (isDark ? "#9A9B97" : "#8A8A82");
  const resolvedGridColor = gridColor || (isDark ? "#383936" : "#F4F2EC");
  const resolvedDotColor = dotColor || resolvedStroke;

  const paddingLeft = 28;
  const paddingRight = 8;
  const paddingTop = 8;
  const paddingBottom = showLabels ? 20 : 8;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const max = maxValue || Math.max(...data.map((d) => d.value), 1);
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = 0;
    progress.value = withDelay(100, withTiming(1, { duration: 1000, easing: EASE_OUT }));
  }, [data]);

  const { linePath, areaPath, pointPositions, yLabels } = useMemo(() => {
    if (data.length === 0) {
      return { linePath: "", areaPath: "", pointPositions: [], yLabels: [] };
    }

    const stepX = data.length > 1 ? chartWidth / (data.length - 1) : 0;
    const points = data.map((d, i) => ({
      x: paddingLeft + i * stepX,
      y: paddingTop + chartHeight - (d.value / max) * chartHeight,
    }));

    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      const c1x = prev.x + (curr.x - prev.x) * 0.5;
      const c2x = curr.x - (curr.x - prev.x) * 0.5;
      path += ` C ${c1x} ${prev.y}, ${c2x} ${curr.y}, ${curr.x} ${curr.y}`;
    }

    const area = `${path} L ${points[points.length - 1].x} ${paddingTop + chartHeight} L ${points[0].x} ${paddingTop + chartHeight} Z`;

    const yStepCount = 3;
    const yStep = max / yStepCount;
    const yLabels = Array.from({ length: yStepCount + 1 }, (_, i) => {
      const value = Math.round(yStep * i);
      const y = paddingTop + chartHeight - (value / max) * chartHeight;
      return { value, y };
    });

    return { linePath: path, areaPath: area, pointPositions: points, yLabels };
  }, [data, chartWidth, chartHeight, max, paddingLeft, paddingTop]);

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

  const gradientId = useMemo(
    () => `lineAreaGradient-${Math.random().toString(36).substr(2, 9)}`,
    []
  );

  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={resolvedGradientFrom} stopOpacity={gradientFromOpacity} />
            <Stop offset="1" stopColor={resolvedGradientTo} stopOpacity={gradientToOpacity} />
          </LinearGradient>
        </Defs>

        {showGrid &&
          yLabels.map((label, i) => (
            <Path
              key={`grid-${i}`}
              d={`M ${paddingLeft} ${label.y} L ${width - paddingRight} ${label.y}`}
              stroke={resolvedGridColor}
              strokeWidth="1"
            />
          ))}

        <AnimatedPath d={areaPath} fill={`url(#${gradientId})`} animatedProps={animatedAreaProps} />
        <AnimatedPath
          d={linePath}
          fill="none"
          stroke={resolvedStroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          animatedProps={animatedLineProps}
        />

        {showDots &&
          pointPositions.map((pos, i) => (
            <Circle key={i} cx={pos.x} cy={pos.y} r={3.5} fill={resolvedDotColor} />
          ))}
      </Svg>

      {showGrid && (
        <View style={{ position: "absolute", left: 0, top: 0, width: paddingLeft, height: height - paddingBottom }}>
          {yLabels.map((label, i) => (
            <Text
              key={i}
              style={{
                position: "absolute",
                right: 4,
                top: label.y - 6,
                fontFamily: "Inter-Regular",
                fontSize: 9,
                color: resolvedLabelColor,
              }}
            >
              {label.value >= 1000 ? `${(label.value / 1000).toFixed(1)}k` : label.value}
            </Text>
          ))}
        </View>
      )}

      {showLabels && (
        <View style={{ position: "absolute", bottom: 0, left: paddingLeft, right: paddingRight, flexDirection: "row", justifyContent: "space-between" }}>
          {data.map((d, i) => (
            <Text
              key={i}
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 10,
                color: resolvedLabelColor,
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
