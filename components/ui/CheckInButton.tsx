import React, { useCallback, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withRepeat,
  withSequence,
  interpolate,
  Extrapolation,
  runOnJS,
  reduceMotion,
  Easing,
  cancelAnimation,
} from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import { 
  Haptics, 
  ImpactFeedbackStyle, 
  NotificationFeedbackType 
} from 'expo-haptics';
import Svg, { Path, Circle as SvgCircle } from 'react-native-svg';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

/** Theme colors interface */
export interface ThemeColors {
  primary: string;
  primaryForeground: string;
  success: string;
  warning: string;
  danger: string;
  info: string;
  purple: string;
  background: string;
  card: string;
  surface: string;
  text: string;
  mutedText: string;
  border: string;
}

/** Default light theme colors */
export const defaultColors: ThemeColors = {
  primary: '#FF5A1F',
  primaryForeground: '#FFFFFF',
  success: '#22C55E',
  warning: '#F59E0B',
  danger: '#EF4444',
  info: '#3B82F6',
  purple: '#8B5CF6',
  background: '#F4F2EC',
  card: '#EBE8E0',
  surface: '#FAFAF8',
  text: '#0E0F0C',
  mutedText: '#8A8A82',
  border: '#E3E0D7',
};

/** Dark mode theme colors */
export const darkColors: ThemeColors = {
  primary: '#FF6B35',
  primaryForeground: '#FFFFFF',
  success: '#22C55E',
  warning: '#F59E0B',
  danger: '#EF4444',
  info: '#3B82F6',
  purple: '#8B5CF6',
  background: '#1A1915',
  card: '#252420',
  surface: '#2D2A25',
  text: '#FAF8F5',
  mutedText: '#9A9890',
  border: '#3D3A35',
};

