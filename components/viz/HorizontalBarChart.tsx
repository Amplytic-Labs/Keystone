/**
 * HorizontalBarChart Component
 * 
 * A horizontal bar chart for comparisons (department engagement, performance metrics, etc).
 * Features animated bar growth from left to right with staggered timing.
 * 
 * @example
 * ```tsx
 * <HorizontalBarChart
 *   data={[
 *     { label: 'Engineering', value: 85 },
 *     { label: 'Design', value: 72 },
 *     { label: 'Marketing', value: 68 },
 *   ]}
 *   width={300}
 *   height={200}
 *   showValues
 *   showLabels
 * />
 * ```
 */

import React, { useEffect, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
  Text,
} from 'react-native';
import Svg, { Rect, Defs, LinearGradient, Stop } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
  runOnJS,
} from 'react-native-reanimated';

// ============================================================================
// Theme Colors (Keystone HRMS)
// ============================================================================
const colors = {
  primary: '#FF5A1F',
  secondary: '#3B82F6',
  success: '#22C55E',
  warning: '#F59E0B',
  danger: '#EF4444',
  purple: '#8B5CF6',
  cyan: '#06B6D4',
  background: '#F4F2EC',
  card: '#EBE8E0',
  text: '#0E0F0C',
  mutedText: '#8A8A82',
  border: '#E3E0D7',
};

const PALETTE = [
  colors.primary,
  colors.secondary,
  colors.success,
  colors.warning,
  colors.purple,
  colors.cyan,
  colors.danger,
];

// ============================================================================
// Types
// ============================================================================
export interface HorizontalBarChartData {
  label: string;
  value: number;
  color?: string;
  maxValue?: number;
}

export interface HorizontalBarChartProps {
  /** Array of data points to display */
  data: HorizontalBarChartData[];
  /** Total width of the chart */
  width: number;
  /** Total height of the chart */
  height: number;
  /** Height of each bar in pixels */
  barHeight?: number;
  /** Vertical spacing between bars */
  spacing?: number;
  /** Show value labels at end of bars */
  showValues?: boolean;
  /** Show category labels on the left */
  showLabels?: boolean;
  /** Enable entrance animations */
  animated?: boolean;
  /** Custom formatter for values */
  valueFormat?: (value: number) => string;
  /** Additional container styles */
  style?: ViewStyle;
}

// ============================================================================
// Sub-components
// ============================================================================

/** Animated bar segment with gradient support */
interface AnimatedBarProps {
  index: number;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  maxValue: number;
  value: number;
  showValue: boolean;
  valueFormat?: (value: number) => string;
  isRTL: boolean;
  animationDelay: number;
  chartWidth: number;
}

const AnimatedBar: React.FC<AnimatedBarProps> = React.memo(({
  index,
  x,
  y,
  width: maxWidth,
  height: barHeight,
  color,
  maxValue,
  value,
  showValue,
  valueFormat,
  isRTL,
  animationDelay,
  chartWidth,
}) => {
  const animProgress = useSharedValue(0);
  const opacityValue = useSharedValue(0);

  // Calculate actual bar width based on value ratio
  const barWidth = useMemo(() => {
    const safeMax = Math.max(maxValue, value, 1);
    return (value / safeMax) * maxWidth;
  }, [value, maxValue, maxWidth]);

  useEffect(() => {
    animProgress.value = withDelay(
      animationDelay,
      withTiming(1, {
        duration: 800,
        easing: Easing.out(Easing.cubic),
      })
    );
    opacityValue.value = withDelay(
      animationDelay + 600,
      withTiming(1, { duration: 300 })
    );
  }, [animationDelay]);

  const animatedBarStyle = useAnimatedStyle(() => ({
    transform: [
      { scaleX: isRTL ? -animProgress.value : animProgress.value },
      { translateX: isRTL ? -barWidth * (1 - animProgress.value) : 0 },
    ],
  }));

  const animatedTextStyle = useAnimatedStyle(() => ({
    opacity: opacityValue.value,
    transform: [{ translateX: opacityValue.value * 8 }],
  }));

  const displayValue = valueFormat ? valueFormat(value) : `${value}`;

  return (
    <View style={[styles.barContainer, { height: barHeight, marginBottom: y > 0 ? 12 : 0 }]}>
      <Animated.View
        style={[
          styles.barWrapper,
          { width: maxWidth, height: barHeight },
          isRTL && styles.barWrapperRTL,
          animatedBarStyle,
        ]}
      >
        <Svg width={barWidth} height={barHeight}>
          <Defs>
            <LinearGradient id={`barGrad_${index}`} x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0%" stopColor={color} stopOpacity="0.85" />
              <Stop offset="100%" stopColor={color} stopOpacity="1" />
            </LinearGradient>
          </Defs>
          <Rect
            width={barWidth}
            height={barHeight}
            rx={barHeight / 2}
            ry={barHeight / 2}
            fill={`url(#barGrad_${index})`}
          />
        </Svg>
      </Animated.View>
      
      {showValue && (
        <Animated.Text
          style={[
            styles.valueLabel,
            { left: maxWidth + 8, color: colors.text },
            animatedTextStyle,
          ]}
          numberOfLines={1}
        >
          {displayValue}
        </Animated.Text>
      )}
    </View>
  );
});

