import React, { useEffect, useMemo } from 'react';
import { View, StyleSheet, ViewStyle, Dimensions } from 'react-native';
import Svg, { Path, Line, Circle as SvgCircle, Defs, LinearGradient, Stop, Text as SvgText, G, Rect } from 'react-native-svg';
import Animated, {
  useSharedValue, useAnimatedProps, useAnimatedStyle, withTiming, Easing, interpolate, useReducedMotion, ReduceMotion, SharedValue,
} from 'react-native-reanimated';
import { useTheme } from '../../lib/theme';

export interface LineChartProps {
  data: number[];
  labels?: string[];
  width?: number;
  height?: number;
  color?: string;
  showArea?: boolean;
  areaColor?: string;
  showGrid?: boolean;
  gridLines?: number;
  showDots?: boolean;
  lineWidth?: number;
  dotRadius?: number;
  style?: ViewStyle;
  animated?: boolean;
  padding?: { top?: number; right?: number; bottom?: number; left?: number };
  formatYValue?: (value: number) => string;
}

const LineChart: React.FC<LineChartProps> = ({
  data = [], labels = [], width = Dimensions.get('window').width - 48, height = 200, color, showArea = true, areaColor, showGrid = true, gridLines = 5, showDots = true, lineWidth = 3, dotRadius = 4, style, animated = true, padding = { top: 20, right: 20, bottom: 40, left: 40 }, formatYValue,
}) => {
  const { colors: theme } = useTheme();
  const lineColor = color || theme.primary;
  const reducedMotion = useReducedMotion();
  const progressValue = useSharedValue(0);
  const opacityValue = useSharedValue(0);

  const chartWidth = width - (padding.left || 0) - (padding.right || 0);
  const chartHeight = height - (padding.top || 0) - (padding.bottom || 0);
  const { minValue, maxValue } = useMemo(() => {
    if (data.length === 0) return { minValue: 0, maxValue: 100 };
    const min = Math.min(...data), max = Math.max(...data);
    const paddingVal = (max - min) * 0.1 || 10;
    return { minValue: Math.floor((min - paddingVal) / 10) * 10, maxValue: Math.ceil((max + paddingVal) / 10) * 10 };
  }, [data]);
  const calculatedYRange = maxValue - minValue || 1;

  const points = useMemo(() => {
    if (data.length === 0) return [];
    const xStep = chartWidth / (data.length > 1 ? data.length - 1 : 1);
    return data.map((value, index) => ({
      x: padding.left + (data.length === 1 ? chartWidth / 2 : index * xStep),
      y: padding.top + chartHeight - ((value - minValue) / calculatedYRange) * chartHeight, value,
    }));
  }, [data, chartWidth, chartHeight, padding, calculatedYRange, minValue]);

  const linePath = useMemo(() => {
    if (points.length === 0) return '';
    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
    let path = `M ${points[0].x} ${points[0].y}`;
    if (points.length > 2) for (let i = 0; i < points.length - 1; i++) { const p0 = points[i], p1 = points[i + 1]; path += ` C ${(p0.x + p1.x) / 2} ${p0.y}, ${(p0.x + p1.x) / 2} ${p1.y}, ${p1.x} ${p1.y}`; }
    else path += ` L ${points[1].x} ${points[1].y}`;
    return path;
  }, [points]);

  const areaPath = useMemo(() => {
    if (!showArea || points.length === 0) return '';
    const baselineY = padding.top + chartHeight;
    return `${linePath} L ${points[points.length - 1]?.x || baselineY} ${baselineY} L ${points[0]?.x || 0} ${baselineY} Z`;
  }, [linePath, showArea, points, chartHeight, padding]);

  const gridLinesData = useMemo(() => {
    const lines = [];
    for (let i = 0; i <= gridLines; i++) {
      const y = padding.top + (chartHeight / gridLines) * i;
      const value = maxValue - (calculatedYRange / gridLines) * i;
      lines.push({ y, value, label: formatYValue ? formatYValue(Math.round(value)) : Math.round(value).toString() });
    }
    return lines;
  }, [gridLines, chartHeight, padding, maxValue, calculatedYRange, formatYValue]);

  useEffect(() => {
    const shouldAnimate = animated && reducedMotion === ReduceMotion.Never && data.length > 0;
    if (shouldAnimate) { opacityValue.value = withTiming(1, { duration: 300 }); progressValue.value = withTiming(1, { duration: 1200 }); }
    else { progressValue.value = 1; opacityValue.value = 1; }
  }, [data.length, animated, reducedMotion]);

  const containerAnimatedStyle = useAnimatedStyle(() => ({ opacity: opacityValue.value }));
  const gradientId = `area-gradient-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <View style={[styles.container, style]}>
      <Animated.View style={[styles.animatedContainer, containerAnimatedStyle]}>
        <Svg width={width} height={height}>
          <Defs><LinearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%"><Stop offset="0%" stopColor={areaColor || lineColor} stopOpacity="0.4" /><Stop offset="100%" stopColor={areaColor || lineColor} stopOpacity="0.05" /></LinearGradient></Defs>
          {showGrid && (<G>{gridLinesData.map((line, index) => (<G key={`grid-${index}`}><Line x1={padding.left} y1={line.y} x2={width - (padding.right || 0)} y2={line.y} stroke={theme.border} strokeWidth={1} strokeDasharray="4,4" /><SvgText x={padding.left - 8} y={line.y} textAnchor="end" dominantBaseline="middle" fontSize={10} fill={theme.mutedForeground} fontFamily="System">{line.label}</SvgText></G>))}</G>)}
          {labels.length > 0 && (<G>{points.map((point, index) => (<SvgText key={`label-${index}`} x={point.x} y={height - (padding.bottom || 0) + 16} textAnchor="middle" dominantBaseline="hanging" fontSize={11} fill={theme.mutedForeground} fontFamily="System">{labels[index] || ''}</SvgText>))}</G>)}
          {showArea && areaPath && <AnimatedPath d={areaPath} fill={`url(#${gradientId})`} progress={progressValue} />}
          {linePath && <AnimatedPath d={linePath} fill="none" stroke={lineColor} strokeWidth={lineWidth} strokeLinecap="round" strokeLinejoin="round" progress={progressValue} />}
          {showDots && points.map((point, index) => (<AnimatedDot key={`dot-${index}`} cx={point.x} cy={point.y} r={dotRadius} fill={lineColor} progress={progressValue} delay={index * 50} />))}
        </Svg>
      </Animated.View>
    </View>
  );
};

