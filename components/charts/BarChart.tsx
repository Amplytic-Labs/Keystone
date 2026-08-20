import React, { useEffect, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
  Dimensions,
} from 'react-native';
import Svg, {
  Rect,
  Defs,
  LinearGradient,
  Stop,
  Text as SvgText,
  G,
  Line,
} from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedProps,
  withTiming,
  withSpring,
  withDelay,
  Easing,
  interpolate,
  useReducedMotion,
  ReduceMotion,
} from 'react-native-reanimated';

// Theme colors
const colors = {
  primary: '#FF5A1F',
  success: '#22C55E',
  warning: '#F59E0B',
  info: '#3B82F6',
  purple: '#8B5CF6',
  background: '#F4F2EC',
  card: '#EBE8E0',
  text: '#0E0F0C',
  mutedText: '#8A8A82',
  border: '#E3E0D7',
};

export interface BarDataItem {
  /** Bar label */
  label: string;
  /** Bar value */
  value: number;
  /** Custom bar color (optional) */
  color?: string;
}

export interface BarChartProps {
  /** Array of bar data items */
  data: BarDataItem[];
  /** Chart width in pixels */
  width?: number;
  /** Chart height in pixels */
  height?: number;
  /** Individual bar width in pixels */
  barWidth?: number;
  /** Spacing between bars in pixels */
  spacing?: number;
  /** Whether to show value labels on top of bars */
  showValues?: boolean;
  /** Whether to animate bars on mount */
  animated?: boolean;
  /** Default bar color (used if item.color is not set) */
  defaultColor?: string;
  /** Container style override */
  style?: ViewStyle;
  /** Border radius for bars */
  borderRadius?: number;
  /** Padding around the chart area */
  padding?: { top?: number; right?: number; bottom?: number; left?: number };
  /** Show baseline grid line */
  showBaseline?: boolean;
  /** Maximum Y value (auto-calculated if not provided) */
  maxValue?: number;
}

/**
 * BarChart - A vertical bar chart with spring animations and value labels.
 * 
 * Features:
 * - Spring-based entrance animations
 * - Staggered bar appearance
 * - Customizable colors per bar or globally
 * - Value labels above each bar
 * - Gradient fill support
 * - Reduced motion support
 * 
 * @example
 * ```tsx
 * <BarChart
 *   data={[
 *     { label: 'Jan', value: 45 },
 *     { label: 'Feb', value: 72, color: '#22C55E' },
 *     { label: 'Mar', value: 58 },
 *   ]}
 *   width={300}
 *   height={200}
 *   showValues={true}
 *   animated={true}
 * />
 * ```
 */
const BarChart: React.FC<BarChartProps> = ({
  data = [],
  width = Dimensions.get('window').width - 48,
  height = 200,
  barWidth = 32,
  spacing = 12,
  showValues = true,
  animated = true,
  defaultColor = colors.primary,
  style,
  borderRadius = 6,
  padding = { top: 30, right: 16, bottom: 50, left: 16 },
  showBaseline = true,
  maxValue: propMaxValue,
}) => {
  const reducedMotion = useReducedMotion();
  
  // Animation values for each bar
  const barHeights = useSharedValue(data.map(() => 0));
  
  // Container animations
  const opacityValue = useSharedValue(0);

  // Calculate chart dimensions
  const chartWidth = width - (padding.left || 0) - (padding.right || 0);
  const chartHeight = height - (padding.top || 0) - (padding.bottom || 0);

  // Calculate max value for scaling
  const maxValue = useMemo(() => {
    if (propMaxValue !== undefined) return propMaxValue;
    if (data.length === 0) return 100;
    
    const maxVal = Math.max(...data.map(d => d.value));
    return Math.ceil(maxVal * 1.2 / 10) * 10; // Add 20% headroom
  }, [data, propMaxValue]);

  // Calculate total width needed and center bars
  const totalBarsWidth = data.length * barWidth + (data.length - 1) * spacing;
  const startX = padding.left + (chartWidth - totalBarsWidth) / 2;

  // Process data with positions
  const processedData = useMemo(() => {
    return data.map((item, index) => ({
      ...item,
      x: startX + index * (barWidth + spacing),
      color: item.color || defaultColor,
      scaledHeight: (item.value / maxValue) * chartHeight,
    }));
  }, [data, startX, barWidth, spacing, defaultColor, maxValue, chartHeight]);

  // Entrance animation
  useEffect(() => {
    const shouldAnimate = animated && reducedMotion === ReduceMotion.Never && data.length > 0;
    
    if (shouldAnimate) {
      // Container fade-in
      opacityValue.value = withTiming(1, {
        duration: 400,
        easing: Easing.bezier(0.23, 1, 0.32, 1),
      });

      // Staggered spring animations for each bar
      processedData.forEach((_, index) => {
        const targetHeight = processedData[index].scaledHeight;
        
        barHeights.value[index] = withDelay(
          index * 80,
          withSpring(targetHeight, {
            duration: 400,
            dampingRatio: 1,
          })
        );
      });
    } else {
      // Set final values immediately
      opacityValue.value = 1;
      barHeights.value = processedData.map(item => item.scaledHeight);
    }
  }, [processedData.length, animated, reducedMotion]);

  // Container animated style
  const containerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: opacityValue.value,
  }));

  // Baseline Y position
  const baselineY = (padding.top || 0) + chartHeight;

  // Generate gradient IDs
  const getGradientId = (index: number) => 
    `bar-gradient-${index}-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <View style={[styles.container, style]}>
      <Animated.View style={[styles.animatedContainer, containerAnimatedStyle]}>
        <Svg width={width} height={height}>
          <Defs>
            {processedData.map((bar, index) => (
              <LinearGradient
                key={`grad-${index}`}
                id={getGradientId(index)}
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <Stop offset="0%" stopColor={bar.color} stopOpacity="1" />
                <Stop
                  offset="100%"
                  stopColor={adjustColorBrightness(bar.color, -20)}
                  stopOpacity="1"
                />
              </LinearGradient>
            ))}
          </Defs>

          {/* Baseline */}
          {showBaseline && (
            <Line
              x1={padding.left}
              y1={baselineY}
              x2={width - (padding.right || 0)}
              y2={baselineY}
              stroke={colors.border}
              strokeWidth={1}
            />
          )}

          {/* Render bars */}
          {processedData.map((bar, index) => (
            <AnimatedBar
              key={`bar-${index}-${bar.label}`}
              x={bar.x}
              y={baselineY} // Will be adjusted by animation
              width={barWidth}
              height={bar.scaledHeight}
              fill={`url(#${getGradientId(index)})`}
              borderRadius={borderRadius}
              baselineY={baselineY}
              animatedHeight={barHeights}
              index={index}
              reducedMotion={reducedMotion}
            />
          ))}

          {/* Value labels */}
          {showValues && (
            <G>
              {processedData.map((bar, index) => (
                <AnimatedValueLabel
                  key={`label-${index}-${bar.label}`}
                  x={bar.x + barWidth / 2}
                  y={baselineY - bar.scaledHeight - 8}
                  value={bar.value}
                  animatedHeight={barHeights}
                  index={index}
                  baselineY={baselineY}
                />
              ))}
            </G>
          )}

          {/* X-axis labels */}
          <G>
            {processedData.map((bar, index) => (
              <SvgText
                key={`x-label-${index}`}
                x={bar.x + barWidth / 2}
                y={height - (padding.bottom || 0) + 16}
                textAnchor="middle"
                dominantBaseline="hanging"
                fontSize={11}
                fill={colors.mutedText}
                fontFamily="System"
              >
                {bar.label}
              </SvgText>
            ))}
          </G>
        </Svg>
      </Animated.View>
    </View>
  );
};