/** CheckInButton component props */
export interface CheckInButtonProps {
  /** Current check-in state */
  isCheckedIn: boolean;
  /** Check-in timestamp (ISO string or Date) */
  checkInTime?: string | Date;
  /** Check-out timestamp (ISO string or Date) */
  checkOutTime?: string | Date;
  /** Total hours worked today */
  totalHours?: number;
  /** Toggle callback */
  onToggle: () => void;
  /** Loading state */
  loading?: boolean;
  /** Disabled state */
  disabled?: boolean;
  /** Custom theme colors override */
  colors?: ThemeColors;
  /** Whether dark mode is active */
  isDarkMode?: boolean;
  /** Test ID for testing */
  testID?: string;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/** Format time to HH:MM string */
const formatTime = (date: Date): string => {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

/** Format hours to H:MM string */
const formatHours = (hours: number): string => {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h}:${m.toString().padStart(2, '0')}`;
};

/** Calculate duration between two dates in hours */
const calculateDuration = (start: Date, end?: Date): number => {
  const endTime = end || new Date();
  return (endTime.getTime() - start.getTime()) / (1000 * 60 * 60);
};

// ============================================================================
// ICON COMPONENTS
// ============================================================================

/** Clock icon for checked-out state */
const ClockIcon: React.FC<{ color: string; size: number }> = ({ color, size }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <SvgCircle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" />
    <Path d="M12 6V12L16 14" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

/** Checkmark icon for checked-in state */
const CheckIcon: React.FC<{ color: string; size: number }> = ({ color, size }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M20 6L9 17L4 12" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

/** Logout/Exit icon */
const LogoutIcon: React.FC<{ color: string; size: number }> = ({ color, size }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M16 17l5-5-5-5" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M21 12H9" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * CheckInButton - Animated check-in/out toggle button for attendance tracking.
 * 
 * A large circular toggle button that changes appearance based on check-in status.
 * Features smooth spring animations, pulse effect when active, and appropriate
 * haptic feedback for each state transition.
 * 
 * @example
 * ```tsx
 * <CheckInButton
 *   isCheckedIn={isEmployeeCheckedIn}
 *   checkInTime={checkInTimestamp}
 *   totalHours={workedHours}
 *   onToggle={handleToggleCheckIn}
 *   loading={isProcessing}
 * />
 * ```
 * 
 * @param props - CheckInButton properties
 * @returns React component
 */
const CheckInButton: React.FC<CheckInButtonProps> = ({
  isCheckedIn,
  checkInTime,
  checkOutTime,
  totalHours,
  onToggle,
  loading = false,
  disabled = false,
  colors: customColors,
  isDarkMode = false,
  testID = 'check-in-button',
}) => {
  // Resolve theme colors
  const theme = customColors || (isDarkMode ? darkColors : defaultColors);
  
  // Animation values
  const scaleValue = useSharedValue(1);
  const pressScaleValue = useSharedValue(1);
  const backgroundColor = useSharedValue(isCheckedIn ? 1 : 0); // 0 = orange, 1 = green
  const pulseScale = useSharedValue(1);
  const contentOpacity = useSharedValue(1);
  
  // Check reduced motion preference
  const shouldReduceMotion = reduceMotion;

  // Derived values
  const currentColor = isCheckedIn ? theme.success : theme.primary;
  const buttonText = isCheckedIn ? 'CHECK OUT' : 'CHECK IN';
  const subButtonText = isCheckedIn ? 'Tap to check out' : 'Tap to check in';

  // Parse times
  const parsedCheckInTime = checkInTime 
    ? (checkInTime instanceof Date ? checkInTime : new Date(checkInTime))
    : null;
  const parsedCheckOutTime = checkOutTime
    ? (checkOutTime instanceof Date ? checkOutTime : new Date(checkOutTime))
    : null;

  // Calculate display values
  const currentTimeDisplay = formatTime(new Date());
  const checkInDisplay = parsedCheckInTime ? formatTime(parsedCheckInTime) : '--:--';
  const durationDisplay = totalHours !== undefined
    ? formatHours(totalHours)
    : parsedCheckInTime
      ? formatHours(calculateDuration(parsedCheckInTime))
      : '0:00';

  // Animate background color on state change
  useEffect(() => {
    const targetBg = isCheckedIn ? 1 : 0;
    
    if (shouldReduceMotion) {
      backgroundColor.value = targetBg;
    } else {
      backgroundColor.value = withSpring(targetBg, {
        dampingRatio: 0.7,
        stiffness: 150,
        mass: 0.8,
      });
    }
  }, [isCheckedIn, shouldReduceMotion]);

  // Pulse animation when checked in
  useEffect(() => {
    if (isCheckedIn && !loading && !shouldReduceMotion) {
      // Start pulsing
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.05, { duration: 800, easing: Easing.inOut(Easing.ease) }),
          withTiming(1.0, { duration: 800, easing: Easing.inOut(Easing.ease) })
        ),
        -1, // Infinite repeat
        true // Reverse
      );
    } else {
      // Stop pulsing and reset
      cancelAnimation(pulseScale);
      pulseScale.value = withSpring(1, { dampingRatio: 0.8, stiffness: 200 });
    }
  }, [isCheckedIn, loading, shouldReduceMotion]);

  // Loading opacity effect
  useEffect(() => {
    if (shouldReduceMotion) {
      contentOpacity.value = loading ? 0.5 : 1;
    } else {
      contentOpacity.value = withTiming(loading ? 0.5 : 1, { duration: 200 });
    }
  }, [loading, shouldReduceMotion]);

  // Haptic feedback handlers
  const triggerCheckInHaptic = useCallback(() => {
    Haptics.notificationAsync(NotificationFeedbackType.Success).catch(() => {});
  }, []);

  const triggerCheckOutHaptic = useCallback(() => {
    Haptics.notificationAsync(NotificationFeedbackType.Warning).catch(() => {});
  }, []);

  const triggerPressHaptic = useCallback(() => {
    Haptics.impactAsync(ImpactFeedbackStyle.Medium).catch(() => {});
  }, []);

  // Handle toggle action
  const handleToggle = useCallback(() => {
    if (disabled || loading) return;
    
    // Trigger appropriate haptic
    if (!isCheckedIn) {
      runOnJS(triggerCheckInHaptic)();
    } else {
      runOnJS(triggerCheckOutHaptic)();
    }
    
    onToggle();
  }, [disabled, loading, isCheckedIn, onToggle, triggerCheckInHaptic, triggerCheckOutHaptic]);

  // Gesture configuration
  const gesture = Gesture.Tap()
    .enabled(!disabled && !loading)
    .onBegin(() => {
      if (!shouldReduceMotion) {
        pressScaleValue.value = withTiming(0.95, { duration: 100 });
        triggerPressHaptic();
      }
    })
    .onEnd(() => {
      runOnJS(handleToggle)();
    })
    .onFinalize(() => {
      if (!shouldReduceMotion) {
        pressScaleValue.value = withSpring(1, {
          dampingRatio: 0.6,
          stiffness: 400,
        });
      }
    });

  // Animated styles
  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scaleValue.value },
      { scale: pressScaleValue.value },
      { scale: pulseScale.value },
    ],
  }));

  const backgroundAnimatedStyle = useAnimatedStyle(() => {
    // Interpolate between orange and green
    const r = interpolate(backgroundColor.value, [0, 1], [255, 34], Extrapolation.CLAMP);
    const g = interpolate(backgroundColor.value, [0, 1], [90, 197], Extrapolation.CLAMP);
    const b = interpolate(backgroundColor.value, [0, 1], [31, 94], Extrapolation.CLAMP);
    
    return {
      backgroundColor: `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`,
    };
  });

  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
  }));

  const shadowAnimatedStyle = useAnimatedStyle(() => ({
    shadowOpacity: interpolate(backgroundColor.value, [0, 1], [0.35, 0.45], Extrapolation.CLAMP),
    shadowOffset: {
      width: 0,
      height: interpolate(backgroundColor.value, [0, 1], [4, 6], Extrapolation.CLAMP),
    },
  }));

  // Determine which icon to show
  const IconComponent = isCheckedIn ? LogoutIcon : ClockIcon;
  const iconSize = 32;

  return (
    <View style={[styles.container, { backgroundColor: 'transparent' }]}>
      <GestureDetector gesture={gesture}>
        <Animated.View
          testID={testID}
          style={[
            styles.button,
            backgroundAnimatedStyle,
            buttonAnimatedStyle,
            shadowAnimatedStyle,
            disabled && styles.disabledButton,
          ]}
          accessible={!disabled}
          accessibilityRole="button"
          accessibilityLabel={buttonText}
          accessibilityState={{ disabled: disabled || loading, busy: loading }}
        >
          {/* Loading Overlay */}
          {loading && (
            <ActivityIndicator
              size="large"
              color="#FFFFFF"
              style={styles.loader}
            />
          )}

          {/* Button Content */}
          <Animated.View style={[styles.content, contentAnimatedStyle]}>
            {/* Icon */}
            <View style={styles.iconContainer}>
              <IconComponent color="#FFFFFF" size={iconSize} />
            </View>

            {/* Text */}
            <Text style={styles.buttonText}>{buttonText}</Text>
          </Animated.View>

          {/* Pulse ring effect when checked in */}
          {isCheckedIn && !loading && !shouldReduceMotion && (
            <Animated.View style={[styles.pulseRing, { borderColor: theme.success }]} />
          )}
        </Animated.View>
      </GestureDetector>

      {/* Info Section Below Button */}
      <View style={styles.infoSection}>
        {/* Time Display Row */}
        <View style={styles.timeRow}>
          <View style={styles.timeItem}>
            <Text style={[styles.timeLabel, { color: theme.mutedText }]}>
              Current Time
            </Text>
            <Text style={[styles.timeValue, { color: theme.text }]}>
              {currentTimeDisplay}
            </Text>
          </View>

          {parsedCheckInTime && (
            <View style={styles.timeItem}>
              <Text style={[styles.timeLabel, { color: theme.mutedText }]}>
                Checked In
              </Text>
              <Text style={[styles.timeValue, { color: theme.text }]}>
                {checkInDisplay}
              </Text>
            </View>
          )}

          <View style={styles.timeItem}>
            <Text style={[styles.timeLabel, { color: theme.mutedText }]}>
              Duration
            </Text>
            <Text style={[
              styles.timeValue, 
              { color: isCheckedIn ? theme.success : theme.text }
            ]}>
              {durationDisplay}h
            </Text>
          </View>
        </View>

        {/* Status Text */}
        <Text style={[styles.statusText, { color: theme.mutedText }]}>
          {subButtonText}
        </Text>
      </View>
    </View>
  );
};

// ============================================================================
// STYLES
// ============================================================================

const BUTTON_SIZE = 128;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowRadius: 12,
    elevation: 8,
    position: 'relative',
    overflow: 'visible',
  },
  disabledButton: {
    opacity: 0.6,
  },
  content: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: 6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  loader: {
    position: 'absolute',
  },
  pulseRing: {
    position: 'absolute',
    width: BUTTON_SIZE + 16,
    height: BUTTON_SIZE + 16,
    borderRadius: (BUTTON_SIZE + 16) / 2,
    borderWidth: 2,
    opacity: 0.4,
  },
  infoSection: {
    alignItems: 'center',
    marginTop: 20,
    paddingHorizontal: 20,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    maxWidth: 320,
    marginBottom: 12,
  },
  timeItem: {
    alignItems: 'center',
    minWidth: 80,
  },
  timeLabel: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  timeValue: {
    fontSize: 15,
    fontWeight: '700',
  },
  statusText: {
    fontSize: 13,
    textAlign: 'center',
  },
});

// ============================================================================
// EXPORTS
// ============================================================================

export default CheckInButton;
export { defaultColors, darkColors };
export type { ThemeColors };
