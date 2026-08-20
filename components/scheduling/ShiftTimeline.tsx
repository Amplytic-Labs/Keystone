/**
 * ShiftTimeline Component
 * 
 * A horizontal time-based shift scheduler visualization component.
 * Displays shift blocks on a time axis with employee information,
 * current time indicator, and break periods.
 * 
 * @example
 * ```tsx
 * import ShiftTimeline from './components/scheduling/ShiftTimeline';
 * 
 * const shifts = [
 *   {
 *     id: '1',
 *     employeeName: 'John Doe',
 *     startTime: '09:00',
 *     endTime: '17:00',
 *     role: 'Developer',
 *   },
 *   {
 *     id: '2',
 *     employeeName: 'Jane Smith',
 *     startTime: '10:00',
 *     endTime: '18:00',
 *     role: 'Designer',
 *     isBreak: true,
 *   },
 * ];
 * 
 * <ShiftTimeline
 *   shifts={shifts}
 *   startTime="06:00"
 *   endTime="22:00"
 *   showCurrentTime
 *   onShiftPress={(shift) => console.log(shift)}
 * />
 * ```
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
  FadeIn,
  FadeInDown,
  interpolate,
  runOnJS,
} from 'react-native-reanimated';
import { GestureHandlerRootView, RectButton } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';

// ============================================================================
// THEME COLORS - Keystone HRMS Design System
// ============================================================================
const colors = {
  primary: '#FF5A1F',      // Keystone Orange
  success: '#22C55E',      // Green
  warning: '#F59E0B',      // Amber
  danger: '#EF4444',       // Red
  info: '#3B82F6',         // Blue
  purple: '#8B5CF6',       // Purple
  background: '#F4F2EC',   // Warm Cream
  card: '#EBE8E0',         // Light Cream
  text: '#0E0F0C',         // Keystone Black
  mutedText: '#8A8A82',    // Medium Gray
  border: '#E3E0D7',       // Border Gray
  todayHighlight: '#FF5A1F', // Today highlight color
};

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

/** Single shift block in the timeline */
export interface ShiftBlock {
  /** Unique identifier for the shift */
  id: string;
  /** Name of the employee */
  employeeName: string;
  /** Optional avatar URL or initial */
  employeeAvatar?: string;
  /** Start time in HH:MM format */
  startTime: string;
  /** End time in HH:MM format */
  endTime: string;
  /** Optional role/job title */
  role?: string;
  /** Custom color for this shift block */
  color?: string;
  /** Whether this is a break period */
  isBreak?: boolean;
}

/** Props for ShiftTimeline component */
export interface ShiftTimelineProps {
  /** Array of shifts to display */
  shifts: ShiftBlock[];
  /** Schedule start time in HH:MM format */
  startTime: string;
  /** Schedule end time in HH:MM format */
  endTime: string;
  /** Height of each hour row in pixels (for vertical mode reference) */
  hourHeight?: number;
  /** Show current time indicator line */
  showCurrentTime?: boolean;
  /** Show break blocks */
  showBreaks?: boolean;
  /** Callback when a shift is pressed */
  onShiftPress?: (shift: ShiftBlock) => void;
  /** Override current time (defaults to now) */
  currentTime?: Date;
  /** Custom container style */
  style?: ViewStyle;
}

// ============================================================================
// CONSTANTS & HELPERS
// ============================================================================

const { width: SCREEN_WIDTH } = Dimensions.get('window');

/** Default colors palette for shift blocks */
const SHIFT_COLORS = [
  colors.primary,
  colors.info,
  colors.success,
  colors.purple,
  colors.warning,
  '#EC4899', // Pink
  '#14B8A6', // Teal
  '#6366F1', // Indigo
];

/** Parse time string to minutes since midnight */
const parseTimeToMinutes = (timeStr: string): number => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
};

/** Format minutes to time string */
const formatMinutesToTime = (minutes: number): string => {
  const hours = Math.floor(minutes / 60) % 24;
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
};

