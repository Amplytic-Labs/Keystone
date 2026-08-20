import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Dimensions, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming, interpolate, runOnJS, Easing } from 'react-native-reanimated';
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
  useEffect(() => { dotScale.value = withTiming(1, { duration: 300, easing: Easing.out(Easing.cubic) }); }, []);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: dotScale.value }] }));
  const TYPE_COLORS: Record<TimelineEventType, string> = { meeting: colors.info, task: colors.chart5, milestone: colors.warning, alert: colors.error, custom: colors.primary };
  const STATUS_COLORS: Record<TimelineEventStatus, string> = { completed: colors.success, ongoing: colors.info, upcoming: colors.mutedForeground };

  return (
    <Animated.View style={[{ position: 'relative', zIndex: 10 }, isLeft ? { left: -5 } : { right: -5 }, animatedStyle]}>
      {status === 'ongoing' && (<Animated.View style={[{ width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: STATUS_COLORS[status] }]}><View style={[{ width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 3, backgroundColor: TYPE_COLORS[type] }]} /></Animated.View>)}
      {status !== 'ongoing' && (<View style={[{ width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 3, backgroundColor: TYPE_COLORS[type] }]}>{status === 'completed' && <Text style={{ fontSize: 11, fontWeight: 'bold' }}>✓</Text>}</View>)}
      {status === 'ongoing' && <Animated.View style={[{ position: 'absolute', width: 32, height: 32, borderRadius: 16, borderWidth: 2, opacity: 0.4, borderColor: STATUS_COLORS[status] }]} />}
    </Animated.View>
  );
});
TimelineDot.displayName = 'TimelineDot';

