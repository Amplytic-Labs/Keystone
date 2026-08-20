/**
 * MonthCalendar Component
 * 
 * A full month calendar grid component with day cell customization,
 * status indicators, event badges, and smooth navigation animations.
 * 
 * @example
 * ```tsx
 * import MonthCalendar from './components/scheduling/MonthCalendar';
 * 
 * const markedDates = new Map([
 *   ['2024-01-15', { status: 'present', events: 2 }],
 *   ['2024-01-16', { status: 'absent' }],
 *   ['2024-01-20', { status: 'leave', notes: 'Vacation' }],
 * ]);
 * 
 * <MonthCalendar
 *   year={2024}
 *   month={0} // January (0-indexed)
 *   selectedDate={new Date(2024, 0, 15)}
 *   onDateSelect={(date) => console.log('Selected:', date)}
 *   markedDates={markedDates}
 *   showWeekNumbers
 *   startOfWeek="monday"
 * />
 * ```
 */

import React, { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ViewStyle,
  Platform,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSpring,
  Easing,
  FadeIn,
  FadeOut,
  SlideInRight,
  SlideInLeft,
  runOnJS,
  interpolate,
} from 'react-native-reanimated';
import {
  GestureHandlerRootView,
  RectButton,
} from 'react-native-gesture-handler';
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

/** Day status types */
export type DayStatus = 'present' | 'absent' | 'half-day' | 'leave' | 'holiday' | 'weekend';

/** Calendar day information */
export interface CalendarDay {
  /** The date object for this day */
  date: Date;
  /** Whether this day is in the current displayed month */
  isCurrentMonth: boolean;
  /** Whether this day is today */
  isToday: boolean;
  /** Whether this day is currently selected */
  isSelected?: boolean;
  /** Status indicator for attendance/leave tracking */
  status?: DayStatus;
  /** Number of events scheduled for this day */
  events?: number;
  /** Optional notes for this day */
  notes?: string;
}

/** Start of week options */
export type StartOfWeek = 'sunday' | 'monday' | 'saturday';

/** Props for MonthCalendar component */
export interface MonthCalendarProps {
  /** Year to display (defaults to current year) */
  year?: number;
  /** Month to display (0-indexed: 0 = January) */
  month?: number;
  /** Currently selected date */
  selectedDate?: Date;
  /** Callback when a date is selected */
  onDateSelect?: (date: Date) => void;
  /** Callback when month changes via navigation */
  onMonthChange?: (year: number, month: number) => void;
  /** Map of date strings to additional day data */
  markedDates?: Map<string, Partial<CalendarDay>>;
  /** Minimum selectable date */
  minDate?: Date;
  /** Maximum selectable date */
  maxDate?: Date;
  /** Disable selection of past dates */
  disablePast?: boolean;
  /** Show ISO week numbers column */
  showWeekNumbers?: boolean;
  /** Which day starts the week */
  startOfWeek?: StartOfWeek;
  /** Custom render function for extra content in day cells */
  renderDayExtra?: (day: CalendarDay) => React.ReactNode;
  /** Format string for header (not used in custom implementation but available) */
  headerFormat?: string;
  /** Custom container style */
  style?: ViewStyle;
}

// ============================================================================
// CONSTANTS & HELPERS
// ============================================================================

const { width: SCREEN_WIDTH } = Dimensions.get('window');

/** Day labels based on start of week */
const DAY_LABELS: Record<StartOfWeek, string[]> = {
  sunday: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
  monday: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
  saturday: ['Sa', 'Su', 'Mo', 'Tu', 'We', 'Th', 'Fr'],
};

/** Full month names */
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

/** Short month names */
const MONTH_NAMES_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

/** Color mapping for day statuses */
const STATUS_COLORS: Record<DayStatus, string> = {
  present: colors.success,
  absent: colors.danger,
  'half-day': colors.warning,
  leave: colors.purple,
  holiday: colors.info,
  weekend: colors.mutedText,
};

/** Get offset value for start of week (0 = Sunday) */
const getStartOfWeekOffset = (startOfWeek: StartOfWeek): number => {
  switch (startOfWeek) {
    case 'monday': return 1;
    case 'saturday': return 6;
    default: return 0; // Sunday
  }
};

