import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming, withSpring, interpolate, runOnJS, Easing } from 'react-native-reanimated';
import { GestureHandlerRootView, RectButton } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../lib/theme';

export type TimelineEventType = 'meeting' | 'task' | 'milestone' | 'alert' | 'custom';
export type TimelineEventStatus = 'completed' | 'ongoing' | 'upcoming';

export interface TimelineEvent {
  id: string; title: string; subtitle?: string; time: string | Date; type: TimelineEventType; status: TimelineEventStatus;
  icon?: string; metadata?: Record<string, string>;
}

export interface TimelineViewProps {
  events: TimelineEvent[]; showDateSeparators?: boolean; compact?: boolean; showTime?: boolean;
  onEventPress?: (event: TimelineEvent) => void; renderCustomEvent?: (event: TimelineEvent) => React.ReactNode; style?: ViewStyle;
}

const SCREEN_WIDTH = Dimensions.get('window').width;

const formatTime = (time: string | Date): string => {
  const date = typeof time === 'string' ? new Date(time) : time;
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
};
const formatDate = (time: string | Date): string => {
  const date = typeof time === 'string' ? new Date(time) : time;
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
};
const getDateKey = (time: string | Date): string => (typeof time === 'string' ? new Date(time) : time).toISOString().split('T')[0];
const triggerHaptic = async () => { try { await Haptics.selectionAsync(); } catch {} };

const TimelineDot: React.FC<{ type: TimelineEventType; status: TimelineEventStatus; isLeft: boolean; colors: any }> = React.memo(({ type, status, isLeft, colors }) => {
  const dotScale = useSharedValue(0);
  useEffect(() => { dotScale.value = withSpring(1, { damping: 12, stiffness: 150 }); }, []);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: dotScale.value }] }));
  const TYPE_COLORS: Record<TimelineEventType, string> = { meeting: colors.info, task: colors.chart5, milestone: colors.warning, alert: colors.error, custom: colors.primary };
  const STATUS_COLORS: Record<TimelineEventStatus, string> = { completed: colors.success, ongoing: colors.info, upcoming: colors.mutedForeground };

  return (
    <Animated.View style={[styles.dotContainer, isLeft ? styles.dotLeft : styles.dotRight, animatedStyle]}>
      {status === 'ongoing' && (<Animated.View style={[styles.ongoingRing, { borderColor: STATUS_COLORS[status] }]}><View style={[styles.dot, { backgroundColor: TYPE_COLORS[type] }]} /></Animated.View>)}
      {status !== 'ongoing' && (<View style={[styles.dot, { backgroundColor: TYPE_COLORS[type] }]}>{status === 'completed' && <Text style={styles.checkmark}>✓</Text>}</View>)}
      {status === 'ongoing' && <Animated.View style={[styles.pulseRing, { borderColor: STATUS_COLORS[status] }]} />}
    </Animated.View>
  );
});
TimelineDot.displayName = 'TimelineDot';

const DateSeparator: React.FC<{ date: string; colors: any }> = React.memo(({ date, colors }) => {
  const opacity = useSharedValue(0), translateY = useSharedValue(-10);
  useEffect(() => { opacity.value = withTiming(1, { duration: 400 }); translateY.value = withTiming(0, { duration: 400 }); }, []);
  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ translateY: translateY.value }] }));

  return (
    <Animated.View style={[styles.dateSeparatorContainer, animatedStyle]}>
      <View style={[styles.dateSeparatorLineLeft, { backgroundColor: colors.border }]} />
      <View style={[styles.dateSeparatorBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.dateSeparatorText, { color: colors.primary }]}>{date}</Text>
      </View>
      <View style={[styles.dateSeparatorLineRight, { backgroundColor: colors.border }]} />
    </Animated.View>
  );
});
DateSeparator.displayName = 'DateSeparator';