/** Calculate total duration in schedule range */
const getTotalMinutes = (start: string, end: string): number => {
  return parseTimeToMinutes(end) - parseTimeToMinutes(start);
};

/** Get duration of a shift in minutes */
const getShiftDuration = (shift: ShiftBlock): number => {
  return parseTimeToMinutes(shift.endTime) - parseTimeToMinutes(shift.startTime);
};

/** Format duration to human readable string */
const formatDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
};

/** Check if time is within range */
const isTimeInRange = (
  timeMinutes: number,
  startMinutes: number,
  endMinutes: number
): boolean => {
  return timeMinutes >= startMinutes && timeMinutes <= endMinutes;
};

/** Generate time labels between start and end */
const generateTimeLabels = (startTime: string, endTime: string, interval: number = 60): string[] => {
  const labels: string[] = [];
  let current = parseTimeToMinutes(startTime);
  const end = parseTimeToMinutes(endTime);

  while (current <= end) {
    labels.push(formatMinutesToTime(current));
    current += interval;
  }

  return labels;
};

/** Trigger haptic feedback */
const triggerHaptic = async () => {
  try {
    await Haptics.selectionAsync();
  } catch {
    // Haptics not available, ignore
  }
};

/** Detect overlapping shifts and calculate offsets */
interface PositionedShift extends ShiftBlock {
  left: number;
  width: number;
  stackIndex: number;
  totalInStack: number;
}

const positionShifts = (
  shifts: ShiftBlock[],
  scheduleStart: string,
  scheduleEnd: string,
  containerWidth: number
): PositionedShift[] => {
  const totalMinutes = getTotalMinutes(scheduleStart, scheduleEnd);
  const padding = 50; // Space for time labels
  
  // First pass: calculate basic positions
  const positioned: PositionedShift[] = shifts.map((shift) => {
    const shiftStart = parseTimeToMinutes(shift.startTime);
    const shiftEnd = parseTimeToMinutes(shift.endTime);
    const scheduleStartMin = parseTimeToMinutes(scheduleStart);
    
    const leftPercent = Math.max(0, (shiftStart - scheduleStartMin) / totalMinutes);
    const widthPercent = Math.min(1, (shiftEnd - shiftStart) / totalMinutes);
    
    return {
      ...shift,
      left: padding + (leftPercent * (containerWidth - padding)),
      width: Math.max(40, widthPercent * (containerWidth - padding)),
      stackIndex: 0,
      totalInStack: 1,
    };
  });

  // Second pass: detect overlaps and stack them
  for (let i = 0; i < positioned.length; i++) {
    let stackCount = 1;
    for (let j = 0; j < i; j++) {
      if (doShiftsOverlap(positioned[j], positioned[i])) {
        positioned[i].stackIndex = Math.max(positioned[i].stackIndex, positioned[j].stackIndex + 1);
        stackCount++;
      }
    }
    
    // Count how many in same stack level
    let maxStack = positioned[i].stackIndex + 1;
    for (let k = 0; k < positioned.length; k++) {
      if (k !== i && doShiftsOverlap(positioned[k], positioned[i])) {
        maxStack = Math.max(maxStack, positioned[k].stackIndex + 1);
      }
    }
    positioned[i].totalInStack = maxStack;
  }

  // Adjust widths for stacked items
  positioned.forEach((shift) => {
    if (shift.totalInStack > 1) {
      const availableWidth = (containerWidth - padding) / shift.totalInStack;
      shift.width = Math.min(shift.width, availableWidth - 4);
      shift.left += shift.stackIndex * (shift.width + 4);
    }
  });

  return positioned;
};