/** Get day of week adjusted for start of week */
const getAdjustedDayOfWeek = (date: Date, startOfWeek: StartOfWeek): number => {
  let day = date.getDay();
  const offset = getStartOfWeekOffset(startOfWeek);
  day = (day - offset + 7) % 7;
  return day;
};

/** Check if two dates are the same day */
const isSameDay = (date1: Date, date2: Date): boolean => {
  if (!date1 || !date2) return false;
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
};

/** Check if date is today */
const isToday = (date: Date): boolean => {
  return isSameDay(date, new Date());
};

/** Format date to YYYY-MM-DD key */
const formatDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/** Get days in a specific month */
const getDaysInMonth = (year: number, month: number): number => {
  return new Date(year, month + 1, 0).getDate();
};

/** Get first day of month (adjusted for start of week) */
const getFirstDayOfMonth = (year: number, month: number, startOfWeek: StartOfWeek): number => {
  const firstDate = new Date(year, month, 1);
  return getAdjustedDayOfWeek(firstDate, startOfWeek);
};

/** Get ISO week number */
const getWeekNumber = (date: Date): number => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
};

/** Check if date is weekend */
const isWeekend = (date: Date): boolean => {
  const day = date.getDay();
  return day === 0 || day === 6;
};

/** Check if date is before another date (ignoring time) */
const isBefore = (date: Date, compareDate: Date): boolean => {
  const d1 = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const d2 = new Date(compareDate.getFullYear(), compareDate.getMonth(), compareDate.getDate());
  return d1 < d2;
};

/** Check if date is after another date (ignoring time) */
const isAfter = (date: Date, compareDate: Date): boolean => {
  const d1 = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const d2 = new Date(compareDate.getFullYear(), compareDate.getMonth(), compareDate.getDate());
  return d1 > d2;
};

/** Trigger haptic feedback */
const triggerHaptic = async () => {
  try {
    await Haptics.selectionAsync();
  } catch {
    // Haptics not available, ignore
  }
};

/** Generate calendar grid data */
interface CalendarGridData {
  weeks: CalendarDay[][];
  year: number;
  month: number;
}

const generateCalendarGrid = (
  year: number,
  month: number,
  startOfWeek: StartOfWeek,
  markedDates?: Map<string, Partial<CalendarDay>>,
  selectedDate?: Date
): CalendarGridData => {
  const weeks: CalendarDay[][] = [];
  const daysInMonth = getDaysInMonth(year, month);
  const firstDayOffset = getFirstDayOfMonth(year, month, startOfWeek);
  
  // Previous month info
  const prevMonth = month === 0 ? 11 : month - 1;
  const prevYear = month === 0 ? year - 1 : year;
  const daysInPrevMonth = getDaysInMonth(prevYear, prevMonth);
  
  // Next month info
  const nextMonth = month === 11 ? 0 : month + 1;
  const nextYear = month === 11 ? year + 1 : year;

  let currentDay = 1;
  let nextMonthDay = 1;
  let totalCells = 0;
  
  // We need at least 6 rows to cover all cases (35-42 cells)
  const totalCellsNeeded = 42; // 6 rows x 7 columns

  for (let week = 0; week < 6; week++) {
    const weekDays: CalendarDay[] = [];
    
    for (let dayOfWeek = 0; dayOfWeek < 7; dayOfWeek++) {
      totalCells++;
      
      if (totalCells <= firstDayOffset) {
        // Previous month day
        const prevDay = daysInPrevMonth - firstDayOffset + totalCells;
        const date = new Date(prevYear, prevMonth, prevDay);
        const dateKey = formatDateKey(date);
        
        weekDays.push({
          date,
          isCurrentMonth: false,
          isToday: isToday(date),
          isSelected: selectedDate ? isSameDay(date, selectedDate) : false,
          ...(markedDates?.get(dateKey) || {}),
        });
      } else if (currentDay <= daysInMonth) {
        // Current month day
        const date = new Date(year, month, currentDay);
        const dateKey = formatDateKey(date);
        
        weekDays.push({
          date,
          isCurrentMonth: true,
          isToday: isToday(date),
          isSelected: selectedDate ? isSameDay(date, selectedDate) : false,
          // Auto-detect weekend status if not explicitly set
          status: isWeekend(date) && !markedDates?.get(dateKey)?.status 
            ? 'weekend' as DayStatus 
            : markedDates?.get(dateKey)?.status,
          ...(markedDates?.get(dateKey) || {}),
        });
        
        currentDay++;
      } else {
        // Next month day
        const date = new Date(nextYear, nextMonth, nextMonthDay);
        const dateKey = formatDateKey(date);
        
        weekDays.push({
          date,
          isCurrentMonth: false,
          isToday: isToday(date),
          isSelected: selectedDate ? isSameDay(date, selectedDate) : false,
          ...(markedDates?.get(dateKey) || {}),
        });
        
        nextMonthDay++;
      }
    }
    
    weeks.push(weekDays);
    
    // Stop if we've shown all current month days and completed the last week
    if (currentDay > daysInMonth && week >= 4) {
      // Check if remaining week would only have next month days
      const hasCurrentMonthDays = weekDays.some(d => d.isCurrentMonth);
      if (!hasCurrentMonthDays && week > 4) {
        weeks.pop(); // Remove empty last row
        break;
      }
    }
  }

  return { weeks, year, month };
};

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/** Header with month/year and navigation */
interface CalendarHeaderProps {
  year: number;
  month: number;
  onPrevious: () => void;
  onNext: () => void;
  onToday?: () => void;
}

