import React, { useEffect, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import Svg, {
  Path,
  Defs,
  LinearGradient,
  Stop,
  Text as SvgText,
  G,
} from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
  interpolate,
  useReducedMotion,
  ReduceMotion,
  SharedValue,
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

export interface DonutSegment {
  /** Segment label */
  label: string;
  /** Segment value */
  value: number;
  /** Segment color */
  color?: string;
}

export interface DonutChartProps {
  /** Array of data segments */
  data: DonutSegment[];
  /** Total size of the donut in pixels */
  size?: number;
  /** Inner radius ratio (0-1) or absolute value */
  innerRadiusRatio?: number;
  /** Whether to show center label */
  showCenterLabel?: boolean;
  /** Custom center text (defaults to total) */
  centerText?: string;
  /** Center sub-text (shown below main text) */
  centerSubText?: string;
  /** Container style override */
  style?: ViewStyle;
  /** Whether to animate on mount */
  animated?: boolean;
  /** Gap between segments in degrees */
  segmentGap?: number;
}

// Default color palette for segments
const DEFAULT_COLORS = [
  colors.primary,
  colors.success,
  colors.info,
  colors.warning,
  colors.purple,
  '#EC4899', // Pink
  '#14B8A6', // Teal
  '#F97316', // Orange
];

/**
 * DonutChart - A multi-segment donut chart with animated entrance and center label.
 * 
 * Features:
 * - Multiple data segments with automatic color assignment
 * - Staggered animation for each segment
 * - Customizable inner radius
 * - Center label showing total or custom text
 * - Reduced motion support
 * 
 * @example
 * ```tsx
 * <DonutChart
 *   data={[
 *     { label: 'Completed', value: 45 },
 *     { label: 'Pending', value: 30 },
 *     { label: 'Overdue', value: 15 },
 *   ]}
 *   size={200}
 *   showCenterLabel={true}
 * />
 * ```
 */
const DonutChart: React.FC<DonutChartProps> = ({
  data = [],
  size = 200,
  innerRadiusRatio = 0.6,
  showCenterLabel = true,
  centerText,
  centerSubText,
  style,
  animated = true,
  segmentGap = 2,
}) => {
  const reducedMotion = useReducedMotion();
  
  // Animation values for each segment
  const segmentAnimations = useSharedValue(
    data.map(() => 0)
  );

  // Container animations
  const scaleValue = useSharedValue(0.9);
  const opacityValue = useSharedValue(0);

  // Calculate dimensions
  const centerX = size / 2;
  const centerY = size / 2;
  const outerRadius = (size - 20) / 2; // Leave some padding
  const innerRadius = outerRadius * innerRadiusRatio;

  // Process data and assign colors
  const processedData = useMemo(() => {
    const total = data.reduce((sum, item) => sum + item.value, 0);
    return data.map((item, index) => ({
      ...item,
      color: item.color || DEFAULT_COLORS[index % DEFAULT_COLORS.length],
    }));
  }, [data]);

  // Calculate total
  const total = useMemo(() => 
    processedData.reduce((sum, item) => sum + item.value, 0),
    [processedData]
  );

  // Generate SVG path for a donut segment
  const createSegmentPath = (
    startAngle: number,
    endAngle: number,
    outerR: number,
    innerR: number
  ): string => {
    // Convert angles to radians
    const startRad = ((startAngle - 90) * Math.PI) / 180;
    const endRad = ((endAngle - 90) * Math.PI) / 180;

    // Calculate coordinates
    const x1 = centerX + outerR * Math.cos(startRad);
    const y1 = centerY + outerR * Math.sin(startRad);
    const x2 = centerX + outerR * Math.cos(endRad);
    const y2 = centerY + outerR * Math.sin(endRad);
    const x3 = centerX + innerR * Math.cos(endRad);
    const y3 = centerY + innerR * Math.sin(endRad);
    const x4 = centerX + innerR * Math.cos(startRad);
    const y4 = centerY + innerR * Math.sin(startRad);

    const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;

    return [
      `M ${x1} ${y1}`,
      `A ${outerR} ${outerR} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
      `L ${x3} ${y3}`,
      `A ${innerR} ${innerR} 0 ${largeArcFlag} 0 ${x4} ${y4}`,
      'Z',
    ].join(' ');
  };

  // Calculate segment angles
  const segments = useMemo(() => {
    if (total === 0) return [];
    
    let currentAngle = 0;
    
    return processedData.map((item, index) => {
      const percentage = (item.value / total) * 100;
      const angleSpan = (percentage / 360) * 360; // Full calculation
      
      // Apply gap between segments (except for last one)
      const adjustedAngleSpan = index < processedData.length - 1
        ? angleSpan - segmentGap
        : angleSpan;
      
      const startAngle = currentAngle;
      const endAngle = startAngle + adjustedAngleSpan;
      
      currentAngle = endAngle + (index < processedData.length - 1 ? segmentGap : 0);
      
      return {
        ...item,
        percentage,
        startAngle,
        endAngle,
        path: createSegmentPath(startAngle, endAngle, outerRadius, innerRadius),
      };
    });
  }, [processedData, total, outerRadius, innerRadius, segmentGap]);

  // Entrance animation
  useEffect(() => {
    const shouldAnimate = animated && reducedMotion === ReduceMotion.Never;
    
    if (shouldAnimate && segments.length > 0) {
      // Container animations
      scaleValue.value = withTiming(1, {
        duration: 500,
        easing: Easing.bezier(0.23, 1, 0.32, 1),
      });
      
      opacityValue.value = withTiming(1, {
        duration: 500,
        easing: Easing.bezier(0.23, 1, 0.32, 1),
      });

      // Staggered segment animations
      segments.forEach((_, index) => {
        segmentAnimations.value = [...segmentAnimations.value];
        segmentAnimations.value[index] = withDelay(
          index * 100,
          withTiming(1, {
            duration: 600,
            easing: Easing.bezier(0.23, 1, 0.32, 1),
          })
        );
      });
    } else {
      // Set final values immediately
      scaleValue.value = 1;
      opacityValue.value = 1;
      segmentAnimations.value = segments.map(() => 1);
    }
  }, [segments.length, animated, reducedMotion]);

  // Container animated style
  const containerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleValue.value }],
    opacity: opacityValue.value,
  }));

  // Create gradient ID helper
  const getGradientId = (index: number) => `donut-gradient-${index}-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <View style={[styles.container, style]}>
      <Animated.View style={[styles.animatedContainer, containerAnimatedStyle]}>
        <Svg width={size} height={size}>
          <Defs>
            {segments.map((segment, index) => (
              <LinearGradient
                key={`grad-${index}`}
                id={getGradientId(index)}
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <Stop offset="0%" stopColor={segment.color} stopOpacity="1" />
                <Stop
                  offset="100%"
                  stopColor={lightenColor(segment.color, 20)}
                  stopOpacity="1"
                />
              </LinearGradient>
            ))}
          </Defs>

          {/* Render segments */}
          {segments.map((segment, index) => (
            <DonutSegmentPath
              key={`segment-${index}-${segment.label}`}
              d={segment.path}
              fill={`url(#${getGradientId(index)})`}
              index={index}
              animatedProgress={segmentAnimations}
              reducedMotion={reducedMotion}
            />
          ))}

          {/* Center label */}
          {showCenterLabel && (
            <G>
              <SvgText
                x={centerX}
                y={centerY - centerSubText ? 6 : 0}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={size * 0.12}
                fontWeight="700"
                fill={colors.text}
                fontFamily="System"
              >
                {centerText || total.toString()}
              </SvgText>
              {centerSubText && (
                <SvgText
                  x={centerX}
                  y={centerY + size * 0.08}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={size * 0.05}
                  fontWeight="400"
                  fill={colors.mutedText}
                  fontFamily="System"
                >
                  {centerSubText}
                </SvgText>
              )}
            </G>
          )}
        </Svg>
      </Animated.View>
    </View>
  );
};

// Animated Path component for each segment
interface DonutSegmentPathProps {
  d: string;
  fill: string;
  index: number;
  animatedProgress: SharedValue<number[]>;
  reducedMotion: ReduceMotion;
}

const DonutSegmentPath: React.FC<DonutSegmentPathProps> = ({
  d,
  fill,
  index,
  animatedProgress,
  reducedMotion,
}) => {
  const animatedProps = useAnimatedProps(() => {
    const progress = animatedProgress.value[index] || 0;
    return {
      opacity: progress,
    };
  });

  const AnimatedPath = Animated.createAnimatedComponent(Path);

  return (
    <AnimatedPath
      animatedProps={animatedProps}
      d={d}
      fill={fill}
    />
  );
};

// Helper function to lighten a color
function lightenColor(color: string, percent: number): string {
  const num = parseInt(color.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.min(255, ((num >> 16) & 0xff) + amt);
  const G = Math.min(255, ((num >> 8) & 0xff) + amt);
  const B = Math.min(255, (num & 0xff) + amt);
  return `#${(0x1000000 + (R << 16) + (G << 8) + B).toString(16).slice(1)}`;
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
export { DonutChart };

// Default export
export default DonutChart;