const DateSeparator: React.FC<{ date: string; colors: any }> = React.memo(({ date, colors }) => {
  const opacity = useSharedValue(0), translateY = useSharedValue(-10);
  useEffect(() => { opacity.value = withTiming(1, { duration: 400 }); translateY.value = withTiming(0, { duration: 400 }); }, []);
  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ translateY: translateY.value }] }));

  return (
    <Animated.View style={[{ flexDirection: 'row', alignItems: 'center', marginVertical: 16, paddingHorizontal: 8 }, animatedStyle]}>
      <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
      <View style={{ paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16, borderWidth: 1, backgroundColor: colors.card, borderColor: colors.border }}>
        <Text style={{ fontSize: 12, fontWeight: '600', color: colors.primary }}>{date}</Text>
      </View>
      <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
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

  if (renderCustom) return (<Animated.View style={[{ flex: 1, paddingRight: 8 }, isLeft ? { alignItems: 'flex-end' } : compact ? { alignItems: 'flex-start', paddingRight: 16 } : { alignItems: 'flex-start', paddingLeft: 8, paddingRight: 0 }, compact && { alignItems: 'flex-start', paddingRight: 16 }, animatedStyle]}>{renderCustom(event)}</Animated.View>);

  const isCompleted = event.status === 'completed', isUpcoming = event.status === 'upcoming';

  return (
    <Animated.View style={[{ flex: 1, paddingRight: 8 }, isLeft ? { alignItems: 'flex-end' } : compact ? { alignItems: 'flex-start', paddingRight: 16 } : { alignItems: 'flex-start', paddingLeft: 8, paddingRight: 0 }, compact && { alignItems: 'flex-start', paddingRight: 16 }, animatedStyle]}>
      <RectButton style={{ borderRadius: 12, overflow: 'hidden' }} onPress={handlePress}>
        <View style={[{ borderRadius: 12, padding: 14, minWidth: compact ? '100%' : SCREEN_WIDTH * 0.38, maxWidth: compact ? '100%' : SCREEN_WIDTH * 0.42, borderWidth: 1, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 3, backgroundColor: colors.card, borderColor: colors.border, shadowColor: colors.foreground }, isCompleted && { opacity: 0.75 }, isUpcoming && { borderWidth: 1.5, borderColor: colors.primary }]}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 }}><Text style={{ fontSize: 18, marginRight: 10, marginTop: 1 }}>{event.icon || TYPE_ICONS[event.type]}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[{ fontSize: 14, fontWeight: '600', marginBottom: 2 }, isCompleted && { opacity: 0.6 }, isUpcoming && { fontWeight: '700' }]} numberOfLines={1}>{event.title}</Text>
              {event.subtitle && <Text style={[{ fontSize: 12, lineHeight: 16 }, isCompleted && { opacity: 0.6 }]} numberOfLines={2}>{event.subtitle}</Text>}
            </View>
          </View>
          {showTime && (
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border }}>
              <Text style={[{ fontSize: 11 }, isCompleted && { opacity: 0.6 }, { color: colors.mutedForeground }]}>🕐 {formatTime(event.time)}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, backgroundColor: `${STATUS_COLORS[event.status]}20` }}>
                <View style={[{ width: 6, height: 6, borderRadius: 3, marginRight: 5, backgroundColor: STATUS_COLORS[event.status] }, event.status === 'ongoing' && {}]} />
                <Text style={{ fontSize: 10, fontWeight: '600', color: STATUS_COLORS[event.status] }}>{event.status.charAt(0).toUpperCase() + event.status.slice(1)}</Text>
              </View>
            </View>
          )}
          {event.metadata && Object.keys(event.metadata).length > 0 && (
            <View style={{ marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border }}>
              {Object.entries(event.metadata).map(([key, value]) => (<View key={key} style={{ flexDirection: 'row', marginBottom: 4 }}><Text style={{ fontSize: 11, marginRight: 6, fontWeight: '500', color: colors.mutedForeground }}>{key}:</Text><Text style={[{ fontSize: 11, flex: 1 }, isCompleted && { opacity: 0.6 }, { color: colors.foreground }]}>{value}</Text></View>))}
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
    return (<View style={[{ flex: 1 }, style]}><View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 60 }}><Text style={{ fontSize: 48, marginBottom: 16 }}>📅</Text><Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 8 }}>No Events</Text><Text style={{ fontSize: 14, textAlign: 'center', maxWidth: 250 }}>There are no events to display on this timeline</Text></View></View>);
  }

  const renderFlatEvents = () => events.map((event, index) => {
    const isLeft = compact ? true : index % 2 === 0;
    return (<View key={event.id} style={{ flexDirection: 'row', marginBottom: 24, minHeight: 80 }}><EventCard event={event} isLeft={isLeft} showTime={showTime} compact={compact} onPress={onEventPress} renderCustom={renderCustomEvent} index={index} colors={theme} /><View style={{ width: 40, alignItems: 'center', justifyContent: 'flex-start', paddingTop: 18 }}><View style={{ position: 'absolute', top: 0, bottom: -24, width: 2, backgroundColor: theme.border }} /><TimelineDot type={event.type} status={event.status} isLeft={isLeft} colors={theme} /></View><View style={{ flex: 1, ...(!isLeft && { visibility: 'visible' }) }} /></View>);
  });

  const renderGroupedEvents = () => groupedEvents.map((group, groupIndex) => {
    let globalIndex = 0;
    for (let i = 0; i < groupIndex; i++) globalIndex += groupedEvents[i].events.length;
    return (<View key={`group-${groupIndex}`}>{groupIndex > 0 && <DateSeparator date={group.date} colors={theme} />}{group.events.map((event, eventIndex) => { const currentIndex = globalIndex + eventIndex, isLeft = compact ? true : currentIndex % 2 === 0; return (<View key={event.id} style={{ flexDirection: 'row', marginBottom: 24, minHeight: 80 }}><EventCard event={event} isLeft={isLeft} showTime={showTime} compact={compact} onPress={onEventPress} renderCustom={renderCustomEvent} index={currentIndex} colors={theme} /><View style={{ width: 40, alignItems: 'center', justifyContent: 'flex-start', paddingTop: 18 }}><View style={{ position: 'absolute', top: 0, bottom: -24, width: 2, backgroundColor: theme.border }} /><TimelineDot type={event.type} status={event.status} isLeft={isLeft} colors={theme} /></View><View style={{ flex: 1, ...(!isLeft && { visibility: 'visible' }) }} /></View>); })}</View>);
  });

  return (
    <GestureHandlerRootView style={[{ flex: 1 }, style]}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingVertical: 20, paddingHorizontal: 16 }} showsVerticalScrollIndicator={false}>
        {showDateSeparators ? renderGroupedEvents() : renderFlatEvents()}
        <View style={{ height: 30, width: 2, marginTop: -12, backgroundColor: theme.border, marginLeft: (SCREEN_WIDTH / 2) - 20 }} />
      </ScrollView>
    </GestureHandlerRootView>
  );
};

export default TimelineView;
