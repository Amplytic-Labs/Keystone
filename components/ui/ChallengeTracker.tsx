import React, { useCallback, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring, withTiming, interpolate, Extrapolation, runOnJS, useReducedMotion, ReduceMotion, Easing,
} from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import { Haptics, ImpactFeedbackStyle } from 'expo-haptics';
import Svg, { Path, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import { useTheme } from '../../lib/theme';

export type ChallengeBadge = 'bronze' | 'silver' | 'gold' | 'platinum';

export interface ChallengeTrackerProps {
  title: string;
  description?: string;
  icon?: string;
  current: number;
  target: number;
  unit?: string;
  progress?: number;
  color?: string;
  badge?: ChallengeBadge;
  participants?: number;
  onPress?: () => void;
  testID?: string;
}

interface BadgeConfig {
  label: string; color: string; gradientStart: string; gradientEnd: string; icon: string;
}

const getBadgeConfig = (badge: ChallengeBadge): BadgeConfig => {
  switch (badge) {
    case 'platinum': return { label: 'Platinum', color: '#E5E4E2', gradientStart: '#F5F4F2', gradientEnd: '#C9C8C6', icon: '\u{1F48E}' };
    case 'gold': return { label: 'Gold', color: '#FFD700', gradientStart: '#FFE55C', gradientEnd: '#DAA520', icon: '\u{1F3C6}' };
    case 'silver': return { label: 'Silver', color: '#C0C0C0', gradientStart: '#E8E8E8', gradientEnd: '#A8A8A8', icon: '\u{1F948}' };
    default: return { label: 'Bronze', color: '#CD7F32', gradientStart: '#E49B5C', gradientEnd: '#A66628', icon: '\u{1F949}' };
  }
};

const formatNumber = (num: number): string => num.toLocaleString('en-US');
const calculateProgress = (current: number, target: number): number => { if (target <= 0) return 0; return Math.min(100, Math.max(0, (current / target) * 100)); };

const BadgeIcon: React.FC<{ badge: ChallengeBadge; size: number; animatedScale: SharedValue<number>; animatedOpacity: SharedValue<number> }> = ({ badge, size, animatedScale, animatedOpacity }) => {
  const config = getBadgeConfig(badge);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: animatedScale.value }], opacity: animatedOpacity.value }));
  return (
    <Animated.View style={animatedStyle}>
      <Svg width={size} height={size} viewBox="0 0 48 48">
        <Defs><SvgLinearGradient id={`badgeGrad-${badge}`} x1="0%" y1="0%" x2="100%" y2="100%"><Stop offset="0%" stopColor={config.gradientStart} /><Stop offset="100%" stopColor={config.gradientEnd} /></SvgLinearGradient></Defs>
        <Path d="M14 18C14 11.373 19.373 6 26 6h0c6.627 0 12 5.373 12 12v4c0 6.627-5.373 12-12 12h0c-6.627 0-12-5.373-12-12v-4z" fill={`url(#badgeGrad-${badge})`} stroke={config.color} strokeWidth="1.5" />
        <Path d="M14 14H8a4 4 0 000 8h6" stroke={config.color} strokeWidth="2" strokeLinecap="round" fill="none" />
        <Path d="M38 14h6a4 4 0 010 8h-6" stroke={config.color} strokeWidth="2" strokeLinecap="round" fill="none" />
        <Path d="M22 34h8l-2 6h-4l-2-6z" fill={config.color} />
        <Path d="M18 40h16" stroke={config.color} strokeWidth="2.5" strokeLinecap="round" />
        <Path d="M26 13l2.09 4.24L33 18l-3.5 3.41L30.18 26 26 23.77 21.82 26 22.5 21.41 19 18l4.91-.76L26 13z" fill="#FFFFFF" stroke={config.color} strokeWidth="0.5" />
      </Svg>
    </Animated.View>
  );
};