const EventCard: React.FC<{ event: TimelineEvent; isLeft: boolean; showTime: boolean; compact: boolean; onPress?: (event: TimelineEvent) => void; renderCustom?: (event: TimelineEvent) => React.ReactNode; index: number; colors: any }> = React.memo(({
  event, isLeft, showTime, compact, onPress, renderCustom, index, colors,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const translateX = useSharedValue(isLeft ? -50 : 50), opacity = useSharedValue(0);

  useEffect(() => {
    const timer = setTimeout(() => { setIsVisible(true); translateX.value = withTiming(0, { duration: 500 }); opacity.value = withTiming(1, { duration: 400 }); }, index * 100);
    return () => clearTimeout(timer);
  }, [index]);

  const handlePress = useCallback(async () => { await triggerHaptic(); onPress?.(event); }, [onPress, event]);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ translateX: translateX.value }], opacity: opacity.value }));

  const STATUS_COLORS: Record<TimelineEventStatus, string> = { completed: colors.success, ongoing: colors.info, upcoming: colors.mutedForeground };
  const TYPE_ICONS: Record<TimelineEventType, string> = { meeting: '\u{1F4C5}', task: '\u{1F4CB}', milestone: '\u{1F3CF}', alert: '\u{1F514}', custom: '\u{2B50}' };

  if (renderCustom) return (<Animated.View style={[styles.eventCardWrapper, isLeft ? styles.eventLeft : styles.eventRight, compact && styles.eventCompact, animatedStyle]}>{renderCustom(event)}</Animated.View>);

  const isCompleted = event.status === 'completed', isUpcoming = event.status === 'upcoming';

  return (
    <Animated.View style={[styles.eventCardWrapper, isLeft ? styles.eventLeft : styles.eventRight, compact && styles.eventCompact, animatedStyle]}>
      <RectButton style={styles.eventCardTouch} onPress={handlePress}>
        <View style={[styles.eventCard, { backgroundColor: colors.card, borderColor: colors.border, shadowColor: colors.foreground }, isCompleted && styles.eventCardCompleted, isUpcoming && { borderWidth: 1.5, borderColor: colors.primary }]}>
          <View style={styles.eventHeader}><Text style={styles.eventIcon}>{event.icon || TYPE_ICONS[event.type]}</Text>
            <View style={styles.eventTitleContainer}>
              <Text style={[styles.eventTitle, isCompleted && styles.textMuted, isUpcoming && styles.textBold]} numberOfLines={1}>{event.title}</Text>
              {event.subtitle && <Text style={[styles.eventSubtitle, isCompleted && styles.textMuted]} numberOfLines={2}>{event.subtitle}</Text>}
            </View>
          </View>
          {showTime && (
            <View style={[styles.eventTimeRow, { borderTopColor: colors.border }]}>
              <Text style={[styles.eventTime, isCompleted && styles.textMuted, { color: colors.mutedForeground }]}>🕐 {formatTime(event.time)}</Text>
              <View style={[styles.statusBadge, { backgroundColor: `${STATUS_COLORS[event.status]}20` }]}>
                <View style={[styles.statusDot, { backgroundColor: STATUS_COLORS[event.status] }, event.status === 'ongoing' && styles.statusDotOngoing]} />
                <Text style={[styles.statusText, { color: STATUS_COLORS[event.status] }]}>{event.status.charAt(0).toUpperCase() + event.status.slice(1)}</Text>
              </View>
            </View>
          )}
          {event.metadata && Object.keys(event.metadata).length > 0 && (
            <View style={[styles.metadataContainer, { borderTopColor: colors.border }]}>
              {Object.entries(event.metadata).map(([key, value]) => (<View key={key} style={styles.metadataItem}><Text style={[styles.metadataKey, { color: colors.mutedForeground }]}>{key}:</Text><Text style={[styles.metadataValue, isCompleted && styles.textMuted, { color: colors.foreground }]}>{value}</Text></View>))}
            </View>
          )}
        </View>
      </RectButton>
    </Animated.View>
  );
});
EventCard.displayName = 'EventCard';