const CalendarHeader: React.FC<CalendarHeaderProps> = ({
  year,
  month,
  onPrevious,
  onNext,
  onToday,
}) => {
  const [direction, setDirection] = useState<'left' | 'right' | null>(null);
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (direction) {
      translateX.value = direction === 'right' ? 20 : -20;
      opacity.value = 0;
      
      translateX.value = withTiming(0, { duration: 250, easing: Easing.out(Easing.cubic) });
      opacity.value = withTiming(1, { duration: 250 });
      
      setDirection(null);
    }
  }, [year, month, direction]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    opacity: opacity.value,
  }));

  const handlePrevious = useCallback(() => {
    setDirection('left');
    onPrevious();
  }, [onPrevious]);

  const handleNext = useCallback(() => {
    setDirection('right');
    onNext();
  }, [onNext]);

  return (
    <View style={styles.headerContainer}>
      {/* Navigation buttons */}
      <TouchableOpacity
        style={styles.navButton}
        onPress={handlePrevious}
        activeOpacity={0.7}
      >
        <Text style={styles.navButtonText}>‹</Text>
      </TouchableOpacity>

      {/* Month/Year title */}
      <Animated.View style={[styles.headerTitleContainer, animatedStyle]}>
        <TouchableOpacity onPress={onToday} disabled={!onToday}>
          <Text style={styles.headerTitle}>
            {MONTH_NAMES[month]} {year}
          </Text>
        </TouchableOpacity>
      </Animated.View>

      <TouchableOpacity
        style={styles.navButton}
        onPress={handleNext}
        activeOpacity={0.7}
      >
        <Text style={styles.navButtonText}>›</Text>
      </TouchableOpacity>
    </View>
  );
};

CalendarHeader.displayName = 'CalendarHeader';

/** Week day headers row */
interface WeekdayHeadersProps {
  startOfWeek: StartOfWeek;
  showWeekNumbers: boolean;
}

const WeekdayHeaders: React.FC<WeekdayHeadersProps> = ({ startOfWeek, showWeekNumbers }) => {
  const labels = DAY_LABELS[startOfWeek];

  return (
    <View style={styles.weekdayRow}>
      {showWeekNumbers && <View style={styles.weekNumberHeader}><Text style={styles.weekHeaderText}>W</Text></View>}
      {labels.map((label, index) => (
        <View key={`header-${index}`} style={styles.weekdayCell}>
          <Text style={[
            styles.weekdayText,
            (startOfWeek === 'sunday' && index === 0) ||
            (startOfWeek === 'sunday' && index === 6) ||
            (startOfWeek === 'monday' && index === 5) ||
            (startOfWeek === 'monday' && index === 6) ||
            (startOfWeek === 'saturday' && index === 0) ||
            (startOfWeek === 'saturday' && index === 1)
              ? styles.weekendHeaderText
              : null,
          ]}>
            {label}
          </Text>
        </View>
      ))}
    </View>
  );
};