AnimatedBar.displayName = 'AnimatedBar';

// ============================================================================
// Main Component
// ============================================================================

/**
 * HorizontalBarChart - Animated horizontal bar chart for Keystone HRMS
 * 
 * @param props - Component properties
 * @returns React component
 */
export const HorizontalBarChart: React.FC<HorizontalBarChartProps> = ({
  data,
  width,
  height,
  barHeight = 24,
  spacing = 12,
  showValues = true,
  showLabels = true,
  animated = true,
  valueFormat,
  style,
}) => {
  // Calculate max value across all data points if not provided
  const calculatedMaxValue = useMemo(() => {
    const explicitMax = data.find(d => d.maxValue !== undefined)?.maxValue;
    if (explicitMax !== undefined) return explicitMax;
    const maxVal = Math.max(...data.map(d => d.value), 1);
    return Math.ceil(maxVal * 1.15); // Add 15% padding
  }, [data]);

  // Label width calculation
  const labelWidth = useMemo(() => {
    if (!showLabels) return 0;
    const longestLabel = data.reduce((longest, d) => 
      d.label.length > longest.length ? d.label : longest, '');
    return Math.min(longestLabel.length * 9 + 16, width * 0.35);
  }, [data, showLabels, width]);

  // Available width for bars
  const barAreaWidth = width - labelWidth - (showValues ? 50 : 16);

  // Detect RTL (conceptual - would use i18n in real app)
  const isRTL = false;

  return (
    <View style={[styles.container, { width, height }, style]}>
      {data.map((item, index) => {
        const itemColor = item.color || PALETTE[index % PALETTE.length];
        
        return (
          <View 
            key={`bar-${index}-${item.label}`} 
            style={[
              styles.rowContainer,
              { 
                paddingLeft: labelWidth,
                marginTop: index > 0 ? spacing : 0,
              }
            ]}
          >
            {showLabels && (
              <View style={[styles.labelContainer, { width: labelWidth }]}>
                <Text 
                  style={styles.labelText} 
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {item.label}
                </Text>
              </View>
            )}
            
            <AnimatedBar
              index={index}
              x={labelWidth}
              y={index * (barHeight + spacing)}
              width={barAreaWidth}
              height={barHeight}
              color={itemColor}
              maxValue={calculatedMaxValue}
              value={item.value}
              showValue={showValues}
              valueFormat={valueFormat}
              isRTL={isRTL}
              animationDelay={animated ? index * 50 : 0}
              chartWidth={width}
            />
          </View>
        );
      })}
    </View>
  );
};

// ============================================================================
// Styles
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
    justifyContent: 'flex-start',
  },
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  labelContainer: {
    position: 'absolute',
    left: 0,
    justifyContent: 'center',
    paddingRight: 8,
  },
  labelText: {
    fontSize: 13,
    color: colors.text,
    fontWeight: '500',
  },
  barContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    overflow: 'visible',
  },
  barWrapper: {
    justifyContent: 'center',
    alignItems: 'flex-start',
    overflow: 'hidden',
  },
  barWrapperRTL: {
    alignItems: 'flex-end',
  },
  valueLabel: {
    position: 'absolute',
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
  },
});

// ============================================================================
// Exports
// ============================================================================

export default HorizontalBarChart;

/**
 * @example Usage Example:
 * 
 * import HorizontalBarChart from './components/viz/HorizontalBarChart';
 * 
 * // Basic usage
 * <HorizontalBarChart
 *   data={[
 *     { label: 'Engineering', value: 85, color: '#3B82F6' },
 *     { label: 'Design', value: 72 },
 *     { label: 'Marketing', value: 68 },
 *     { label: 'Sales', value: 91 },
 *   ]}
 *   width={350}
 *   height={180}
 *   showValues
 *   showLabels
 *   animated
 * />
 * 
 * // With custom formatter
 * <HorizontalBarChart
 *   data={[
 *     { label: 'Q1', value: 45000 },
 *     { label: 'Q2', value: 62000 },
 *   ]}
 *   width={300}
 *   height={120}
 *   valueFormat={(v) => `$${(v / 1000).toFixed(0)}k`}
 * />
 */