const PercentageDisplay: React.FC<{ progress: number; color: string; textColor: string }> = ({ progress, color, textColor }) => (
  <View style={styles.percentageContainer}>
    <Text style={[styles.percentageValue, { color: textColor }]}>{Math.round(progress)}%</Text>
    <View style={[styles.percentageBar, { backgroundColor: `${color}20` }]}>
      <View style={[styles.percentageFill, { backgroundColor: color, width: `${Math.min(100, progress)}%` }]} />
    </View>
  </View>
);

const ShineEffect: React.FC<{ visible: boolean; color: string }> = ({ visible, color }) => {
  const shineOpacity = useSharedValue(visible ? 1 : 0);
  useEffect(() => { if (visible) shineOpacity.value = withTiming(1, { duration: 500 }); }, [visible]);
  const shineStyle = useAnimatedStyle(() => ({ opacity: shineOpacity.value }));
  if (!visible) return null;
  return (<Animated.View style={[styles.shineOverlay, shineStyle, { shadowColor: color }]}><View style={[styles.shineLine, { backgroundColor: `${color}60` }]} /></Animated.View>);
};

const CheckIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Path d="M20 6L9 17L4 12" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></Svg>
);

const ParticipantsIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M9 11C11.2091 11 13 9.20914 13 7C13 4.79086 11.2091 3 9 3C6.79086 3 5 4.79086 5 7C5 9.20914 6.79086 11 9 11Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89318 18.7122 8.75608 18.1676 9.45769C17.623 10.1593 16.8604 10.6597 16 10.88" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const ChallengeTracker: React.FC<ChallengeTrackerProps> = ({
  title, description, icon = '\u{1F3AF}', current = 0, target = 100, unit = '', progress: progressProp, color: customColor, badge, participants, onPress, testID = 'challenge-tracker',
}) => {
  const { colors: theme } = useTheme();
  const scaleValue = useSharedValue(1);
  const progressWidth = useSharedValue(0);
  const badgeScale = useSharedValue(0);
  const badgeOpacity = useSharedValue(0);
  const reducedMotion = useReducedMotion();
  const shouldReduceMotion = reducedMotion !== ReduceMotion.Never;

  const effectiveProgress = progressProp ?? calculateProgress(current, target);
  const clampedProgress = Math.min(100, Math.max(0, effectiveProgress));
  const accentColor = customColor || theme.primary;
  const hasBadge = !!badge;
  const isNearComplete = clampedProgress >= 90 && clampedProgress < 100;
  const isComplete = clampedProgress >= 100;

  const progressColor = useMemo(() => {
    if (isComplete) return theme.success;
    if (isNearComplete) return theme.warning;
    return accentColor;
  }, [isComplete, isNearComplete, accentColor, theme.success, theme.warning]);

  useEffect(() => {
    if (shouldReduceMotion) { progressWidth.value = clampedProgress; }
    else progressWidth.value = withSpring(clampedProgress, { dampingRatio: 0.85, stiffness: 100, mass: 0.8 });
  }, [clampedProgress, shouldReduceMotion]);

  useEffect(() => {
    if (hasBadge) {
      if (shouldReduceMotion) { badgeScale.value = 1; badgeOpacity.value = 1; }
      else setTimeout(() => { badgeScale.value = withSpring(1, { dampingRatio: 0.6, stiffness: 200, mass: 0.5 }); badgeOpacity.value = withTiming(1, { duration: 300 }); }, 200);
    }
  }, [hasBadge, shouldReduceMotion]);

  const triggerHaptic = useCallback(() => { Haptics.impactAsync(ImpactFeedbackStyle.Light).catch(() => {}); }, []);
  const handlePress = useCallback(() => { triggerHaptic(); onPress?.(); }, [triggerHaptic, onPress]);

  const gesture = Gesture.Tap()
    .onBegin(() => { if (!shouldReduceMotion) scaleValue.value = withTiming(0.97, { duration: 150 }); })
    .onEnd(() => { runOnJS(handlePress)(); })
    .onFinalize(() => { if (!shouldReduceMotion) scaleValue.value = withSpring(1, { dampingRatio: 0.6, stiffness: 400 }); });

  const containerAnimatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scaleValue.value }] }));
  const progressBarAnimatedStyle = useAnimatedStyle(() => ({ width: `${interpolate(progressWidth.value, [0, 100], [0, 100], Extrapolation.CLAMP)}%` }));

  const progressDisplay = `${formatNumber(current)} / ${formatNumber(target)}${unit ? ` ${unit}` : ''}`;
  const participantDisplay = participants !== undefined ? `${formatNumber(participants)} participants` : null;

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View testID={testID} style={[styles.container, { backgroundColor: theme.card, borderColor: isComplete ? `${theme.success}40` : theme.border, shadowColor: theme.foreground }, containerAnimatedStyle]}>
        <ShineEffect visible={isNearComplete || isComplete} color={progressColor} />
        <View style={styles.mainRow}>
          <View style={[styles.iconContainer, { borderColor: isComplete ? theme.success : isNearComplete ? theme.warning : accentColor }]}>
            <Text style={styles.icon}>{icon}</Text>
            {isComplete && <View style={[styles.completeOverlay, { backgroundColor: theme.success }]}><CheckIcon size={16} color="#FFFFFF" /></View>}
          </View>
          <View style={[styles.infoSection, { flex: 1, marginHorizontal: 14 }]}>
            <Text style={[styles.title, { color: theme.foreground }]} numberOfLines={1}>{title}</Text>
            {description && <Text style={[styles.description, { color: theme.mutedForeground }]} numberOfLines={1}>{description}</Text>}
            <Text style={[styles.progressText, { color: theme.mutedForeground }]}>{progressDisplay}</Text>
            <View style={[styles.progressBar, { backgroundColor: theme.border }]}>
              <Animated.View style={[styles.progressFill, { backgroundColor: progressColor }, progressBarAnimatedStyle]} />
            </View>
          </View>
          <View style={styles.rightSection}>
            {hasBadge ? <BadgeIcon badge={badge!} size={48} animatedScale={badgeScale} animatedOpacity={badgeOpacity} /> : <PercentageDisplay progress={clampedProgress} color={progressColor} textColor={theme.foreground} />}
          </View>
        </View>
        {participantDisplay && (
          <View style={styles.footerRow}>
            <ParticipantsIcon color={theme.mutedForeground} size={14} />
            <Text style={[styles.participantsText, { color: theme.mutedForeground }]}>{participantDisplay}</Text>
          </View>
        )}
      </Animated.View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  container: { borderRadius: 16, padding: 16, marginVertical: 8, borderWidth: 1, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 3, overflow: 'hidden', position: 'relative' },
  mainRow: { flexDirection: 'row', alignItems: 'center' },
  iconContainer: { width: 56, height: 56, borderRadius: 16, borderWidth: 2, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.5)' },
  icon: { fontSize: 26 },
  completeOverlay: { position: 'absolute', bottom: -4, right: -4, width: 22, height: 22, borderRadius: 11, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#FFFFFF' },
  infoSection: { flex: 1, justifyContent: 'center' },
  title: { fontSize: 16, fontWeight: '700', marginBottom: 2 },
  description: { fontSize: 12, marginBottom: 6 },
  progressText: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  progressBar: { height: 8, borderRadius: 4, overflow: 'hidden', position: 'relative' },
  progressFill: { height: '100%', borderRadius: 4, position: 'absolute', left: 0, top: 0 },
  rightSection: { marginLeft: 12, alignItems: 'center', minWidth: 52 },
  percentageContainer: { alignItems: 'center' },
  percentageValue: { fontSize: 18, fontWeight: '700', marginBottom: 4 },
  percentageBar: { width: 44, height: 4, borderRadius: 2, overflow: 'hidden' },
  percentageFill: { height: '100%', borderRadius: 2 },
  footerRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(0,0,0,0.05)' },
  participantsText: { fontSize: 12, fontWeight: '500', marginLeft: 6 },
  shineOverlay: { ...StyleSheet.absoluteFillObject, overflow: 'hidden', borderRadius: 16, shadowOpacity: 0.3, shadowRadius: 12 },
  shineLine: { position: 'absolute', top: 0, left: '-50%', right: '-50%', height: '100%', transform: [{ skewX: '-15deg' }] },
});

export default ChallengeTracker;
export type { ChallengeBadge };