WeekdayHeaders.displayName = 'WeekdayHeaders';

/** Individual day cell */
interface DayCellProps {
  day: CalendarDay;
  index: number;
  isDisabled: boolean;
  onPress: (date: Date) => void;
  renderExtra?: (day: CalendarDay) => React.ReactNode;
}

const DayCell: React.FC<DayCellProps> = React.memo(({
  day,
  index,
  isDisabled,
  onPress,
  renderExtra,
}) => {
  const scaleValue = useSharedValue(1);
  const opacityValue = useSharedValue(day.isCurrentMonth ? 1 : 0.4);

  // Entrance animation with stagger
  useEffect(() => {
    const delay = index * 15;
    const timer = setTimeout(() => {
      opacityValue.value = withTiming(day.isCurrentMonth ? 1 : 0.45, {
        duration: 300,
      });
    }, Math.min(delay, 200));

    return () => clearTimeout(timer);
  }, [index, day.isCurrentMonth]);

  const handlePressIn = useCallback(() => {
    if (!isDisabled && day.isCurrentMonth) {
      scaleValue.value = withSpring(0.92, {
        damping: 15,
        stiffness: 400,
      });
    }
  }, [isDisabled, day.isCurrentMonth, scaleValue]);

  const handlePressOut = useCallback(() => {
    scaleValue.value = withSpring(1, {
      damping: 15,
      stiffness: 400,
    });
  }, [scaleValue]);

  const handlePress = useCallback(async () => {
    if (!isDisabled && day.isCurrentMonth) {
      await triggerHaptic();
      onPress(day.date);
    }
  }, [isDisabled, day.isCurrentMonth, onPress, day.date]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleValue.value }],
    opacity: opacityValue.value,
  }));

  // Determine cell styling based on state
  const isToday = day.isToday;
  const isSelected = day.isSelected;
  const hasEvents = (day.events ?? 0) > 0;
  const hasStatus = !!day.status && day.status !== 'weekend';

  return (
    <RectButton
      style={styles.dayCellTouch}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      enabled={!isDisabled && day.isCurrentMonth}
    >
      <Animated.View
        style={[
          styles.dayCell,
          animatedStyle,
          isToday && !isSelected && styles.todayCell,
          isSelected && styles.selectedCell,
          isDisabled && styles.disabledCell,
        ]}
      >
        {/* Today ring */}
        {isToday && !isSelected && (
          <View style={styles.todayRing} />
        )}

        {/* Selected background */}
        {isSelected && (
          <Animated.View entering={FadeIn.duration(200)} style={styles.selectedBackground} />
        )}

        {/* Day number */}
        <Text
          style={[
            styles.dayText,
            !day.isCurrentMonth && styles.outOfMonthText,
            isToday && !isSelected && styles.todayText,
            isSelected && styles.selectedText,
            isDisabled && styles.disabledText,
          ]}
        >
          {day.date.getDate()}
        </Text>

        {/* Status dot */}
        {hasStatus && (
          <View
            style={[
              styles.statusDot,
              { backgroundColor: STATUS_COLORS[day.status!] },
            ]}
          />
        )}

        {/* Event badge */}
        {hasEvents && !hasStatus && (
          <View style={styles.eventBadge}>
            <Text style={styles.eventBadgeText}>{day.events}</Text>
          </View>
        )}

        {/* Custom extra content */}
        {renderExtra && renderExtra(day)}
      </Animated.View>
    </RectButton>
  );
});

DayCell.displayName = 'DayCell';

/** Week number cell */
interface WeekNumberCellProps {
  weekIndex: number;
  days: CalendarDay[];
}

const WeekNumberCell: React.FC<WeekNumberCellProps> = ({ weekIndex, days }) => {
  // Find the first current month day to get accurate week number
  const representativeDay = days.find(d => d.isCurrentMonth) || days[3]; // Default to middle
  
  return (
    <View style={styles.weekNumberCell}>
      <Text style={styles.weekNumberText}>
        {getWeekNumber(representativeDay.date)}
      </Text>
    </View>
  );
};

