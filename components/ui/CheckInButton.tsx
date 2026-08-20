import React, { useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring, withTiming, withRepeat, withSequence, interpolate, Extrapolation, runOnJS, useReducedMotion, ReduceMotion, Easing, cancelAnimation,
} from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import { Haptics, ImpactFeedbackStyle, NotificationFeedbackType } from 'expo-haptics';
import Svg, { Path, Circle as SvgCircle } from 'react-native-svg';
import { useTheme } from '../../lib/theme';

export interface CheckInButtonProps {
  isCheckedIn: boolean;
  checkInTime?: string | Date;
  checkOutTime?: string | Date;
  totalHours?: number;
  onToggle: () => void;
  loading?: boolean;
  disabled?: boolean;
  testID?: string;
}

const formatTime = (date: Date): string => date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
const formatHours = (hours: number): string => { const h = Math.floor(hours); const m = Math.round((hours - h) * 60); return `${h}:${m.toString().padStart(2, '0')}`; };
const calculateDuration = (start: Date, end?: Date): number => ((end || new Date()).getTime() - start.getTime()) / (1000 * 60 * 60);

const ClockIcon: React.FC<{ color: string; size: number }> = ({ color, size }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <SvgCircle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" />
    <Path d="M12 6V12L16 14" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const CheckIcon: React.FC<{ color: string; size: number }> = ({ color, size }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M20 6L9 17L4 12" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const LogoutIcon: React.FC<{ color: string; size: number }> = ({ color, size }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M16 17l5-5-5-5" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M21 12H9" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const CheckInButton: React.FC<CheckInButtonProps> = ({
  isCheckedIn, checkInTime, checkOutTime, totalHours, onToggle, loading = false, disabled = false, testID = 'check-in-button',
}) => {
  const { colors: theme } = useTheme();
  const scaleValue = useSharedValue(1);
  const pressScaleValue = useSharedValue(1);
  const backgroundColor = useSharedValue(isCheckedIn ? 1 : 0);
  const pulseScale = useSharedValue(1);
  const contentOpacity = useSharedValue(1);
  const reducedMotion = useReducedMotion();
  const shouldReduceMotion = reducedMotion !== ReduceMotion.Never;

  const currentColor = isCheckedIn ? theme.success : theme.primary;
  const buttonText = isCheckedIn ? 'CHECK OUT' : 'CHECK IN';
  const subButtonText = isCheckedIn ? 'Tap to check out' : 'Tap to check in';

  const parsedCheckInTime = checkInTime ? (checkInTime instanceof Date ? checkInTime : new Date(checkInTime)) : null;
  const currentTimeDisplay = formatTime(new Date());
  const checkInDisplay = parsedCheckInTime ? formatTime(parsedCheckInTime) : '--:--';
  const durationDisplay = totalHours !== undefined ? formatHours(totalHours) : parsedCheckInTime ? formatHours(calculateDuration(parsedCheckInTime)) : '0:00';

  useEffect(() => {
    const targetBg = isCheckedIn ? 1 : 0;
    if (shouldReduceMotion) backgroundColor.value = targetBg;
    else backgroundColor.value = withSpring(targetBg, { dampingRatio: 0.7, stiffness: 150, mass: 0.8 });
  }, [isCheckedIn, shouldReduceMotion]);

  useEffect(() => {
    if (isCheckedIn && !loading && !shouldReduceMotion) {
      pulseScale.value = withRepeat(withSequence(withTiming(1.05, { duration: 800 }), withTiming(1.0, { duration: 800 })), -1, true);
    } else { cancelAnimation(pulseScale); pulseScale.value = withSpring(1, { dampingRatio: 0.8, stiffness: 200 }); }
  }, [isCheckedIn, loading, shouldReduceMotion]);

  useEffect(() => {
    if (shouldReduceMotion) contentOpacity.value = loading ? 0.5 : 1;
    else contentOpacity.value = withTiming(loading ? 0.5 : 1, { duration: 200 });
  }, [loading, shouldReduceMotion]);

  const triggerCheckInHaptic = useCallback(() => { Haptics.notificationAsync(NotificationFeedbackType.Success).catch(() => {}); }, []);
  const triggerCheckOutHaptic = useCallback(() => { Haptics.notificationAsync(NotificationFeedbackType.Warning).catch(() => {}); }, []);
  const triggerPressHaptic = useCallback(() => { Haptics.impactAsync(ImpactFeedbackStyle.Medium).catch(() => {}); }, []);

  const handleToggle = useCallback(() => {
    if (disabled || loading) return;
    if (!isCheckedIn) triggerCheckInHaptic(); else triggerCheckOutHaptic();
    onToggle();
  }, [disabled, loading, isCheckedIn, onToggle, triggerCheckInHaptic, triggerCheckOutHaptic]);

  const gesture = Gesture.Tap()
    .enabled(!disabled && !loading)
    .onBegin(() => { if (!shouldReduceMotion) { pressScaleValue.value = withTiming(0.95, { duration: 100 }); triggerPressHaptic(); }})
    .onEnd(() => { runOnJS(handleToggle)(); })
    .onFinalize(() => { if (!shouldReduceMotion) pressScaleValue.value = withSpring(1, { dampingRatio: 0.6, stiffness: 400 }); });

  const buttonAnimatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scaleValue.value }, { scale: pressScaleValue.value }, { scale: pulseScale.value }] }));
  const backgroundAnimatedStyle = useAnimatedStyle(() => {
    const r = interpolate(backgroundColor.value, [0, 1], [255, 34], Extrapolation.CLAMP);
    const g = interpolate(backgroundColor.value, [0, 1], [90, 197], Extrapolation.CLAMP);
    const b = interpolate(backgroundColor.value, [0, 1], [31, 94], Extrapolation.CLAMP);
    return { backgroundColor: `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})` };
  });
  const contentAnimatedStyle = useAnimatedStyle(() => ({ opacity: contentOpacity.value }));
  const shadowAnimatedStyle = useAnimatedStyle(() => ({
    shadowOpacity: interpolate(backgroundColor.value, [0, 1], [0.35, 0.45], Extrapolation.CLAMP),
    shadowOffset: { width: 0, height: interpolate(backgroundColor.value, [0, 1], [4, 6], Extrapolation.CLAMP) },
  }));

  const IconComponent = isCheckedIn ? LogoutIcon : ClockIcon;
  const iconSize = 32;

  return (
    <View style={[styles.container, { backgroundColor: 'transparent' }]}>
      <GestureDetector gesture={gesture}>
        <Animated.View testID={testID} style={[styles.button, backgroundAnimatedStyle, buttonAnimatedStyle, shadowAnimatedStyle, disabled && styles.disabledButton]} accessible={!disabled} accessibilityRole="button" accessibilityLabel={buttonText} accessibilityState={{ disabled: disabled || loading, busy: loading }}>
          {loading && <ActivityIndicator size="large" color="#FFFFFF" style={styles.loader} />}
          <Animated.View style={[styles.content, contentAnimatedStyle]}>
            <View style={styles.iconContainer}><IconComponent color="#FFFFFF" size={iconSize} /></View>
            <Text style={styles.buttonText}>{buttonText}</Text>
          </Animated.View>
          {isCheckedIn && !loading && !shouldReduceMotion && <Animated.View style={[styles.pulseRing, { borderColor: theme.success }]} />}
        </Animated.View>
      </GestureDetector>
      <View style={styles.infoSection}>
        <View style={styles.timeRow}>
          <View style={styles.timeItem}>
            <Text style={[styles.timeLabel, { color: theme.mutedForeground }]}>Current Time</Text>
            <Text style={[styles.timeValue, { color: theme.foreground }]}>{currentTimeDisplay}</Text>
          </View>
          {parsedCheckInTime && (
            <View style={styles.timeItem}>
              <Text style={[styles.timeLabel, { color: theme.mutedForeground }]}>Checked In</Text>
              <Text style={[styles.timeValue, { color: theme.foreground }]}>{checkInDisplay}</Text>
            </View>
          )}
          <View style={styles.timeItem}>
            <Text style={[styles.timeLabel, { color: theme.mutedForeground }]}>Duration</Text>
            <Text style={[styles.timeValue, { color: isCheckedIn ? theme.success : theme.foreground }]}>{durationDisplay}h</Text>
          </View>
        </View>
        <Text style={[styles.statusText, { color: theme.mutedForeground }]}>{subButtonText}</Text>
      </View>
    </View>
  );
};

