import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming, withRepeat, withSequence, Easing, interpolate, runOnJS } from 'react-native-reanimated';
import { GestureHandlerRootView, RectButton } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import Svg, { Circle, Path, Defs, LinearGradient } from 'react-native-svg';
import { useTheme } from '../../lib/theme';

export interface ShiftData { id: string; employeeName: string; startTime: string; endTime: string; role?: string; isBreak?: boolean; color?: string; }

export interface ShiftTimelineProps {
  shifts: ShiftData[];
  startTime: string;
  endTime: string;
  showCurrentTime?: boolean;
  onShiftPress?: (shift: ShiftData) => void;
  style?: ViewStyle;
}

const SCREEN_WIDTH = Dimensions.get('window').width;

const timeToMinutes = (timeStr: string): number => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
};

const minutesToTime = (minutes: number): string => {
  const h = Math.floor(minutes / 60) % 24, m = Math.round(minutes % 60);
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
};

const triggerHaptic = async () => { try { await Haptics.selectionAsync(); } catch {} };

const ShiftBlock: React.FC<{ shift: ShiftData; x: number; width: number; y: number; height: number; colors: any; index: number }> = React.memo(({ shift, x, width, height, colors, index }) => {
  const scaleAnim = useSharedValue(0), opacityAnim = useSharedValue(0);
  useEffect(() => { scaleAnim.value = withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) }); opacityAnim.value = withDelay(index * 50, withTiming(1, { duration: 300 })); }, []);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scaleX: scaleAnim.value }], opacity: opacityAnim.value }));
  const bgColor = shift.isBreak ? colors.mutedForeground : shift.color || colors.primary;
  const textColor = '#FFFFFF';

  return (
    <Animated.View style={[styles.shiftBlock, { left: x, width, height, backgroundColor: bgColor, borderRadius: height / 2 }, animatedStyle]}>
      <View style={styles.shiftContent}>
        <Text style={[styles.shiftName, { color: textColor }]} numberOfLines={1}>{shift.employeeName}</Text>
        {!shift.isBreak && <Text style={[styles.shiftTime, { color: textColor }]}>{shift.startTime} - {shift.endTime}</Text>}
      </View>
    </Animated.View>
  );
});
ShiftBlock.displayName = 'ShiftBlock';

const CurrentTimeIndicator: React.FC<{ position: number; trackHeight: number; colors: any }> = ({ position, trackHeight, colors }) => {
  const pulseAnim = useSharedValue(1);
  useEffect(() => { pulseAnim.value = withRepeat(withSequence(withTiming(1.05, { duration: 800 }), withTiming(1, { duration: 800 })), -1, true); }, []);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scaleY: pulseAnim.value }] }));

  return (
    <Animated.View style={[styles.currentTimeIndicator, { left: position - 1, height: trackHeight + 16 }, animatedStyle]}>
      <View style={[styles.currentTimeLine, { backgroundColor: colors.error }]} />
      <Svg width={12} height={12} viewBox="0 0 24 24" style={styles.currentTimeIcon}><Circle cx="12" cy="12" r="10" fill={colors.error} /><Path d="M12 6v6l4 2" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></Svg>
    </Animated.View>
  );
};
CurrentTimeIndicator.displayName = 'CurrentTimeIndicator';

