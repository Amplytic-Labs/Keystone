/**
 * DiversitySegment Component
 * 
 * A horizontal stacked bar visualization for demographic/diversity data display.
 * Segments proportionally fill the width based on their values.
 * 
 * @example
 * ```tsx
 * <DiversitySegment
 *   segments={[
 *     { label: 'Female', value: 42, color: '#FF5A1F' },
 *     { label: 'Male', value: 48, color: '#3B82F6' },
 *     { label: 'Non-binary', value: 5, color: '#8B5CF6' },
 *     { label: 'Prefer not to say', value: 5, color: '#8A8A82' },
 *   ]}
 *   width={350}
 *   showLabels
 *   showLegend
 * />
 * ```
 */

import React, { useEffect, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
  Text,
  Dimensions,
} from 'react-native';
import Svg, {
  Rect,
  Defs,
  LinearGradient,
  Stop,
  ClipPath,
} from 'react-native-svg';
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

// ============================================================================
// Types
// ============================================================================

export interface DiversitySegmentData {
  label: string;
  value: number;
  color: string;
}

export interface DiversitySegmentProps {
  /** Array of segment data */
  segments: DiversitySegmentData[];
  /** Total width of the component */
  width: number;
  /** Height of the bar */
  height?: number;
  /** Show labels inside segments */
  showLabels?: boolean;
  /** Show legend below the bar */
  showLegend?: boolean;
  /** Rounded outer corners */
  rounded?: boolean;
  /** Additional container styles */
  style?: ViewStyle;
}

// ============================================================================
// Types for internal use
// ============================================================================

interface ProcessedSegment extends DiversitySegmentData {
  percentage: number;
  width: number;
  startX: number;
}

// ============================================================================
// Sub-components
// ============================================================================

/** Individual animated segment */
interface SegmentBlockProps {
  segment: ProcessedSegment;
  index: number;
  totalSegments: number;
  totalWidth: number;
  height: number;
  showLabel: boolean;
  rounded: boolean;
  isLeftmost: boolean;
  isRightmost: boolean;
  animationDelay: number;
}

const SegmentBlock: React.FC<SegmentBlockProps> = React.memo(({
  segment,
  index,
  totalSegments,
  totalWidth,
  height,
  showLabel,
  rounded,
  isLeftmost,
  isRightmost,
  animationDelay,
}) => {
  const expandProgress = useSharedValue(0);
  const opacityValue = useSharedValue(0);

  useEffect(() => {
    // Expand from center outward effect
    expandProgress.value = withDelay(
      animationDelay,
      withTiming(1, {
        duration: 600,
        easing: Easing.out(Easing.cubic),
      })
    );
    opacityValue.value = withDelay(
      animationDelay + 300,
      withTiming(1, { duration: 200 })
    );
  }, [animationDelay]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: expandProgress.value }],
    opacity: expandProgress.value > 0 ? 1 : 0,
  }));

  // Determine corner radius based on position
  const getRadius = (): { rx: number; ry: number } => {
    if (!rounded) return { rx: 0, ry: 0 };
    
    let rx = height / 2;
    let ry = height / 2;

    if (isLeftmost && isRightmost) {
      // Only one segment - fully rounded
      return { rx, ry };
    }
    if (isLeftmost) {
      // Left edge rounded
      return { rx, ry };
    }
    if (isRightmost) {
      // Right edge rounded
      return { rx, ry };
    }

    // Inner segment - no radius
    return { rx: 0, ry: 0 };
  };

  const { rx, ry } = getRadius();
  
  // Minimum width to show label (roughly 40px)
  const canShowLabel = showLabel && segment.width > 45 && segment.percentage > 8;

  return (
    <Animated.View
      style={[
        styles.segmentContainer,
        {
          width: segment.width,
          height,
          overflow: 'hidden',
        },
        animatedStyle,
      ]}
    >
      <Svg width={segment.width} height={height}>
        <Defs>
          <LinearGradient id={`segGrad_${index}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={segment.color} stopOpacity="1" />
            <Stop offset="100%" stopColor={segment.color} stopOpacity="0.85" />
          </LinearGradient>
        </Defs>
        <Rect
          x={0}
          y={0}
          width={segment.width}
          height={height}
          rx={rx}
          ry={ry}
          fill={`url(#segGrad_${index})`}
        />
        
        {/* Subtle inner separator line (not for leftmost) */}
        {!isLeftmost && (
          <Rect
            x={0}
            y={height * 0.15}
            width={1}
            height={height * 0.7}
            fill="rgba(255,255,255,0.25)"
          />
        )}
      </Svg>

      {/* Label overlay */}
      {canShowLabel && (
        <View style={styles.segmentLabelContainer}>
          <Text
            style={[styles.segmentLabel, { color: '#FFFFFF' }]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {segment.percentage.toFixed(0)}%
          </Text>
        </View>
      )}
    </Animated.View>
  );
});

SegmentBlock.displayName = 'SegmentBlock';

/** Legend item component */
interface LegendItemProps {
  label: string;
  color: string;
  percentage: number;
  index: number;
  delay: number;
}

const LegendItem: React.FC<LegendItemProps> = ({ label, color, percentage, index, delay }) => {
  const fadeAnim = useSharedValue(0);
  const slideAnim = useSharedValue(10);

  useEffect(() => {
    fadeAnim.value = withDelay(delay, withTiming(1, { duration: 400 }));
    slideAnim.value = withDelay(delay, withTiming(0, { duration: 400 }));
  }, [delay]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: fadeAnim.value,
    transform: [{ translateY: slideAnim.value }],
  }));

  return (
    <Animated.View style={[styles.legendItem, animatedStyle]}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendLabel}>{label}</Text>
      <Text style={styles.legendPercentage}>{percentage.toFixed(1)}%</Text>
    </Animated.View>
  );
};

