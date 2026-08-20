import React, { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { View, Text, TouchableOpacity, Dimensions, ViewStyle, Platform } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming, Easing, runOnJS, interpolate } from 'react-native-reanimated';
import { GestureHandlerRootView, RectButton } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '../../lib/theme';

export type DayStatus = 'present' | 'absent' | 'leave' | 'holiday' | 'weekend' | 'default';

export interface DayData { status: DayStatus; events?: number; notes?: string; isToday?: boolean; isSelected?: boolean; isCurrentMonth?: boolean; }

export interface MonthCalendarProps {
  year: number;
  month: number;
  selectedDate?: Date;
  onDateSelect?: (date: Date) => void;
  markedDates?: Map<string, Partial<DayData>>;
  showWeekNumbers?: boolean;
  startOfWeek?: 'monday' | 'sunday';
  style?: ViewStyle;
  onMonthChange?: (year: number, month: number) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAYS_MON = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const getDaysInMonth = (year: number, month: number): number => new Date(year, month + 1, 0).getDate();
const getFirstDayOfMonth = (year: number, month: number): number => new Date(year, month, 1).getDay();

const triggerHaptic = async () => { try { await Haptics.selectionAsync(); } catch {} };

const StatusDot: React.FC<{ status: DayStatus; size?: number; colors: any }> = ({ status, size = 8, colors }) => {
  const statusColors: Record<DayStatus, string> = { present: colors.success, absent: colors.error, leave: colors.warning, holiday: colors.chart2, weekend: colors.mutedForeground, default: 'transparent' };
  return <View style={{ position: 'absolute', bottom: 3, width: size, height: size, borderRadius: size / 2, backgroundColor: statusColors[status] || 'transparent' }} />;
};

const DayCell: React.FC<{
  day: number; dayData: DayData; isCurrentMonth: boolean; onSelect: () => void; colors: any; disabled?: boolean;
}> = React.memo(({ day, dayData, isCurrentMonth, onSelect, colors, disabled }) => {
  const scaleAnim = useSharedValue(isCurrentMonth ? 1 : 0.7);
  useEffect(() => { if (isCurrentMonth) scaleAnim.value = withTiming(1, { duration: 300, easing: Easing.out(Easing.cubic) }); else scaleAnim.value = 0.7; }, [isCurrentMonth]);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scaleAnim.value }] }));
  const bgOpacity = interpolate(dayData.isSelected ? 1 : 0, [0, 1], [0, 1]);

  return (
    <TouchableOpacity
      activeOpacity={0.7} disabled={disabled || !isCurrentMonth}
      onPress={onSelect}
      style={[{ width: `${100 / 7}%`, aspectRatio: 1, alignItems: 'center', justifyContent: 'center', padding: 2 }, !isCurrentMonth && { opacity: 0.3 }]
    >
      <Animated.View style={[
        { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
        { backgroundColor: dayData.isToday ? `${colors.primary}15` : dayData.isSelected ? colors.primary : 'transparent', borderColor: dayData.isToday ? colors.primary : dayData.isSelected ? colors.primary : 'transparent', opacity: bgOpacity },
        animatedStyle,
      ]}>
        <Text style={{ fontSize: 14, fontWeight: '600', color: !isCurrentMonth ? colors.mutedForeground : dayData.isSelected ? '#FFFFFF' : dayData.isToday ? colors.primary : colors.foreground }}>{day}</Text>
        {isCurrentMonth && dayData.status !== 'default' && <StatusDot status={dayData.status} colors={colors} />}
        {isCurrentMonth && dayData.events && dayData.events > 0 && <View style={{ position: 'absolute', top: 2, right: 2, minWidth: 16, height: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.info }}><Text style={{ fontSize: 9, fontWeight: '700', color: '#FFFFFF' }}>{dayData.events}</Text></View>}
      </Animated.View>
    </TouchableOpacity>
  );
});
DayCell.displayName = 'DayCell';