/** Check if two shifts overlap in time */
const doShiftsOverlap = (a: PositionedShift | ShiftBlock, b: PositionedShift | ShiftBlock): boolean => {
  const aStart = parseTimeToMinutes(a.startTime);
  const aEnd = parseTimeToMinutes(a.endTime);
  const bStart = parseTimeToMinutes(b.startTime);
  const bEnd = parseTimeToMinutes(b.endTime);
  
  return aStart < bEnd && aEnd > bStart;
};

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/** Time label marker on the axis */
interface TimeMarkerProps {
  time: string;
  isFirst: boolean;
  isLast: boolean;
}

const TimeMarker: React.FC<TimeMarkerProps> = React.memo(({ time, isFirst, isLast }) => (
  <View style={[styles.timeMarkerContainer, isFirst && styles.timeMarkerFirst]}>
    <Text style={styles.timeMarkerText}>{time}</Text>
    {!isLast && <View style={styles.timeMarkerTick} />}
  </View>
));

TimeMarker.displayName = 'TimeMarker';

/** Current time indicator line */
interface CurrentTimeIndicatorProps {
  currentTime: Date;
  scheduleStart: string;
  scheduleEnd: string;
  containerWidth: number;
}

const CurrentTimeIndicator: React.FC<CurrentTimeIndicatorProps> = ({
  currentTime,
  scheduleStart,
  scheduleEnd,
  containerWidth,
}) => {
  const pulseValue = useSharedValue(1);
  const opacityValue = useSharedValue(1);

  // Pulse animation
  useEffect(() => {
    pulseValue.value = withRepeat(
      withSequence(
        withTiming(1.2, { duration: 600, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 600, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, [pulseValue]);

  const currentMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();
  const scheduleStartMin = parseTimeToMinutes(scheduleStart);
  const scheduleEndMin = parseTimeToMinutes(scheduleEnd);
  const totalMinutes = scheduleEndMin - scheduleStartMin;

  // Check if current time is within schedule range
  if (!isTimeInRange(currentMinutes, scheduleStartMin, scheduleEndMin)) {
    return null;
  }

  const leftPosition = 50 + ((currentMinutes - scheduleStartMin) / totalMinutes) * (containerWidth - 50);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: pulseValue.value }],
    opacity: opacityValue.value,
  }));

  return (
    <>
      {/* Vertical line */}
      <Animated.View
        style={[
          styles.currentTimeLine,
          { left: leftPosition },
          animatedStyle,
        ]}
      >
        <View style={styles.currentTimeLineInner} />
      </Animated.View>
      
      {/* Current time label */}
      <Animated.View
        style={[
          styles.currentTimeLabel,
          { left: leftPosition },
          animatedStyle,
        ]}
      >
        <Text style={styles.currentTimeLabelText}>
          {currentTime.toLocaleTimeString('en-US', { 
            hour: 'numeric', 
            minute: '2-digit',
            hour12: true 
          })}
        </Text>
      </Animated.View>
    </>
  );
};

CurrentTimeIndicator.displayName = 'CurrentTimeIndicator';

/** Individual shift block */
interface ShiftBlockViewProps {
  shift: PositionedShift;
  onPress?: (shift: ShiftBlock) => void;
  index: number;
}

