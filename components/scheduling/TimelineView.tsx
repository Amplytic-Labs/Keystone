/**
 * TimelineView Component
 * 
 * A vertical timeline for displaying events/activities chronologically.
 * Features alternating left/right event placement, type-based icons,
 * status indicators, date separators, and smooth scroll animations.
 * 
 * @example
 * ```tsx
 * import TimelineView from './components/scheduling/TimelineView';
 * 
 * const events = [
 *   {
 *     id: '1',
 *     title: 'Team Meeting',
 *     subtitle: 'Weekly sync',
 *     time: '2024-01-15T09:00:00',
 *     type: 'meeting',
 *     status: 'completed',
 *   },
 *   {
 *     id: '2',
 *     title: 'Project Deadline',
 *     time: '2024-01-15T14:00:00',
 *     type: 'milestone',
 *     status: 'upcoming',
 *   },
 * ];
 * 
 * <TimelineView
 *   events={events}
 *   showDateSeparators
 *   onEventPress={(event) => console.log(event)}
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
  withSpring,
  interpolate,
  runOnJS,
  FadeIn,
  SlideInRight,
  SlideInLeft,
  Easing,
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

/** Event types supported by the timeline */
export type TimelineEventType = 'meeting' | 'task' | 'milestone' | 'alert' | 'custom';

/** Status of a timeline event */
export type TimelineEventStatus = 'completed' | 'ongoing' | 'upcoming';

/** Single event in the timeline */
export interface TimelineEvent {
  /** Unique identifier for the event */
  id: string;
  /** Main title of the event */
  title: string;
  /** Optional subtitle/description */
  subtitle?: string;
  /** Time of the event (string or Date object) */
  time: string | Date;
  /** Type of event - affects icon and color */
  type: TimelineEventType;
  /** Current status of the event */
  status: TimelineEventStatus;
  /** Optional custom icon name (overrides default type icon) */
  icon?: string;
  /** Additional metadata to display */
  metadata?: Record<string, string>;
}

/** Props for TimelineView component */
export interface TimelineViewProps {
  /** Array of events to display */
  events: TimelineEvent[];
  /** Show date separators between events on different days */
  showDateSeparators?: boolean;
  /** Compact mode - single column instead of alternating */
  compact?: boolean;
  /** Show time stamps next to each event */
  showTime?: boolean;
  /** Callback when an event is pressed */
  onEventPress?: (event: TimelineEvent) => void;
  /** Custom render function for events */
  renderCustomEvent?: (event: TimelineEvent) => React.ReactNode;
  /** Custom container style */
  style?: ViewStyle;
}

// ============================================================================
// CONSTANTS & HELPERS
// ============================================================================

const { width: SCREEN_WIDTH } = Dimensions.get('window');

/** Color mapping for event types */
const TYPE_COLORS: Record<TimelineEventType, string> = {
  meeting: colors.info,
  task: colors.purple,
  milestone: colors.warning,
  alert: colors.danger,
  custom: colors.primary,
};

/** Icon characters for each event type */
const TYPE_ICONS: Record<TimelineEventType, string> = {
  meeting: '📅',
  task: '📋',
  milestone: '🚩',
  alert: '🔔',
  custom: '⭐',
};

/** Color mapping for event statuses */
const STATUS_COLORS: Record<TimelineEventStatus, string> = {
  completed: colors.success,
  ongoing: colors.info,
  upcoming: colors.mutedText,
};