LegendItem.displayName = 'LegendItem';

// ============================================================================
// Main Component
// ============================================================================

/**
 * DiversitySegment - Horizontal stacked bar for diversity/demographic data
 * 
 * @param props - Component properties
 * @returns React component
 */
export const DiversitySegment: React.FC<DiversitySegmentProps> = ({
  segments,
  width,
  height = 36,
  showLabels = true,
  showLegend = true,
  rounded = true,
  style,
}) => {
  // Process segments to calculate widths and positions
  const processedSegments = useMemo<ProcessedSegment[]>(() => {
    const total = segments.reduce((sum, s) => sum + Math.max(s.value, 0), 0);
    if (total === 0) return [];

    let currentX = 0;
    return segments.map((seg, idx) => {
      const percentage = (seg.value / total) * 100;
      const segWidth = (seg.value / total) * width;
      
      const processed: ProcessedSegment = {
        ...seg,
        percentage,
        width: Math.max(segWidth, 4), // Minimum 4px width
        startX: currentX,
      };
      
      currentX += segWidth;
      return processed;
    });
  }, [segments, width]);

  // Calculate animation delays (center outward expansion pattern)
  const getAnimationDelay = (index: number): number => {
    const centerIndex = (processedSegments.length - 1) / 2;
    const distanceFromCenter = Math.abs(index - centerIndex);
    return distanceFromCenter * 80;
  };

  return (
    <View style={[styles.container, style]}>
      {/* Stacked Bar */}
      <View
        style={[
          styles.barContainer,
          { width, height, borderRadius: rounded ? height / 2 : 0 },
        ]}
      >
        {processedSegments.map((segment, index) => (
          <SegmentBlock
            key={`seg-${index}-${segment.label}`}
            segment={segment}
            index={index}
            totalSegments={processedSegments.length}
            totalWidth={width}
            height={height}
            showLabel={showLabels}
            rounded={rounded}
            isLeftmost={index === 0}
            isRightmost={index === processedSegments.length - 1}
            animationDelay={getAnimationDelay(index)}
          />
        ))}
      </View>

      {/* Legend */}
      {showLegend && processedSegments.length > 0 && (
        <View style={styles.legendContainer}>
          {processedSegments.map((segment, index) => (
            <LegendItem
              key={`legend-${index}-${segment.label}`}
              label={segment.label}
              color={segment.color}
              percentage={segment.percentage}
              index={index}
              delay={getAnimationDelay(index) + 200}
            />
          ))}
        </View>
      )}
    </View>
  );
};

// ============================================================================
// Styles
// ============================================================================

const styles = StyleSheet.create({
  container: {
    alignItems: 'flex-start',
  },
  barContainer: {
    flexDirection: 'row',
    overflow: 'hidden',
    backgroundColor: colors.border,
  },
  segmentContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  segmentLabelContainer: {
    position: 'absolute',
    paddingHorizontal: 4,
  },
  segmentLabel: {
    fontSize: 11,
    fontWeight: '700',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  legendContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
    gap: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minWidth: 100,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendLabel: {
    fontSize: 13,
    color: colors.text,
    flexShrink: 1,
  },
  legendPercentage: {
    fontSize: 13,
    color: colors.mutedText,
    fontWeight: '600',
    marginLeft: 4,
  },
});

// ============================================================================
// Exports
// ============================================================================

export default DiversitySegment;

/**
 * @example Usage Example:
 * 
 * import DiversitySegment from './components/viz/DiversitySegment';
 * 
 * // Gender distribution
 * <DiversitySegment
 *   segments={[
 *     { label: 'Female', value: 42, color: '#FF5A1F' },
 *     { label: 'Male', value: 48, color: '#3B82F6' },
 *     { label: 'Non-binary', value: 5, color: '#8B5CF6' },
 *     { label: 'Decline to state', value: 5, color: '#8A8A82' },
 *   ]}
 *   width={350}
 *   height={40}
 *   showLabels
 *   showLegend
 *   rounded
 * />
 * 
 * // Ethnicity breakdown
 * <DiversitySegment
 *   segments={[
 *     { label: 'Asian', value: 28, color: '#FF5A1F' },
 *     { label: 'Black/African American', value: 18, color: '#3B82F6' },
 *     { label: 'Hispanic/Latino', value: 22, color: '#22C55E' },
 *     { label: 'White', value: 25, color: '#8B5CF6' },
 *     { label: 'Other', value: 7, color: '#06B6D4' },
 *   ]}
 *   width={350}
 *   showLegend
 * />
 */