const TimelineView: React.FC<TimelineViewProps> = ({
  events, showDateSeparators = true, compact = false, showTime = true, onEventPress, renderCustomEvent, style,
}) => {
  const { colors: theme } = useTheme();

  const groupedEvents = useMemo(() => {
    if (!showDateSeparators) return { all: events };
    const groups: { date: string; events: TimelineEvent[] }[] = []; let currentDateKey = '';
    events.forEach((event) => { const dateKey = getDateKey(event.time); if (dateKey !== currentDateKey) { currentDateKey = dateKey; groups.push({ date: formatDate(event.time), events: [event] }); } else groups[groups.length - 1].events.push(event); });
    return groups;
  }, [events, showDateSeparators]);

  if (!events || events.length === 0) {
    return (<View style={[styles.container, style]}><View style={styles.emptyState}><Text style={styles.emptyIcon}>📅</Text><Text style={styles.emptyTitle}>No Events</Text><Text style={styles.emptySubtitle}>There are no events to display on this timeline</Text></View></View>);
  }

  const renderFlatEvents = () => events.map((event, index) => {
    const isLeft = compact ? true : index % 2 === 0;
    return (<View key={event.id} style={styles.timelineItem}><EventCard event={event} isLeft={isLeft} showTime={showTime} compact={compact} onPress={onEventPress} renderCustom={renderCustomEvent} index={index} colors={theme} /><View style={styles.centerColumn}><View style={[styles.centerLine, { backgroundColor: theme.border }]} /><TimelineDot type={event.type} status={event.status} isLeft={isLeft} colors={theme} /></View><View style={[styles.spacer, !isLeft && styles.spacerVisible]} /></View>);
  });

  const renderGroupedEvents = () => groupedEvents.map((group, groupIndex) => {
    let globalIndex = 0;
    for (let i = 0; i < groupIndex; i++) globalIndex += groupedEvents[i].events.length;
    return (<View key={`group-${groupIndex}`}>{groupIndex > 0 && <DateSeparator date={group.date} colors={theme} />}{group.events.map((event, eventIndex) => { const currentIndex = globalIndex + eventIndex, isLeft = compact ? true : currentIndex % 2 === 0; return (<View key={event.id} style={styles.timelineItem}><EventCard event={event} isLeft={isLeft} showTime={showTime} compact={compact} onPress={onEventPress} renderCustom={renderCustomEvent} index={currentIndex} colors={theme} /><View style={styles.centerColumn}><View style={[styles.centerLine, { backgroundColor: theme.border }]} /><TimelineDot type={event.type} status={event.status} isLeft={isLeft} colors={theme} /></View><View style={[styles.spacer, !isLeft && styles.spacerVisible]} /></View>); })}</View>);
  });

  return (
    <GestureHandlerRootView style={[styles.container, style]}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {showDateSeparators ? renderGroupedEvents() : renderFlatEvents()}
        <View style={[styles.finalLineExtension, { backgroundColor: theme.border, marginLeft: (SCREEN_WIDTH / 2) - 20 }]} />
      </ScrollView>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollView: { flex: 1 },
  scrollContent: { paddingVertical: 20, paddingHorizontal: 16 },
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '600', marginBottom: 8 },
  emptySubtitle: { fontSize: 14, textAlign: 'center', maxWidth: 250 },
  timelineItem: { flexDirection: 'row', marginBottom: 24, minHeight: 80 },
  eventCardWrapper: { flex: 1, paddingRight: 8 },
  eventLeft: { alignItems: 'flex-end' },
  eventRight: { alignItems: 'flex-start', paddingLeft: 8, paddingRight: 0 },
  eventCompact: { alignItems: 'flex-start', paddingRight: 16 },
  eventCardTouch: { borderRadius: 12, overflow: 'hidden' },
  eventCard: { borderRadius: 12, padding: 14, minWidth: (v) => v.compact ? '100%' : SCREEN_WIDTH * 0.38, maxWidth: (v) => v.compact ? '100%' : SCREEN_WIDTH * 0.42, borderWidth: 1, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 3 },
  eventCardCompleted: { opacity: 0.75 },
  eventHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 },
  eventIcon: { fontSize: 18, marginRight: 10, marginTop: 1 },
  eventTitleContainer: { flex: 1 },
  eventTitle: { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  eventSubtitle: { fontSize: 12, lineHeight: 16 },
  textMuted: { opacity: 0.6 },
  textBold: { fontWeight: '700' },
  eventTimeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, paddingTop: 8, borderTopWidth: 1 },
  eventTime: { fontSize: 11 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  statusDot: { width: 6, height: 6, borderRadius: 3, marginRight: 5 },
  statusDotOngoing: {},
  statusText: { fontSize: 10, fontWeight: '600' },
  metadataContainer: { marginTop: 10, paddingTop: 8, borderTopWidth: 1 },
  metadataItem: { flexDirection: 'row', marginBottom: 4 },
  metadataKey: { fontSize: 11, marginRight: 6, fontWeight: '500' },
  metadataValue: { fontSize: 11, flex: 1 },
  centerColumn: { width: 40, alignItems: 'center', justifyContent: 'flex-start', paddingTop: 18 },
  centerLine: { position: 'absolute', top: 0, bottom: -24, width: 2 },
  dotContainer: { position: 'relative', zIndex: 10 },
  dotLeft: { left: -5 },
  dotRight: { right: -5 },
  dot: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 3 },
  checkmark: { fontSize: 11, fontWeight: 'bold' },
  ongoingRing: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  pulseRing: { position: 'absolute', width: 32, height: 32, borderRadius: 16, borderWidth: 2, opacity: 0.4 },
  spacer: { flex: 1 },
  spacerVisible: { visibility: 'visible' },
  dateSeparatorContainer: { flexDirection: 'row', alignItems: 'center', marginVertical: 16, paddingHorizontal: 8 },
  dateSeparatorBox: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16, borderWidth: 1 },
  dateSeparatorText: { fontSize: 12, fontWeight: '600' },
  finalLineExtension: { height: 30, width: 2, marginTop: -12 },
});

export default TimelineView;
