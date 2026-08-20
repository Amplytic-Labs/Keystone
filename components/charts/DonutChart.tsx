import React, { useEffect, useMemo } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop, Text as SvgText, G } from 'react-native-svg';
import Animated, {
  useSharedValue, useAnimatedProps, useAnimatedStyle, withTiming, withDelay, Easing, interpolate, useReducedMotion, ReduceMotion, SharedValue,
} from 'react-native-reanimated';
import { useTheme } from '../../lib/theme';

export interface DonutSegment { label: string; value: number; color?: string; }

export interface DonutChartProps {
  data: DonutSegment[];
  size?: number;
  innerRadiusRatio?: number;
  showCenterLabel?: boolean;
  centerText?: string;
  centerSubText?: string;
  style?: ViewStyle;
  animated?: boolean;
  segmentGap?: number;
}

const DonutChart: React.FC<DonutChartProps> = ({
  data = [], size = 200, innerRadiusRatio = 0.6, showCenterLabel = true, centerText, centerSubText, style, animated = true, segmentGap = 2,
}) => {
  const { colors: theme } = useTheme();
  const reducedMotion = useReducedMotion();
  const segmentAnimations = useSharedValue(data.map(() => 0));
  const scaleValue = useSharedValue(0.9);
  const opacityValue = useSharedValue(0);

  const DEFAULT_COLORS = [theme.chart1, theme.chart2, theme.chart3, theme.chart4, theme.chart5, '#EC4899', '#14B8A6', '#F97316'];

  const centerX = size / 2;
  const centerY = size / 2;
  const outerRadius = (size - 20) / 2;
  const innerRadius = outerRadius * innerRadiusRatio;

  const processedData = useMemo(() => data.map((item, index) => ({ ...item, color: item.color || DEFAULT_COLORS[index % DEFAULT_COLORS.length] })), [data]);
  const total = useMemo(() => processedData.reduce((sum, item) => sum + item.value, 0), [processedData]);

  const createSegmentPath = (startAngle: number, endAngle: number, outerR: number, innerR: number): string => {
    const startRad = ((startAngle - 90) * Math.PI) / 180;
    const endRad = ((endAngle - 90) * Math.PI) / 180;
    const x1 = centerX + outerR * Math.cos(startRad), y1 = centerY + outerR * Math.sin(startRad);
    const x2 = centerX + outerR * Math.cos(endRad), y2 = centerY + outerR * Math.sin(endRad);
    const x3 = centerX + innerR * Math.cos(endRad), y3 = centerY + innerR * Math.sin(endRad);
    const x4 = centerX + innerR * Math.cos(startRad), y4 = centerY + innerR * Math.sin(startRad);
    const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;
    return [`M ${x1} ${y1}`, `A ${outerR} ${outerR} 0 ${largeArcFlag} 1 ${x2} ${y2}`, `L ${x3} ${y3}`, `A ${innerR} ${innerR} 0 ${largeArcFlag} 0 ${x4} ${y4}`, 'Z'].join(' ');
  };

  const segments = useMemo(() => {
    if (total === 0) return [];
    let currentAngle = 0;
    return processedData.map((item, index) => {
      const percentage = (item.value / total) * 100;
      const angleSpan = index < processedData.length - 1 ? angleSpan - segmentGap : angleSpan;
      const adjustedAngleSpan = index < processedData.length - 1 ? angleSpan - segmentGap : angleSpan;
      const startAngle = currentAngle;
      const endAngle = startAngle + adjustedAngleSpan;
      currentAngle = endAngle + (index < processedData.length - 1 ? segmentGap : 0);
      return { ...item, percentage, startAngle, endAngle, path: createSegmentPath(startAngle, endAngle, outerRadius, innerRadius) };
    });
  }, [processedData, total, outerRadius, innerRadius, segmentGap]);

  useEffect(() => {
    const shouldAnimate = animated && reducedMotion === ReduceMotion.Never;
    if (shouldAnimate && segments.length > 0) {
      scaleValue.value = withTiming(1, { duration: 500, easing: Easing.bezier(0.23, 1, 0.32, 1) });
      opacityValue.value = withTiming(1, { duration: 500, easing: Easing.bezier(0.23, 1, 0.32, 1) });
      segments.forEach((_, index) => { segmentAnimations.value[index] = withDelay(index * 100, withTiming(1, { duration: 600, easing: Easing.bezier(0.23, 1, 0.32, 1) })); });
    } else { scaleValue.value = 1; opacityValue.value = 1; segmentAnimations.value = segments.map(() => 1); }
  }, [segments.length, animated, reducedMotion]);

  const containerAnimatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scaleValue.value }], opacity: opacityValue.value }));
  const getGradientId = (index: number) => `donut-gradient-${index}-${Math.random().toString(36).substr(2, 9)}`;
  const lightenColor = (color: string, percent: number): string => {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.min(255, ((num >> 16) & 0xff) + amt), G = Math.min(255, ((num >> 8) & 0xff) + amt), B = Math.min(255, (num & 0xff) + amt);
    return `#${(0x1000000 + (R << 16) + (G << 8) + B).toString(16).slice(1)}`;
  };

  return (
    <View style={[styles.container, style]}>
      <Animated.View style={[styles.animatedContainer, containerAnimatedStyle]}>
        <Svg width={size} height={size}>
          <Defs>{segments.map((segment, index) => (<LinearGradient key={`grad-${index}`} id={getGradientId(index)} x1="0%" y1="0%" x2="100%" y2="100%"><Stop offset="0%" stopColor={segment.color} stopOpacity="1" /><Stop offset="100%" stopColor={lightenColor(segment.color, 20)} stopOpacity="1" /></LinearGradient>))}</Defs>
          {segments.map((segment, index) => (<DonutSegmentPath key={`segment-${index}-${segment.label}`} d={segment.path} fill={`url(#${getGradientId(index)})`} index={index} animatedProgress={segmentAnimations} />))}
          {showCenterLabel && (<G><SvgText x={centerX} y={centerY - (centerSubText ? 6 : 0)} textAnchor="middle" dominantBaseline="central" fontSize={size * 0.12} fontWeight="700" fill={theme.foreground} fontFamily="System">{centerText || total.toString()}</SvgText>{centerSubText && <SvgText x={centerX} y={centerY + size * 0.08} textAnchor="middle" dominantBaseline="central" fontSize={size * 0.05} fontWeight="400" fill={theme.mutedForeground} fontFamily="System">{centerSubText}</SvgText>}</G>)}
        </Svg>
      </Animated.View>
    </View>
  );
};

interface DonutSegmentPathProps { d: string; fill: string; index: number; animatedProgress: SharedValue<number[]>; }
const DonutSegmentPath: React.FC<DonutSegmentPathProps> = ({ d, fill, index, animatedProgress }) => {
  const animatedProps = useAnimatedProps(() => ({ opacity: animatedProgress.value[index] || 0 }));
  const AnimatedPath = Animated.createAnimatedComponent(Path);
  return <AnimatedPath animatedProps={animatedProps} d={d} fill={fill} />;
};

const styles = StyleSheet.create({ container: { justifyContent: 'center', alignItems: 'center' }, animatedContainer: { justifyContent: 'center', alignItems: 'center' } });

export { DonutChart };
export default DonutChart;