WeekNumberCell.displayName = 'WeekNumberCell';

/** Week row component */
interface WeekRowProps {
  week: CalendarDay[];
  weekIndex: number;
  isDisabledFn: (date: Date) => boolean;
  onDayPress: (date: Date) => void;
  showWeekNumbers: boolean;
  renderExtra?: (day: CalendarDay) => React.ReactNode;
}

const WeekRow: React.FC<WeekRowProps> = ({
  week,
  weekIndex,
  isDisabledFn,
  onDayPress,
  showWeekNumbers,
  renderExtra,
}) => {
  return (
    <View style={styles.weekRow}>
      {showWeekNumbers && (
        <WeekNumberCell weekIndex={weekIndex} days={week} />
      )}
      {week.map((day, dayIndex) => (
        <DayCell
          key={`day-${formatDateKey(day.date)}`}
          day={day}
          index={weekIndex * 7 + dayIndex}
          isDisabled={isDisabledFn(day.date)}
          onPress={onDayPress}
          renderExtra={renderExtra}
        />
      ))}
    </View>
  );
};

WeekRow.displayName = 'WeekRow';

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * MonthCalendar - A full month calendar grid with customizable day cells
 * 
 * @param props - MonthCalendarProps
 * @returns React component
 */
const MonthCalendar: React.FC<MonthCalendarProps> = ({
  year: propYear,
  month: propMonth,
  selectedDate: propSelectedDate,
  onDateSelect,
  onMonthChange,
  markedDates,
  minDate,
  maxDate,
  disablePast = false,
  showWeekNumbers = false,
  startOfWeek = 'sunday',
  renderDayExtra,
  style,
}) => {
  // State
  const now = useMemo(() => new Date(), []);
  const [currentYear, setCurrentYear] = useState(propYear || now.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(propMonth !== undefined ? propMonth : now.getMonth());
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(propSelectedDate);
  
  // Animation values for month transitions
  const slideDirection = useSharedValue<'left' | 'right' | null>(null);
  const slideValue = useSharedValue(0);

  // Update internal state when props change
  useEffect(() => {
    if (propYear !== undefined) setCurrentYear(propYear);
  }, [propYear]);

  useEffect(() => {
    if (propMonth !== undefined) setCurrentMonth(propMonth);
  }, [propMonth]);

  useEffect(() => {
    if (propSelectedDate !== undefined) setSelectedDate(propSelectedDate);
  }, [propSelectedDate]);

  // Generate calendar grid
  const calendarData = useMemo(
    () => generateCalendarGrid(currentYear, currentMonth, startOfWeek, markedDates, selectedDate),
    [currentYear, currentMonth, startOfWeek, markedDates, selectedDate]
  );

  // Check if a date should be disabled
  const isDateDisabled = useCallback((date: Date): boolean => {
    if (disablePast && isBefore(date, now)) return true;
    if (minDate && isBefore(date, minDate)) return true;
    if (maxDate && isAfter(date, maxDate)) return true;
    return false;
  }, [disablePast, minDate, maxDate, now]);

  // Handle date selection
  const handleDateSelect = useCallback((date: Date) => {
    setSelectedDate(date);
    onDateSelect?.(date);
  }, [onDateSelect]);

  // Navigation handlers
  const goToPreviousMonth = useCallback(() => {
    if (currentMonth === 0) {
      setCurrentYear(y => y - 1);
      setCurrentMonth(11);
      onMonthChange?.(currentYear - 1, 11);
    } else {
      setCurrentMonth(m => m - 1);
      onMonthChange?.(currentYear, currentMonth - 1);
    }
  }, [currentYear, currentMonth, onMonthChange]);

  const goToNextMonth = useCallback(() => {
    if (currentMonth === 11) {
      setCurrentYear(y => y + 1);
      setCurrentMonth(0);
      onMonthChange?.(currentYear + 1, 0);
    } else {
      setCurrentMonth(m => m + 1);
      onMonthChange?.(currentYear, currentMonth + 1);
    }
  }, [currentYear, currentMonth, onMonthChange]);

  const goToToday = useCallback(() => {
    const today = new Date();
    setCurrentYear(today.getFullYear());
    setCurrentMonth(today.getMonth());
    setSelectedDate(today);
    onDateSelect?.(today);
  }, [onDateSelect]);

  // Calculate cell size based on screen width
  const cellSize = useMemo(() => {
    const availableWidth = SCREEN_WIDTH - 32; // Padding
    const columns = (showWeekNumbers ? 8 : 7);
    return Math.floor(availableWidth / columns);
  }, [showWeekNumbers]);

  return (
    <GestureHandlerRootView style={[styles.container, style]}>
      {/* Header */}
      <CalendarHeader
        year={currentYear}
        month={currentMonth}
        onPrevious={goToPreviousMonth}
        onNext={goToNextMonth}
        onToday={
          (currentYear !== now.getFullYear() || currentMonth !== now.getMonth())
            ? goToToday
            : undefined
        }
      />

      {/* Weekday Headers */}
      <WeekdayHeaders
        startOfWeek={startOfWeek}
        showWeekNumbers={showWeekNumbers}
      />

      {/* Calendar Grid */}
      <View style={styles.calendarGrid}>
        {calendarData.weeks.map((week, weekIndex) => (
          <WeekRow
            key={`week-${weekIndex}`}
            week={week}
            weekIndex={weekIndex}
            isDisabledFn={isDateDisabled}
            onDayPress={handleDateSelect}
            showWeekNumbers={showWeekNumbers}
            renderExtra={renderDayExtra}
          />
        ))}
      </View>

      {/* Footer with today button if not showing current month */}
      {(currentYear !== now.getFullYear() || currentMonth !== now.getMonth()) && (
        <TouchableOpacity style={styles.todayButton} onPress={goToToday}>
          <Text style={styles.todayButtonText}>Go to Today</Text>
        </TouchableOpacity>
      )}
    </GestureHandlerRootView>
  );
};

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },

  // Header
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingBottom: 16,
    paddingTop: 4,
  },
  navButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  navButtonText: {
    fontSize: 24,
    color: colors.text,
    lineHeight: 28,
    marginTop: -2,
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },

  // Weekday Headers
  weekdayRow: {
    flexDirection: 'row',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginBottom: 4,
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
  },
  weekdayText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.mutedText,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  weekendHeaderText: {
    color: colors.danger,
  },
  weekNumberHeader: {
    width: 32,
    alignItems: 'center',
    paddingVertical: 4,
  },
  weekHeaderText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.mutedText,
    opacity: 0.6,
  },

  // Calendar Grid
  calendarGrid: {
    // Container for all weeks
  },
  weekRow: {
    flexDirection: 'row',
    minHeight: 48,
  },

  // Week Number Cell
  weekNumberCell: {
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  weekNumberText: {
    fontSize: 10,
    color: colors.mutedText,
    opacity: 0.6,
  },

  // Day Cell
  dayCellTouch: {
    flex: 1,
    aspectRatio: 1,
    padding: 2,
  },
  dayCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    position: 'relative',
    overflow: 'hidden',
  },
  todayCell: {
    // Base styling for today
  },
  todayRing: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  todayText: {
    color: colors.primary,
    fontWeight: '700',
  },
  selectedCell: {
    // Base styling for selected
  },
  selectedBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.primary,
    borderRadius: 12,
  },
  selectedText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  disabledCell: {
    // Visual cue for disabled
  },
  outOfMonthText: {
    color: colors.mutedText,
    opacity: 0.4,
  },
  disabledText: {
    color: colors.mutedText,
    opacity: 0.3,
  },
  dayText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
    zIndex: 10,
  },

  // Status Dot
  statusDot: {
    position: 'absolute',
    bottom: 4,
    width: 6,
    height: 6,
    borderRadius: 3,
    zIndex: 10,
  },

  // Event Badge
  eventBadge: {
    position: 'absolute',
    bottom: 3,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.info,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    zIndex: 10,
  },
  eventBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },

  // Today Button
  todayButton: {
    alignItems: 'center',
    paddingVertical: 12,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  todayButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
});

// ============================================================================
// EXPORTS
// ============================================================================

export default MonthCalendar;
export { MonthCalendar, colors as monthCalendarColors };