const ShiftBlockView: React.FC<ShiftBlockViewProps> = React.memo(({
  shift,
  onPress,
  index,
}) => {
  const scaleValue = useSharedValue(0.9);
  const opacityValue = useSharedValue(0);

  // Entrance animation
  useEffect(() => {
    const timer = setTimeout(() => {
      opacityValue.value = withTiming(1, { duration: 400 });
      scaleValue.value = withTiming(1, { 
        duration: 500, 
        easing: Easing.out(Easing.cubic)
      });
    }, index * 80);

    return () => clearTimeout(timer);
  }, [index, opacityValue, scaleValue]);

  const handlePress = useCallback(async () => {
    await triggerHaptic();
    onPress?.(shift);
  }, [onPress, shift]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleValue.value }],
    opacity: opacityValue.value,
  }));

  const color = shift.color || SHIFT_COLORS[index % SHIFT_COLORS.length];
  const duration = getShiftDuration(shift);

  // Break block styling
  if (shift.isBreak) {
    return (
      <Animated.View
        style={[
          styles.shiftBlock,
          {
            left: shift.left,
            width: shift.width,
          },
          styles.breakBlock,
          animatedStyle,
        ]}
      >
        <RectButton style={styles.breakBlockTouch} onPress={handlePress}>
          {/* Striped pattern overlay */}
          <View style={styles.breakPattern}>
            {[...Array(6)].map((_, i) => (
              <View key={i} style={styles.breakStripe} />
            ))}
          </View>
          
          <View style={styles.breakContent}>
            <Text style={styles.breakIcon}>☕</Text>
            <View>
              <Text style={styles.breakTitle}>Break</Text>
              <Text style={styles.breakTime}>
                {shift.startTime} - {shift.endTime}
              </Text>
            </View>
          </View>
        </RectButton>
      </Animated.View>
    );
  }

  // Regular shift block
  return (
    <Animated.View
      style={[
        styles.shiftBlock,
        {
          left: shift.left,
          width: shift.width,
          backgroundColor: color,
        },
        animatedStyle,
      ]}
    >
      <RectButton style={styles.shiftBlockTouch} onPress={handlePress}>
        {/* Gradient-like header */}
        <View style={[styles.shiftHeader, { backgroundColor: `${color}CC` }]}>
          <View style={styles.shiftAvatar}>
            {shift.employeeAvatar ? (
              <Text style={styles.avatarText}>{shift.employeeAvatar}</Text>
            ) : (
              <Text style={styles.avatarInitial}>
                {shift.employeeName.charAt(0).toUpperCase()}
              </Text>
            )}
          </View>
          <View style={styles.shiftHeaderInfo}>
            <Text style={styles.shiftName} numberOfLines={1}>
              {shift.employeeName}
            </Text>
            {shift.role && (
              <Text style={styles.shiftRole} numberOfLines={1}>
                {shift.role}
              </Text>
            )}
          </View>
        </View>

        {/* Time info */}
        <View style={styles.shiftFooter}>
          <Text style={styles.shiftTimeRange}>
            {shift.startTime} - {shift.endTime}
          </Text>
          <Text style={styles.shiftDuration}>{formatDuration(duration)}</Text>
        </View>

        {/* Color accent bar at bottom */}
        <View style={[styles.shiftAccentBar, { backgroundColor: color }]} />
      </RectButton>
    </Animated.View>
  );
});

ShiftBlockView.displayName = 'ShiftBlockView';

/** Grid lines for each hour */
interface GridLinesProps {
  scheduleStart: string;
  scheduleEnd: string;
  containerWidth: number;
}

const GridLines: React.FC<GridLinesProps> = ({ scheduleStart, scheduleEnd, containerWidth }) => {
  const labels = generateTimeLabels(scheduleStart, scheduleEnd, 60);
  const totalMinutes = getTotalMinutes(scheduleStart, scheduleEnd);
  const padding = 50;

  return (
    <View style={styles.gridLinesContainer}>
      {labels.map((label, index) => {
        if (index === 0) return null;
        
        const minutes = parseTimeToMinutes(label) - parseTimeToMinutes(scheduleStart);
        const left = padding + (minutes / totalMinutes) * (containerWidth - padding);

        return (
          <View
            key={`grid-${label}`}
            style={[
              styles.gridLine,
              { left },
            ]}
          />
        );
      })}
    </View>
  );
};

GridLines.displayName = 'GridLines';

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * ShiftTimeline - A horizontal time-based shift scheduler visualization
 * 
 * @param props - ShiftTimelineProps
 * @returns React component
 */