const BUTTON_SIZE = 128;
const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingVertical: 20 },
  button: { width: BUTTON_SIZE, height: BUTTON_SIZE, borderRadius: BUTTON_SIZE / 2, justifyContent: 'center', alignItems: 'center', shadowColor: '#000000', shadowRadius: 12, elevation: 8, position: 'relative', overflow: 'visible' },
  disabledButton: { opacity: 0.6 },
  content: { justifyContent: 'center', alignItems: 'center' },
  iconContainer: { marginBottom: 6 },
  buttonText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700', letterSpacing: 0.8 },
  loader: { position: 'absolute' },
  pulseRing: { position: 'absolute', width: BUTTON_SIZE + 16, height: BUTTON_SIZE + 16, borderRadius: (BUTTON_SIZE + 16) / 2, borderWidth: 2, opacity: 0.4 },
  infoSection: { alignItems: 'center', marginTop: 20, paddingHorizontal: 20 },
  timeRow: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', maxWidth: 320, marginBottom: 12 },
  timeItem: { alignItems: 'center', minWidth: 80 },
  timeLabel: { fontSize: 11, fontWeight: '500', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  timeValue: { fontSize: 15, fontWeight: '700' },
  statusText: { fontSize: 13, textAlign: 'center' },
});

export default CheckInButton;