/** Format a date or string to display time */
const formatTime = (time: string | Date): string => {
  const date = typeof time === 'string' ? new Date(time) : time;
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

/** Format a date to display date string */
const formatDate = (time: string | Date): string => {
  const date = typeof time === 'string' ? new Date(time) : time;
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

/** Get date key for grouping (YYYY-MM-DD) */
const getDateKey = (time: string | Date): string => {
  const date = typeof time === 'string' ? new Date(time) : time;
  return date.toISOString().split('T')[0];
};

/** Check if two dates are the same day */
const isSameDay = (date1: Date, date2: Date): boolean => {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
};

/** Trigger haptic feedback */
const triggerHaptic = async () => {
  try {
    await Haptics.selectionAsync();
  } catch {
    // Haptics not available, ignore
  }
};

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/** Animated dot indicator on the timeline */
interface TimelineDotProps {
  type: TimelineEventType;
  status: TimelineEventStatus;
  isLeft: boolean;
}

const TimelineDot: React.FC<TimelineDotProps> = React.memo(({ type, status, isLeft }) => {
  const dotScale = useSharedValue(0);
  
  useEffect(() => {
    dotScale.value = withSpring(1, {
      damping: 12,
      stiffness: 150,
    });
  }, [dotScale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: dotScale.value }],
  }));

  const isCompleted = status === 'completed';
  const isOngoing = status === 'ongoing';

  return (
    <Animated.View
      style={[
        styles.dotContainer,
        isLeft ? styles.dotLeft : styles.dotRight,
        animatedStyle,
      ]}
    >
      {/* Outer ring for ongoing items */}
      {isOngoing && (
        <Animated.View style={[styles.ongoingRing, { borderColor: STATUS_COLORS[status] }]}>
          <View style={[styles.dot, { backgroundColor: TYPE_COLORS[type] }]} />
        </Animated.View>
      )}
      
      {/* Regular dot */}
      {!isOngoing && (
        <View style={[styles.dot, { backgroundColor: TYPE_COLORS[type] }]}>
          {/* Checkmark for completed */}
          {isCompleted && (
            <Text style={styles.checkmark}>✓</Text>
          )}
        </View>
      )}

      {/* Pulse animation for ongoing */}
      {isOngoing && (
        <Animated.View style={[styles.pulseRing, { borderColor: STATUS_COLORS[status] }]} />
      )}
    </Animated.View>
  );
});

TimelineDot.displayName = 'TimelineDot';

/** Date separator between different days */
interface DateSeparatorProps {
  date: string;
}

const DateSeparator: React.FC<DateSeparatorProps> = React.memo(({ date }) => {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(-10);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 400 });
    translateY.value = withTiming(0, { duration: 400 });
  }, [opacity, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[styles.dateSeparatorContainer, animatedStyle]}>
      <View style={styles.dateSeparatorLineLeft} />
      <View style={styles.dateSeparatorBox}>
        <Text style={styles.dateSeparatorText}>{date}</Text>
      </View>
      <View style={styles.dateSeparatorLineRight} />
    </Animated.View>
  );
});

DateSeparator.displayName = 'DateSeparator';

/** Individual event card */
interface EventCardProps {
  event: TimelineEvent;
  isLeft: boolean;
  showTime: boolean;
  compact: boolean;
  onPress?: (event: TimelineEvent) => void;
  renderCustom?: (event: TimelineEvent) => React.ReactNode;
  index: number;
}