// Animated bar component
interface AnimatedBarProps {
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
  borderRadius: number;
  baselineY: number;
  animatedHeight: Animated.SharedValue<number[]>;
  index: number;
  reducedMotion: ReduceMotion;
}

const AnimatedBar: React.FC<AnimatedBarProps> = ({
  x,
  width,
  fill,
  borderRadius,
  baselineY,
  animatedHeight,
  index,
}) => {
  const animatedProps = useAnimatedProps(() => {
    const currentHeight = animatedHeight.value[index] || 0;
    return {
      y: baselineY - currentHeight,
      height: Math.max(0, currentHeight),
    };
  });

  const AnimatedRect = Animated.createAnimatedComponent(Rect);

  // Create rounded rect path
  const getRoundedRectPath = (
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ): string => {
    if (h <= r * 2) {
      return `M ${x} ${y} h ${w} v ${h} h ${-w} Z`;
    }
    return `
      M ${x} ${y + r}
      Q ${x} ${y}, ${x + r} ${y}
      h ${w - r * 2}
      Q ${x + w} ${y}, ${x + w} ${y + r}
      v ${h - r}
      Q ${x + w} ${y + h}, ${x + w - r} ${y + h}
      h ${-w + r * 2}
      Q ${x} ${y + h}, ${x} ${y + h - r}
      Z
    `;
  };

  return (
    <AnimatedRect
      animatedProps={animatedProps}
      x={x}
      width={width}
      rx={borderRadius}
      ry={borderRadius}
      fill={fill}
    />
  );
};

// Animated value label component
interface AnimatedValueLabelProps {
  x: number;
  y: number;
  value: number;
  animatedHeight: Animated.SharedValue<number[]>;
  index: number;
  baselineY: number;
}

const AnimatedValueLabel: React.FC<AnimatedValueLabelProps> = ({
  x,
  value,
  animatedHeight,
  index,
  baselineY,
}) => {
  const animatedProps = useAnimatedProps(() => {
    const currentHeight = animatedHeight.value[index] || 0;
    return {
      y: baselineY - currentHeight - 8,
      opacity: currentHeight > 5 ? 1 : 0,
    };
  });

  const AnimatedText = Animated.createAnimatedComponent(SvgText);

  return (
    <AnimatedText
      animatedProps={animatedProps}
      x={x}
      textAnchor="middle"
      dominantBaseline="auto"
      fontSize={11}
      fontWeight="600"
      fill={colors.text}
      fontFamily="System"
    >
      {value.toString()}
    </AnimatedText>
  );
};

// Helper function to adjust color brightness
function adjustColorBrightness(color: string, amount: number): string {
  const hex = color.replace('#', '');
  const num = parseInt(hex, 16);
  const r = Math.min(255, Math.max(0, ((num >> 16) & 0xff) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amount));
  const b = Math.min(255, Math.max(0, (num & 0xff) + amount));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  animatedContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

// Named export
export { BarChart };

// Default export
export default BarChart;
