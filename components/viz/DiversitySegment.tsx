import React, { useEffect, useMemo } from 'react';
import { View, StyleSheet, ViewStyle, Text, Dimensions } from 'react-native';
import Svg, { Rect, Defs, LinearGradient, Stop, ClipPath } from 'react-native-svg';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withDelay, Easing } from 'react-native-reanimated';
import { useTheme } from '../../lib/theme';

export interface DiversitySegmentData { label: string; value: number; color: string; }

export interface DiversitySegmentProps {
  segments: DiversitySegmentData[];
  width: number;
  height?: number;
  showLabels?: boolean;
  showLegend?: boolean;
  rounded?: boolean;
  style?: ViewStyle;
}

interface ProcessedSegment extends DiversitySegmentData { percentage: number; width: number; startX: number; }

const SegmentBlock: React.FC<{ segment: ProcessedSegment; index: number; totalSegments: number; totalWidth: number; height: number; showLabel: boolean; rounded: boolean; isLeftmost: boolean; isRightmost: boolean; animationDelay: number }> = React.memo(({
  segment, index, totalWidth, height, showLabel, rounded, isLeftmost, isRightmost, animationDelay,
}) => {
  const expandProgress = useSharedValue(0);
  const opacityValue = useSharedValue(0);

  useEffect(() => {
    expandProgress.value = withDelay(animationDelay, withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) }));
    opacityValue.value = withDelay(animationDelay + 300, withTiming(1, { duration: 200 }));
  }, [animationDelay]);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scaleX: expandProgress.value }], opacity: expandProgress.value > 0 ? 1 : 0 }));

  const getRadius = (): { rx: number; ry: number } => {
    if (!rounded) return { rx: 0, ry: 0 };
    const r = height / 2;
    if (isLeftmost && isRightmost) return { rx: r, ry: r };
    if (isLeftmost || isRightmost) return { rx: r, ry: r };
    return { rx: 0, ry: 0 };
  };

  const { rx, ry } = getRadius();
  const canShowLabel = showLabel && segment.width > 45 && segment.percentage > 8;

  return (
    <Animated.View style={[styles.segmentContainer, { width: segment.width, height, overflow: 'hidden' }, animatedStyle]}>
      <Svg width={segment.width} height={height}>
        <Defs><LinearGradient id={`segGrad_${index}`} x1="0" y1="0" x2="0" y2="1"><Stop offset="0%" stopColor={segment.color} stopOpacity="1" /><Stop offset="100%" stopColor={segment.color} stopOpacity="0.85" /></LinearGradient></Defs>
        <Rect x={0} y={0} width={segment.width} height={height} rx={rx} ry={ry} fill={`url(#segGrad_${index})`} />
        {!isLeftmost && <Rect x={0} y={height * 0.15} width={1} height={height * 0.7} fill="rgba(255,255,255,0.25)" />}
      </Svg>
      {canShowLabel && <View style={styles.segmentLabelContainer}><Text style={[styles.segmentLabel, { color: '#FFFFFF' }]} numberOfLines={1} adjustsFontSizeToFit>{segment.percentage.toFixed(0)}%</Text></View>}
    </Animated.View>
  );
});
SegmentBlock.displayName = 'SegmentBlock';

const LegendItem: React.FC<{ label: string; color: string; percentage: number; index: number; delay: number }> = ({ label, color, percentage, delay }) => {
  const fadeAnim = useSharedValue(0);
  const slideAnim = useSharedValue(10);

  useEffect(() => { fadeAnim.value = withDelay(delay, withTiming(1, { duration: 400 })); slideAnim.value = withDelay(delay, withTiming(0, { duration: 400 })); }, [delay]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: fadeAnim.value, transform: [{ translateY: slideAnim.value }] }));
  const { colors: theme } = useTheme();

  return (
    <Animated.View style={[styles.legendItem, animatedStyle]}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={[styles.legendLabel, { color: theme.foreground }]}>{label}</Text>
      <Text style={[styles.legendPercentage, { color: theme.mutedForeground }]}>{percentage.toFixed(1)}%</Text>
    </Animated.View>
  );
};
LegendItem.displayName = 'LegendItem';

export const DiversitySegment: React.FC<DiversitySegmentProps> = ({
  segments, width, height = 36, showLabels = true, showLegend = true, rounded = true, style,
}) => {
  const { colors: theme } = useTheme();

  const processedSegments = useMemo<ProcessedSegment[]>(() => {
    const total = segments.reduce((sum, s) => sum + Math.max(s.value, 0), 0);
    if (total === 0) return [];
    let currentX = 0;
    return segments.map((seg) => {
      const percentage = (seg.value / total) * 100;
      const segWidth = (seg.value / total) * width;
      const processed: ProcessedSegment = { ...seg, percentage, width: Math.max(segWidth, 4), startX: currentX };
      currentX += segWidth;
      return processed;
    });
  }, [segments, width]);

  const getAnimationDelay = (index: number): number => { const centerIndex = (processedSegments.length - 1) / 2; return Math.abs(index - centerIndex) * 80; };

  return (
    <View style={[styles.container, style]}>
      <View style={[styles.barContainer, { width, height, borderRadius: rounded ? height / 2 : 0, backgroundColor: theme.border }]}>
        {processedSegments.map((segment, index) => (
          <SegmentBlock key={`seg-${index}-${segment.label}`} segment={segment} index={index} totalSegments={processedSegments.length} totalWidth={width} height={height} showLabel={showLabels} rounded={rounded} isLeftmost={index === 0} isRightmost={index === processedSegments.length - 1} animationDelay={getAnimationDelay(index)} />
        ))}
      </View>
      {showLegend && processedSegments.length > 0 && (
        <View style={styles.legendContainer}>
          {processedSegments.map((segment, index) => (<LegendItem key={`legend-${index}-${segment.label}`} label={segment.label} color={segment.color} percentage={segment.percentage} index={index} delay={getAnimationDelay(index) + 200} />))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { alignItems: 'flex-start' },
  barContainer: { flexDirection: 'row', overflow: 'hidden' },
  segmentContainer: { justifyContent: 'center', alignItems: 'center' },
  segmentLabelContainer: { position: 'absolute', paddingHorizontal: 4 },
  segmentLabel: { fontSize: 11, fontWeight: '700', textShadowColor: 'rgba(0,0,0,0.3)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 2 },
  legendContainer: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 12, gap: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6, minWidth: 100 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { fontSize: 13, flexShrink: 1 },
  legendPercentage: { fontSize: 13, fontWeight: '600' },
});

export default DiversitySegment;