const ShiftTimeline: React.FC<ShiftTimelineProps> = ({
  shifts,
  startTime,
  endTime,
  showCurrentTime = true,
  showBreaks = true,
  onShiftPress,
  currentTime: propCurrentTime,
  style,
}) => {
  const [now, setNow] = useState(propCurrentTime || new Date());
  const [containerWidth, setContainerWidth] = useState(SCREEN_WIDTH - 32); // Default with padding
  const scrollViewRef = useRef<ScrollView>(null);

  // Update current time every minute if using live time
  useEffect(() => {
    if (propCurrentTime) return; // Don't update if controlled

    const interval = setInterval(() => {
      setNow(new Date());
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [propCurrentTime]);

  // Filter shifts based on showBreaks
  const visibleShifts = useMemo(() => {
    if (showBreaks) return shifts;
    return shifts.filter((s) => !s.isBreak);
  }, [shifts, showBreaks]);

  // Position shifts
  const positionedShifts = useMemo(() => {
    return positionShifts(visibleShifts, startTime, endTime, containerWidth);
  }, [visibleShifts, startTime, endTime, containerWidth]);

  // Time labels
  const timeLabels = useMemo(() => {
    return generateTimeLabels(startTime, endTime, 60);
  }, [startTime, endTime]);

  // Handle layout to get actual width
  const handleLayout = useCallback((event: any) => {
    const { width } = event.nativeEvent.layout;
    setContainerWidth(width);
  }, []);

  // Scroll to current time on mount
  useEffect(() => {
    if (showCurrentTime && scrollViewRef.current) {
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      const scheduleStartMin = parseTimeToMinutes(startTime);
      const scheduleEndMin = parseTimeToMinutes(endTime);
      const totalMinutes = scheduleEndMin - scheduleStartMin;

      if (isTimeInRange(currentMinutes, scheduleStartMin, scheduleEndMin)) {
        const scrollX = ((currentMinutes - scheduleStartMin) / totalMinutes) * containerWidth - containerWidth / 3;
        
        setTimeout(() => {
          scrollViewRef.current?.scrollTo({
            x: Math.max(0, scrollX),
            animated: true,
          });
        }, 500);
      }
    }
  }, []); // Only on mount

  // Empty state
  if (!shifts || shifts.length === 0) {
    return (
      <View style={[styles.container, style]}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📊</Text>
          <Text style={styles.emptyTitle}>No Shifts Scheduled</Text>
          <Text style={styles.emptySubtitle}>
            There are no shifts scheduled for this period
          </Text>
        </View>
      </View>
    );
  }

  const displayTime = propCurrentTime || now;

  return (
    <GestureHandlerRootView style={[styles.container, style]}>
      {/* Header with time range */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Shift Schedule</Text>
        <Text style={styles.headerSubtitle}>
          {startTime} - {endTime}
        </Text>
      </View>

      {/* Timeline container */}
      <View style={styles.timelineWrapper} onLayout={handleLayout}>
        <ScrollView
          ref={scrollViewRef}
          horizontal
          showsHorizontalScrollIndicator={true}
          contentContainerStyle={styles.scrollContent}
          decelerationRate="fast"
          snapToInterval={0} // Disable snapping for free scroll
        >
          <View style={[styles.timelineContent, { width: Math.max(containerWidth, 800) }]}>
            {/* Time markers row */}
            <View style={styles.timeMarkersRow}>
              {timeLabels.map((label, index) => (
                <TimeMarker
                  key={`marker-${label}`}
                  time={label}
                  isFirst={index === 0}
                  isLast={index === timeLabels.length - 1}
                />
              ))}
            </View>

            {/* Main timeline area */}
            <View style={styles.timelineArea}>
              {/* Background grid lines */}
              <GridLines
                scheduleStart={startTime}
                scheduleEnd={endTime}
                containerWidth={Math.max(containerWidth, 800)}
              />

              {/* Current time indicator */}
              {showCurrentTime && (
                <CurrentTimeIndicator
                  currentTime={displayTime}
                  scheduleStart={startTime}
                  scheduleEnd={endTime}
                  containerWidth={Math.max(containerWidth, 800)}
                />
              )}

              {/* Shift blocks */}
              {positionedShifts.map((shift, index) => (
                <ShiftBlockView
                  key={shift.id}
                  shift={shift}
                  onPress={onShiftPress}
                  index={index}
                />
              ))}

              {/* Base line */}
              <View style={styles.baseLine} />
            </View>
          </View>
        </ScrollView>
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.success }]} />
          <Text style={styles.legendText}>Active</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.mutedText, opacity: 0.5 }]} />
          <Text style={styles.legendText}>Break</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.danger }]} />
          <Text style={styles.legendText}>Overtime</Text>
        </View>
      </View>
    </GestureHandlerRootView>
  );
};

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.mutedText,
    textAlign: 'center',
    maxWidth: 250,
  },

  // Header
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  headerSubtitle: {
    fontSize: 13,
    color: colors.mutedText,
    marginTop: 2,
  },

  // Timeline Wrapper
  timelineWrapper: {
    flex: 1,
    overflow: 'hidden',
  },
  scrollContent: {
    flexGrow: 1,
    paddingRight: 20,
  },
  timelineContent: {
    flex: 1,
    minHeight: 280,
  },

  // Time Markers Row
  timeMarkersRow: {
    flexDirection: 'row',
    height: 28,
    marginLeft: 50, // Align with timeline start
    paddingRight: 20,
  },
  timeMarkerContainer: {
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  timeMarkerFirst: {
    alignItems: 'flex-start',
  },
  timeMarkerText: {
    fontSize: 11,
    color: colors.mutedText,
    fontWeight: '500',
    marginBottom: 4,
  },
  timeMarkerTick: {
    width: 1,
    height: 6,
    backgroundColor: colors.border,
    marginTop: 2,
  },

  // Timeline Area
  timelineArea: {
    flex: 1,
    position: 'relative',
    paddingTop: 8,
    paddingHorizontal: 50,
    minHeight: 200,
  },

  // Grid Lines
  gridLinesContainer: {
    ...StyleSheet.absoluteFillObject,
    paddingLeft: 0,
    paddingTop: 0,
  },
  gridLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: colors.border,
    opacity: 0.5,
  },

  // Current Time Indicator
  currentTimeLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 3,
    zIndex: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  currentTimeLineInner: {
    width: 3,
    height: '100%',
    backgroundColor: colors.danger,
    borderRadius: 2,
    shadowColor: colors.danger,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  currentTimeLabel: {
    position: 'absolute',
    top: -24,
    backgroundColor: colors.danger,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    zIndex: 101,
  },
  currentTimeLabelText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },

  // Shift Block
  shiftBlock: {
    position: 'absolute',
    top: 20,
    height: 140,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: colors.text,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  shiftBlockTouch: {
    flex: 1,
  },
  shiftHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    paddingBottom: 8,
  },
  shiftAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  avatarText: {
    fontSize: 16,
  },
  avatarInitial: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  shiftHeaderInfo: {
    flex: 1,
  },
  shiftName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 1,
  },
  shiftRole: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.85)',
  },
  shiftFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  shiftTimeRange: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.95)',
    fontWeight: '500',
  },
  shiftDuration: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.75)',
  },
  shiftAccentBar: {
    height: 3,
  },

  // Break Block
  breakBlock: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    height: 70,
    top: 55,
  },
  breakBlockTouch: {
    flex: 1,
  },
  breakPattern: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
    overflow: 'hidden',
    opacity: 0.15,
  },
  breakStripe: {
    flex: 1,
    backgroundColor: colors.warning,
    marginHorizontal: 2,
  },
  breakContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  breakIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  breakTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
  },
  breakTime: {
    fontSize: 10,
    color: colors.mutedText,
  },

  // Base Line
  baseLine: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: colors.border,
  },

  // Legend
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 20,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
  legendText: {
    fontSize: 12,
    color: colors.mutedText,
  },
});

// ============================================================================
// EXPORTS
// ============================================================================

export default ShiftTimeline;
export { ShiftTimeline, colors as shiftTimelineColors };