export const MonthCalendar: React.FC<MonthCalendarProps> = ({
  year, month, selectedDate, onDateSelect, markedDates = new Map(), showWeekNumbers = false, startOfWeek = 'monday', style, onMonthChange,
}) => {
  const { colors: theme } = useTheme();
  const [currentYear, setCurrentYear] = useState(year);
  const [currentMonth, setCurrentMonth] = useState(month);

  useEffect(() => { setCurrentYear(year); setCurrentMonth(month); }, [year, month]);

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);
  const offsetDays = startOfWeek === 'monday' ? (firstDay === 0 ? 6 : firstDay - 1) : firstDay;
  const totalCells = Math.ceil((offsetDays + daysInMonth) / 7) * 7;

  const today = new Date(), todayStr = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;

  const getDayData = (dayNum: number): DayData => {
    const dateStr = `${currentYear}-${currentMonth}-${dayNum}`;
    const marked = markedDates.get(dateStr) || {};
    return {
      status: marked.status || 'default',
      events: marked.events,
      notes: marked.notes,
      isToday: dateStr === todayStr,
      isSelected: selectedDate ? selectedDate.getFullYear() === currentYear && selectedDate.getMonth() === currentMonth && selectedDate.getDate() === dayNum : false,
      isCurrentMonth: true,
      ...marked,
    };
  };

  const handlePrevMonth = useCallback(async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    let newMonth = currentMonth - 1, newYear = currentYear;
    if (newMonth < 0) { newMonth = 11; newYear--; }
    setCurrentYear(newYear); setCurrentMonth(newMonth);
    onMonthChange?.(newYear, newMonth);
  }, [currentYear, currentMonth, onMonthChange]);

  const handleNextMonth = useCallback(async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    let newMonth = currentMonth + 1, newYear = currentYear;
    if (newMonth > 11) { newMonth = 0; newYear++; }
    setCurrentYear(newYear); setCurrentMonth(newMonth);
    onMonthChange?.(newYear, newMonth);
  }, [currentYear, currentMonth, onMonthChange]);

  const handleDateSelect = useCallback(async (dayNum: number) => {
    await triggerHaptic();
    onDateSelect?.(new Date(currentYear, currentMonth, dayNum));
  }, [currentYear, currentMonth, onDateSelect]);

  const weekdays = startOfWeek === 'monday' ? WEEKDAYS_MON : WEEKDAYS;

  const renderCells = () => {
    const cells: JSX.Element[] = [];
    let dayCounter = 1;

    for (let i = 0; i < totalCells; i++) {
      if (i < offsetDays) { cells.push(<View key={`empty-${i}`} style={[{ width: `${100 / 7}%`, aspectRatio: 1, alignItems: 'center', justifyContent: 'center', padding: 2 }, { opacity: 0.3 }] />); }
      else if (dayCounter <= daysInMonth) {
        const dayNum = dayCounter++;
        cells.push(<DayCell key={`day-${dayNum}`} day={dayNum} dayData={getDayData(dayNum)} isCurrentMonth onSelect={() => handleDateSelect(dayNum)} colors={theme} />);
      } else { cells.push(<View key={`empty-end-${i}`} style={[{ width: `${100 / 7}%`, aspectRatio: 1, alignItems: 'center', justifyContent: 'center', padding: 2 }, { opacity: 0.3 }] />); }
    }
    return cells;
  };

  return (
    <GestureHandlerRootView style={[{ backgroundColor: 'transparent', borderRadius: 16, overflow: 'hidden' }, style]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 16, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: theme.border }}>
        <TouchableOpacity style={{ padding: 8, borderRadius: 8 }} onPress={handlePrevMonth}>
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none"><Path d="M15 18L9 12L15 6" stroke={theme.foreground} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </TouchableOpacity>
        <Text style={{ fontSize: 18, fontWeight: '700', color: theme.foreground }}>{MONTHS[currentMonth]} {currentYear}</Text>
        <TouchableOpacity style={{ padding: 8, borderRadius: 8 }} onPress={handleNextMonth}>
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none"><Path d="M9 18L15 12L9 6" stroke={theme.foreground} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </TouchableOpacity>
      </View>

      <View style={{ flexDirection: 'row', paddingVertical: 10, paddingHorizontal: 4, borderBottomWidth: 1, borderBottomColor: theme.border }}>
        {showWeekNumbers && <View style={{ flex: 1, alignItems: 'center' }}><Text style={{ fontSize: 12, fontWeight: '600', textTransform: 'uppercase', color: theme.mutedForeground }}>W</Text></View>}
        {weekdays.map((day, idx) => (<View key={idx} style={{ flex: 1, alignItems: 'center' }}><Text style={{ fontSize: 12, fontWeight: '600', textTransform: 'uppercase', color: theme.mutedForeground }}>{day}</Text></View>))}
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', padding: 8, gap: 4 }}>{renderCells()}</View>

      <View style={{ paddingVertical: 12, paddingHorizontal: 12, borderTopWidth: 1, marginTop: 4, borderTopColor: theme.border }}>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 16 }}>
          {[{ status: 'present' as DayStatus, label: 'Present' }, { status: 'absent' as DayStatus, label: 'Absent' }, { status: 'leave' as DayStatus, label: 'Leave' }].map((item) => (
            <View key={item.status} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><StatusDot status={item.status} colors={theme} /><Text style={{ fontSize: 11, fontWeight: '500', color: theme.mutedForeground }}>{item.label}</Text></View>
          ))}
        </View>
      </View>
    </GestureHandlerRootView>
  );
};

export default MonthCalendar;