const EventCard: React.FC<EventCardProps> = React.memo(({
  event,
  isLeft,
  showTime,
  compact,
  onPress,
  renderCustom,
  index,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const translateX = useSharedValue(isLeft ? -50 : 50);
  const opacity = useSharedValue(0);

  useEffect(() => {
    // Simulate intersection observer effect with delay based on index
    const timer = setTimeout(() => {
      setIsVisible(true);
      translateX.value = withTiming(0, {
        duration: 500,
        easing: Easing.out(Easing.cubic),
      });
      opacity.value = withTiming(1, { duration: 400 });
    }, index * 100);

    return () => clearTimeout(timer);
  }, [index, translateX, opacity]);

  const handlePress = useCallback(async () => {
    await triggerHaptic();
    onPress?.(event);
  }, [onPress, event]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    opacity: opacity.value,
  }));

  const isCompleted = event.status === 'completed';
  const isUpcoming = event.status === 'upcoming';

  // If custom render provided, use it
  if (renderCustom) {
    return (
      <Animated.View
        style={[
          styles.eventCardWrapper,
          isLeft ? styles.eventLeft : styles.eventRight,
          compact && styles.eventCompact,
          animatedStyle,
        ]}
      >
        {renderCustom(event)}
      </Animated.View>
    );
  }

  return (
    <Animated.View
      style={[
        styles.eventCardWrapper,
        isLeft ? styles.eventLeft : styles.eventRight,
        compact && styles.eventCompact,
        animatedStyle,
      ]}
    >
      <RectButton style={styles.eventCardTouch} onPress={handlePress}>
        <View
          style={[
            styles.eventCard,
            isCompleted && styles.eventCardCompleted,
            isUpcoming && styles.eventCardUpcoming,
          ]}
        >
          {/* Header row with icon and title */}
          <View style={styles.eventHeader}>
            <Text style={styles.eventIcon}>
              {event.icon || TYPE_ICONS[event.type]}
            </Text>
            <View style={styles.eventTitleContainer}>
              <Text
                style={[
                  styles.eventTitle,
                  isCompleted && styles.textMuted,
                  isUpcoming && styles.textBold,
                ]}
                numberOfLines={1}
              >
                {event.title}
              </Text>
              {event.subtitle && (
                <Text
                  style={[
                    styles.eventSubtitle,
                    isCompleted && styles.textMuted,
                  ]}
                  numberOfLines={2}
                >
                  {event.subtitle}
                </Text>
              )}
            </View>
          </View>

          {/* Time display */}
          {showTime && (
            <View style={styles.eventTimeRow}>
              <Text style={[styles.eventTime, isCompleted && styles.textMuted]}>
                🕐 {formatTime(event.time)}
              </Text>
              
              {/* Status badge */}
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: `${STATUS_COLORS[event.status]}20` },
                ]}
              >
                <View
                  style={[
                    styles.statusDot,
                    { backgroundColor: STATUS_COLORS[event.status] },
                    event.status === 'ongoing' && styles.statusDotOngoing,
                  ]}
                />
                <Text
                  style={[
                    styles.statusText,
                    { color: STATUS_COLORS[event.status] },
                  ]}
                >
                  {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                </Text>
              </View>
            </View>
          )}

          {/* Metadata display */}
          {event.metadata && Object.keys(event.metadata).length > 0 && (
            <View style={styles.metadataContainer}>
              {Object.entries(event.metadata).map(([key, value]) => (
                <View key={key} style={styles.metadataItem}>
                  <Text style={styles.metadataKey}>{key}:</Text>
                  <Text style={[styles.metadataValue, isCompleted && styles.textMuted]}>
                    {value}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </RectButton>
    </Animated.View>
  );
});

EventCard.displayName = 'EventCard';

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * TimelineView - A vertical timeline component for displaying chronological events
 * 
 * @param props - TimelineViewProps
 * @returns React component
 */
const TimelineView: React.FC<TimelineViewProps> = ({
  events,
  showDateSeparators = true,
  compact = false,
  showTime = true,
  onEventPress,
  renderCustomEvent,
  style,
}) => {
  // Group events by date
  const groupedEvents = useMemo(() => {
    if (!showDateSeparators) return { all: events };
    
    const groups: { date: string; events: TimelineEvent[] }[] = [];
    let currentDateKey = '';
    
    events.forEach((event) => {
      const dateKey = getDateKey(event.time);
      if (dateKey !== currentDateKey) {
        currentDateKey = dateKey;
        groups.push({
          date: formatDate(event.time),
          events: [event],
        });
      } else {
        groups[groups.length - 1].events.push(event);
      }
    });
    
    return groups;
  }, [events, showDateSeparators]);

  // Empty state
  if (!events || events.length === 0) {
    return (
      <View style={[styles.container, style]}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📅</Text>
          <Text style={styles.emptyTitle}>No Events</Text>
          <Text style={styles.emptySubtitle}>
            There are no events to display on this timeline
          </Text>
        </View>
      </View>
    );
  }

  // Render events without date separators
  const renderFlatEvents = () =>
    events.map((event, index) => {
      const isLeft = compact ? true : index % 2 === 0;
      return (
        <View key={event.id} style={styles.timelineItem}>
          {/* Event card */}
          <EventCard
            event={event}
            isLeft={isLeft}
            showTime={showTime}
            compact={compact}
            onPress={onEventPress}
            renderCustom={renderCustomEvent}
            index={index}
          />

          {/* Center line with dot */}
          <View style={styles.centerColumn}>
            <View style={styles.centerLine} />
            <TimelineDot
              type={event.type}
              status={event.status}
              isLeft={isLeft}
            />
          </View>

          {/* Spacer for alignment */}
          <View style={[styles.spacer, !isLeft && styles.spacerVisible]} />
        </View>
      );
    });

  // Render grouped events with date separators
  const renderGroupedEvents = () =>
    groupedEvents.map((group, groupIndex) => {
      let globalIndex = 0;
      // Calculate global index before this group
      for (let i = 0; i < groupIndex; i++) {
        globalIndex += groupedEvents[i].events.length;
      }

      return (
        <View key={`group-${groupIndex}`}>
          {/* Date separator */}
          {groupIndex > 0 && <DateSeparator date={group.date} />}

          {/* Events in group */}
          {group.events.map((event, eventIndex) => {
            const currentIndex = globalIndex + eventIndex;
            const isLeft = compact ? true : currentIndex % 2 === 0;

            return (
              <View key={event.id} style={styles.timelineItem}>
                {/* Event card */}
                <EventCard
                  event={event}
                  isLeft={isLeft}
                  showTime={showTime}
                  compact={compact}
                  onPress={onEventPress}
                  renderCustom={renderCustomEvent}
                  index={currentIndex}
                />

                {/* Center line with dot */}
                <View style={styles.centerColumn}>
                  <View style={styles.centerLine} />
                  <TimelineDot
                    type={event.type}
                    status={event.status}
                    isLeft={isLeft}
                  />
                </View>

                {/* Spacer for alignment */}
                <View style={[styles.spacer, !isLeft && styles.spacerVisible]} />
              </View>
            );
          })}
        </View>
      );
    });

  return (
    <GestureHandlerRootView style={[styles.container, style]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {showDateSeparators ? renderGroupedEvents() : renderFlatEvents()}
        
        {/* Final line extension */}
        <View style={styles.finalLineExtension} />
      </ScrollView>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: 20,
    paddingHorizontal: 16,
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

  // Timeline Item Layout
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 24,
    minHeight: 80,
  },

  // Event Card Wrapper
  eventCardWrapper: {
    flex: 1,
    paddingRight: 8,
  },
  eventLeft: {
    alignItems: 'flex-end',
  },
  eventRight: {
    alignItems: 'flex-start',
    paddingLeft: 8,
    paddingRight: 0,
  },
  eventCompact: {
    alignItems: 'flex-start',
    paddingRight: 16,
  },
  eventCardTouch: {
    borderRadius: 12,
    overflow: 'hidden',
  },

  // Event Card
  eventCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    minWidth: compact ? '100%' : SCREEN_WIDTH * 0.38,
    maxWidth: compact ? '100%' : SCREEN_WIDTH * 0.42,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.text,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  eventCardCompleted: {
    opacity: 0.75,
  },
  eventCardUpcoming: {
    borderWidth: 1.5,
    borderColor: colors.primary,
  },

  // Event Content
  eventHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  eventIcon: {
    fontSize: 18,
    marginRight: 10,
    marginTop: 1,
  },
  eventTitleContainer: {
    flex: 1,
  },
  eventTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },
  eventSubtitle: {
    fontSize: 12,
    color: colors.mutedText,
    lineHeight: 16,
  },
  textMuted: {
    opacity: 0.6,
  },
  textBold: {
    fontWeight: '700',
  },

  // Time Row
  eventTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  eventTime: {
    fontSize: 11,
    color: colors.mutedText,
  },

  // Status Badge
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  statusDotOngoing: {
    // Animation handled by parent
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
  },

  // Metadata
  metadataContainer: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  metadataItem: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  metadataKey: {
    fontSize: 11,
    color: colors.mutedText,
    marginRight: 6,
    fontWeight: '500',
  },
  metadataValue: {
    fontSize: 11,
    color: colors.text,
    flex: 1,
  },

  // Center Column (Line + Dot)
  centerColumn: {
    width: 40,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 18,
  },
  centerLine: {
    position: 'absolute',
    top: 0,
    bottom: -24,
    width: 2,
    backgroundColor: colors.border,
  },

  // Dot Styles
  dotContainer: {
    position: 'relative',
    zIndex: 10,
  },
  dotLeft: {
    left: -5,
  },
  dotRight: {
    right: -5,
  },
  dot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.background,
  },
  checkmark: {
    color: colors.background,
    fontSize: 11,
    fontWeight: 'bold',
  },
  ongoingRing: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  pulseRing: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    opacity: 0.4,
  },

  // Spacer
  spacer: {
    flex: 1,
  },
  spacerVisible: {
    visibility: 'visible',
  },

  // Date Separator
  dateSeparatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
    paddingHorizontal: 8,
  },
  dateSeparatorLineLeft: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dateSeparatorLineRight: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dateSeparatorBox: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dateSeparatorText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },

  // Final Line Extension
  finalLineExtension: {
    height: 30,
    marginLeft: (SCREEN_WIDTH / 2) - 20,
    width: 2,
    backgroundColor: colors.border,
    marginTop: -12,
  },
});

// ============================================================================
// EXPORTS
// ============================================================================

export default TimelineView;
export { TimelineView, colors as timelineColors };