interface AnimatedPathProps { d: string; fill?: string; stroke?: string; strokeWidth?: number; strokeLinecap?: 'round' | 'butt' | 'square'; strokeLinejoin?: 'round' | 'miter' | 'bevel'; progress: SharedValue<number>; }
const AnimatedPath: React.FC<AnimatedPathProps> = ({ d, fill, stroke, strokeWidth, strokeLinecap, strokeLinejoin, progress }) => {
  const animatedProps = useAnimatedProps(() => ({ opacity: progress.value }));
  const AnimatedPathComponent = Animated.createAnimatedComponent(Path);
  return <AnimatedPathComponent animatedProps={animatedProps} d={d} fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinecap={strokeLinecap} strokeLinejoin={strokeLinejoin} />;
};

interface AnimatedDotProps { cx: number; cy: number; r: number; fill: string; progress: SharedValue<number>; delay?: number; }
const AnimatedDot: React.FC<AnimatedDotProps> = ({ cx, cy, r, fill, progress, delay = 0 }) => {
  const delayedProgress = useSharedValue(0);
  useEffect(() => {}, []);
  const animatedProps = useAnimatedProps(() => {
    const effectiveProgress = Math.max(0, Math.min(1, (progress.value * 1.5) - (delay / 1000)));
    return { opacity: effectiveProgress, scale: 0.5 + effectiveProgress * 0.5 };
  });
  const AnimatedCircle = Animated.createAnimatedComponent(SvgCircle);
  return <AnimatedCircle animatedProps={animatedProps} cx={cx} cy={cy} r={r} fill={fill} />;
};

const styles = StyleSheet.create({ container: { justifyContent: 'center', alignItems: 'center' }, animatedContainer: { justifyContent: 'center', alignItems: 'center' } });

export { LineChart };
export default LineChart;
