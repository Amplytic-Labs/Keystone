import React, { useEffect, useMemo } from 'react';
import { View, ViewStyle, Text } from 'react-native';
import Svg, { Rect, Defs, LinearGradient, Stop } from 'react-native-svg';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withDelay, Easing } from 'react-native-reanimated';
import { useTheme } from '../../lib/theme';

export interface HorizontalBarChartData { label: string; value: number; color?: string; maxValue?: number; }

export interface HorizontalBarChartProps {
  data: HorizontalBarChartData[];
  width: number;
  height: number;
  barHeight?: number;
  spacing?: number;
  showValues?: boolean;
  showLabels?: boolean;
  animated?: boolean;
  valueFormat?: (value: number) => string;
  style?: ViewStyle;
}

const AnimatedBar: React.FC<{
  index: number; x: number; y: number; width: number; height: number; color: string; maxValue: number; value: number; showValue: boolean; valueFormat?: (value: number) => string; isRTL: boolean; animationDelay: number; chartWidth: number;
}> = React.memo(({ index, x, y, width: maxWidth, height: barHeight, color, maxValue, value, showValue, valueFormat, isRTL, animationDelay }) => {
  const animProgress = useSharedValue(0);
  const opacityValue = useSharedValue(0);
  const barWidth = useMemo(() => { const safeMax = Math.max(maxValue, value, 1); return (value / safeMax) * maxWidth; }, [value, maxValue, maxWidth]);

  useEffect(() => {
    animProgress.value = withDelay(animationDelay, withTiming(1, { duration: 800, easing: Easing.out(Easing.cubic) }));
    opacityValue.value = withDelay(animationDelay + 600, withTiming(1, { duration: 300 }));
  }, [animationDelay]);

  const animatedBarStyle = useAnimatedStyle(() => ({ transform: [{ scaleX: isRTL ? -animProgress.value : animProgress.value }, { translateX: isRTL ? -barWidth * (1 - animProgress.value) : 0 }] }));
  const animatedTextStyle = useAnimatedStyle(() => ({ opacity: opacityValue.value, transform: [{ translateX: opacityValue.value * 8 }] }));

  const { colors: theme } = useTheme();
  const displayValue = valueFormat ? valueFormat(value) : `${value}`;

  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', flex: 1, overflow: 'visible' }, { height: barHeight, marginBottom: y > 0 ? 12 : 0 }]}>
      <Animated.View style={[{ justifyContent: 'center', alignItems: 'flex-start', overflow: 'hidden' }, { width: maxWidth, height: barHeight }, isRTL && { alignItems: 'flex-end' }, animatedBarStyle]}>
        <Svg width={barWidth} height={barHeight}>
          <Defs><LinearGradient id={`barGrad_${index}`} x1="0" y1="0" x2="1" y2="0"><Stop offset="0%" stopColor={color} stopOpacity="0.85" /><Stop offset="100%" stopColor={color} stopOpacity="1" /></LinearGradient></Defs>
          <Rect width={barWidth} height={barHeight} rx={barHeight / 2} ry={barHeight / 2} fill={`url(#barGrad_${index})`} />
        </Svg>
      </Animated.View>
      {showValue && <Animated.Text style={[{ position: 'absolute', fontSize: 12, fontWeight: '600' }, { left: maxWidth + 8, color: theme.foreground }, animatedTextStyle]} numberOfLines={1}>{displayValue}</Animated.Text>}
    </View>
  );
});
AnimatedBar.displayName = 'AnimatedBar';

export const HorizontalBarChart: React.FC<HorizontalBarChartProps> = ({
  data, width, height, barHeight = 24, spacing = 12, showValues = true, showLabels = true, animated = true, valueFormat, style,
}) => {
  const { colors: theme } = useTheme();
  const PALETTE = [theme.primary, theme.chart2, theme.chart3, theme.warning, theme.chart5, '#06B6D4', theme.error];

  const calculatedMaxValue = useMemo(() => {
    const explicitMax = data.find(d => d.maxValue !== undefined)?.maxValue;
    if (explicitMax !== undefined) return explicitMax;
    return Math.ceil(Math.max(...data.map(d => d.value), 1) * 1.15);
  }, [data]);

  const labelWidth = useMemo(() => {
    if (!showLabels) return 0;
    const longestLabel = data.reduce((longest, d) => d.label.length > longest.length ? d.label : longest, '');
    return Math.min(longestLabel.length * 9 + 16, width * 0.35);
  }, [data, showLabels, width]);

  const barAreaWidth = width - labelWidth - (showValues ? 50 : 16);
  const isRTL = false;

  return (
    <View style={[{ flexDirection: 'column', justifyContent: 'flex-start' }, { width, height }, style]}>
      {data.map((item, index) => {
        const itemColor = item.color || PALETTE[index % PALETTE.length];
        return (
          <View key={`bar-${index}-${item.label}`} style={[{ flexDirection: 'row', alignItems: 'center', position: 'relative' }, { paddingLeft: labelWidth, marginTop: index > 0 ? spacing : 0 }]}>
            {showLabels && (<View style={[{ position: 'absolute', left: 0, justifyContent: 'center', paddingRight: 8 }, { width: labelWidth }]}><Text style={[{ fontSize: 13, fontWeight: '500' }, { color: theme.foreground }]} numberOfLines={1} ellipsizeMode="tail">{item.label}</Text></View>)}
            <AnimatedBar index={index} x={labelWidth} y={index * (barHeight + spacing)} width={barAreaWidth} height={barHeight} color={itemColor} maxValue={calculatedMaxValue} value={item.value} showValue={showValues} valueFormat={valueFormat} isRTL={isRTL} animationDelay={animated ? index * 50 : 0} chartWidth={width} />
          </View>
        );
      })}
    </View>
  );
};

export default HorizontalBarChart;