export const ShiftTimeline: React.FC<ShiftTimelineProps> = ({
  shifts, startTime, endTime, showCurrentTime = false, onShiftPress, style,
}) => {
  const { colors: theme } = useTheme();
  const containerWidth = useMemo(() => SCREEN_WIDTH - 48, []);

  const startMinutes = timeToMinutes(startTime), endMinutes = timeToMinutes(endTime);
  const totalMinutes = endMinutes - startMinutes;
  const pixelsPerMinute = containerWidth / totalMinutes;

  const sortedShifts = useMemo(() => [...shifts].sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime)), [shifts]);
  const currentTimePosition = useMemo(() => {
    if (!showCurrentTime) return null;
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    return (currentMinutes - startMinutes) * pixelsPerMinute;
  }, [showCurrentTime, startMinutes, pixelsPerMinute]);

  const timeMarkers = useMemo(() => {
    const markers: { time: string; position: number }[] = [];
    for (let t = startMinutes; t <= endMinutes; t += 60) { markers.push({ time: minutesToTime(t), position: (t - startMinutes) * pixelsPerMinute }); }
    return markers;
  }, [startMinutes, endMinutes, pixelsPerMinute]);

  const handleShiftPress = useCallback(async (shift: ShiftData) => { await triggerHaptic(); onShiftPress?.(shift); }, [onShiftPress]);

  return (
    <GestureHandlerRootView style={[styles.container, style]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.foreground }]}>Shift Schedule</Text>
        <Text style={[styles.headerSub, { color: theme.mutedForeground }]}>{startTime} - {endTime}</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.timelineContainer}>
          <View style={[styles.timeAxis, { borderBottomColor: theme.border }]}>
            {timeMarkers.map((marker, idx) => (<View key={`marker-${idx}`} style={[styles.timeMarker, { left: marker.position }]}><Text style={[styles.timeMarkerText, { color: theme.mutedForeground }]}>{marker.time}</Text></View>))}
          </View>

          <View style={[styles.trackArea, { height: 56 }]}>
            <View style={[styles.trackBackground, { backgroundColor: theme.border, borderRadius: 28 }]} />
            {sortedShifts.map((shift, index) => {
              const shiftStart = timeToMinutes(shift.startTime), shiftEnd = timeToMinutes(shift.endTime);
              const x = (shiftStart - startMinutes) * pixelsPerMinute, w = (shiftEnd - shiftStart) * pixelsPerMinute;
              return (
                <TouchableOpacity key={shift.id} activeOpacity={0.7} onPress={() => handleShiftPress(shift)}>
                  <ShiftBlock shift={shift} x={x} width={w} y={8} height={40} colors={theme} index={index} />
                </TouchableOpacity>
              );
            })}
            {currentTimePosition !== null && currentTimePosition >= 0 && currentTimePosition <= containerWidth && <CurrentTimeIndicator position={currentTimePosition} trackHeight={40} colors={theme} />}
          </View>
        </View>
      </ScrollView>

      <View style={styles.legend}>
        {sortedShifts.filter(s => !s.isBreak).slice(0, 4).map((shift, idx) => (
          <View key={`legend-${idx}`} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: shift.color || theme.primary }]} />
            <Text style={[styles.legendText, { color: theme.foreground }]} numberOfLines={1}>{shift.employeeName}</Text>
          </View>
        ))}
      </View>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: { paddingVertical: 12 },
  header: { marginBottom: 16, paddingHorizontal: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700', marginBottom: 4 },
  headerSub: { fontSize: 13 },
  scrollContent: { paddingHorizontal: 8 },
  timelineContainer: { minWidth: '100%', paddingBottom: 8 },
  timeAxis: { height: 24, marginBottom: 4, borderBottomWidth: 1, position: 'relative' },
  timeMarker: { position: 'absolute', transform: [{ translateX: -25 }] },
  timeMarkerText: { fontSize: 10, fontWeight: '500' },
  trackArea: { position: 'relative' },
  trackBackground: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, opacity: 0.3 },
  shiftBlock: { position: 'absolute', overflow: 'hidden', justifyContent: 'center', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.15, shadowRadius: 2 },
  shiftContent: { paddingHorizontal: 10, alignItems: 'center' },
  shiftName: { fontSize: 11, fontWeight: '600' },
  shiftTime: { fontSize: 9 },
  currentTimeIndicator: { position: 'absolute', top: -8, width: 3, zIndex: 10, alignItems: 'center' },
  currentTimeLine: { width: 2, height: '100%', borderRadius: 1 },
  currentTimeIcon: { position: 'absolute', top: -12, left: -5 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 12, gap: 12, paddingHorizontal: 4 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 12, fontWeight: '500', maxWidth: 100 },
});

export default ShiftTimeline;
