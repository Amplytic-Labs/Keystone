import React, { useEffect, useMemo } from 'react';
import { View, StyleSheet, ViewStyle, Dimensions } from 'react-native';
import Svg, { Rect, Defs, LinearGradient, Stop, Text as SvgText, G, Line } from 'react-native-svg';
import Animated, {
  useSharedValue, useAnimatedStyle, useAnimatedProps, withTiming, withSpring, withDelay, Easing, interpolate, useReducedMotion, ReduceMotion, SharedValue,
} from 'react-native-reanimated';
import { useTheme } from '../../lib/theme';

export interface BarDataItem { label: string; value: number; color?: string; }

export interface BarChartProps {
  data: BarDataItem[];
  width?: number;
  height?: number;
  barWidth?: number;
  spacing?: number;
  showValues?: boolean;
  animated?: boolean;
  defaultColor?: string;
  style?: ViewStyle;
  borderRadius?: number;
  padding?: { top?: number; right?: number; bottom?: number; left?: number };
  showBaseline?: boolean;
  maxValue?: number;
}

const BarChart: React.FC<BarChartProps> = ({
  data = [], width = Dimensions.get('window').width - 48, height = 200, barWidth = 32, spacing = 12, showValues = true, animated = true, defaultColor, style, borderRadius = 6, padding = { top: 30, right: 16, bottom: 50, left: 16 }, showBaseline = true, maxValue: propMaxValue,
}) => {
  const { colors: theme } = useTheme();
  const barDefaultColor = defaultColor || theme.primary;
  const reducedMotion = useReducedMotion();
  const barHeights = useSharedValue(data.map(() => 0));
  const opacityValue = useSharedValue(0);

  const chartWidth = width - (padding.left || 0) - (padding.right || 0);
  const chartHeight = height - (padding.top || 0) - (padding.bottom || 0);

  const maxValue = useMemo(() => {
    if (propMaxValue !== undefined) return propMaxValue;
    if (data.length === 0) return 100;
    return Math.ceil(Math.max(...data.map(d => d.value)) * 1.2 / 10) * 10;
  }, [data, propMaxValue]);

  const totalBarsWidth = data.length * barWidth + (data.length - 1) * spacing;
  const startX = padding.left + (chartWidth - totalBarsWidth) / 2;

  const processedData = useMemo(() => data.map((item, index) => ({
    ...item, x: startX + index * (barWidth + spacing), color: item.color || barDefaultColor, scaledHeight: (item.value / maxValue) * chartHeight,
  })), [data, startX, barWidth, spacing, barDefaultColor, maxValue, chartHeight]);

  useEffect(() => {
    const shouldAnimate = animated && reducedMotion === ReduceMotion.Never && data.length > 0;
    if (shouldAnimate) {
      opacityValue.value = withTiming(1, { duration: 400, easing: Easing.bezier(0.23, 1, 0.32, 1) });
      processedData.forEach((_, index) => { barHeights.value[index] = withDelay(index * 80, withSpring(processedData[index].scaledHeight, { duration: 400, dampingRatio: 1 })); });
    } else { opacityValue.value = 1; barHeights.value = processedData.map(item => item.scaledHeight); }
  }, [processedData.length, animated, reducedMotion]);

  const containerAnimatedStyle = useAnimatedStyle(() => ({ opacity: opacityValue.value }));
  const baselineY = (padding.top || 0) + chartHeight;
  const getGradientId = (index: number) => `bar-gradient-${index}-${Math.random().toString(36).substr(2, 9)}`;
  const adjustColorBrightness = (color: string, amount: number): string => {
    const hex = color.replace('#', ''); const num = parseInt(hex, 16);
    const r = Math.min(255, Math.max(0, ((num >> 16) & 0xff) + amount));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amount));
    const b = Math.min(255, Math.max(0, (num & 0xff) + amount));
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
  };

  return (
    <View style={[styles.container, style]}>
      <Animated.View style={[styles.animatedContainer, containerAnimatedStyle]}>
        <Svg width={width} height={height}>
          <Defs>{processedData.map((bar, index) => (<LinearGradient key={`grad-${index}`} id={getGradientId(index)} x1="0%" y1="0%" x2="0%" y2="100%"><Stop offset="0%" stopColor={bar.color} stopOpacity="1" /><Stop offset="100%" stopColor={adjustColorBrightness(bar.color, -20)} stopOpacity="1" /></LinearGradient>))}</Defs>
          {showBaseline && <Line x1={padding.left} y1={baselineY} x2={width - (padding.right || 0)} y2={baselineY} stroke={theme.border} strokeWidth={1} />}
          {processedData.map((bar, index) => (<AnimatedBar key={`bar-${index}-${bar.label}`} x={bar.x} y={baselineY} width={barWidth} height={bar.scaledHeight} fill={`url(#${getGradientId(index)})`} borderRadius={borderRadius} baselineY={baselineY} animatedHeight={barHeights} index={index} />))}
          {showValues && (<G>{processedData.map((bar, index) => (<AnimatedValueLabel key={`label-${index}-${bar.label}`} x={bar.x + barWidth / 2} y={baselineY - bar.scaledHeight - 8} value={bar.value} animatedHeight={barHeights} index={index} baselineY={baselineY} />))}</G>)}
          <G>{processedData.map((bar, index) => (<SvgText key={`x-label-${index}`} x={bar.x + barWidth / 2} y={height - (padding.bottom || 0) + 16} textAnchor="middle" dominantBaseline="hanging" fontSize={11} fill={theme.mutedForeground} fontFamily="System">{bar.label}</SvgText>))}</G>
        </Svg>
      </Animated.View>
    </View>
  );
};

interface AnimatedBarProps { x: number; y: number; width: number; height: number; fill: string; borderRadius: number; baselineY: number; animatedHeight: SharedValue<number[]>; index: number; }
const AnimatedBar: React.FC<AnimatedBarProps> = ({ x, width, fill, borderRadius, baselineY, animatedHeight, index }) => {
  const animatedProps = useAnimatedProps(() => { const currentHeight = animatedHeight.value[index] || 0; return { y: baselineY - currentHeight, height: Math.max(0, currentHeight) }; });
  const AnimatedRect = Animated.createAnimatedComponent(Rect);
  return <AnimatedRect animatedProps={animatedProps} x={x} width={width} rx={borderRadius} ry={borderRadius} fill={fill} />;
};

interface AnimatedValueLabelProps { x: number; y: number; value: number; animatedHeight: SharedValue<number[]>; index: number; baselineY: number; }
const AnimatedValueLabel: React.FC<AnimatedValueLabelProps> = ({ x, value, animatedHeight, index, baselineY }) => {
  const animatedProps = useAnimatedProps(() => { const currentHeight = animatedHeight.value[index] || 0; return { y: baselineY - currentHeight - 8, opacity: currentHeight > 5 ? 1 : 0 }; });
  const AnimatedText = Animated.createAnimatedComponent(SvgText);
  const { colors: theme } = useTheme();
  return <AnimatedText animatedProps={animatedProps} x={x} textAnchor="middle" dominantBaseline="auto" fontSize={11} fontWeight="600" fill={theme.foreground} fontFamily="System">{value.toString()}</AnimatedText>;
};

const styles = StyleSheet.create({ container: { justifyContent: 'center', alignItems: 'center' }, animatedContainer: { justifyContent: 'center', alignItems: 'center' } });

export { BarChart };
export default BarChart;
