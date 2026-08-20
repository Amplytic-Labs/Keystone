import React, { useCallback, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  Extrapolation,
  runOnJS,
  reduceMotion,
  Easing,
} from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import { Haptics, ImpactFeedbackStyle } from 'expo-haptics';
import Svg, { Path, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

/** Badge types for challenge completion */
export type ChallengeBadge = 'bronze' | 'silver' | 'gold' | 'platinum';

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

/** ChallengeTracker component props */
export interface ChallengeTrackerProps {
  /** Challenge title */
  title: string;
  /** Optional description */
  description?: string;
  /** Icon or emoji to display */
  icon?: string;
  /** Current progress value */
  current: number;
  /** Target goal value */
  target: number;
  /** Unit label (e.g., 'steps', 'days') */
  unit?: string;
  /** Progress percentage (0-100) - if not provided, calculated from current/target */
  progress?: number;
  /** Custom accent color override */
  color?: string;
  /** Earned badge type */
  badge?: ChallengeBadge;
  /** Number of participants */
  participants?: number;
  /** Press callback */
  onPress?: () => void;
  /** Custom theme colors override */
  colors?: ThemeColors;
  /** Whether dark mode is active */
  isDarkMode?: boolean;
  /** Test ID for testing */
  testID?: string;
}

// ============================================================================
// BADGE CONFIGURATION
// ============================================================================

interface BadgeConfig {
  label: string;
  color: string;
  gradientStart: string;
  gradientEnd: string;
  icon: string;
}

const getBadgeConfig = (badge: ChallengeBadge): BadgeConfig => {
  switch (badge) {
    case 'platinum':
      return {
        label: 'Platinum',
        color: '#E5E4E2',
        gradientStart: '#F5F4F2',
        gradientEnd: '#C9C8C6',
        icon: '💎',
      };
    case 'gold':
      return {
        label: 'Gold',
        color: '#FFD700',
        gradientStart: '#FFE55C',
        gradientEnd: '#DAA520',
        icon: '🏆',
      };
    case 'silver':
      return {
        label: 'Silver',
        color: '#C0C0C0',
        gradientStart: '#E8E8E8',
        gradientEnd: '#A8A8A8',
        icon: '🥈',
      };
    case 'bronze':
    default:
      return {
        label: 'Bronze',
        color: '#CD7F32',
        gradientStart: '#E49B5C',
        gradientEnd: '#A66628',
        icon: '🥉',
      };
  }
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/** Format number with commas for display */
const formatNumber = (num: number): string => {
  return num.toLocaleString('en-US');
};

/** Calculate progress percentage from current and target */
const calculateProgress = (current: number, target: number): number => {
  if (target <= 0) return 0;
  return Math.min(100, Math.max(0, (current / target) * 100));
};

// ============================================================================
// ICON COMPONENTS
// ============================================================================

/** Trophy/Badge Icon Component */
const BadgeIcon: React.FC<{ 
  badge: ChallengeBadge; 
  size: number; 
  animatedScale: Animated.SharedValue<number>;
  animatedOpacity: Animated.SharedValue<number>;
}> = ({ badge, size, animatedScale, animatedOpacity }) => {
  const config = getBadgeConfig(badge);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: animatedScale.value }],
    opacity: animatedOpacity.value,
  }));

  return (
    <Animated.View style={animatedStyle}>
      <Svg width={size} height={size} viewBox="0 0 48 48">
        <Defs>
          <SvgLinearGradient id={`badgeGrad-${badge}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={config.gradientStart} />
            <Stop offset="100%" stopColor={config.gradientEnd} />
          </SvgLinearGradient>
        </Defs>
        
        {/* Trophy base */}
        <Path
          d="M14 18C14 11.373 19.373 6 26 6h0c6.627 0 12 5.373 12 12v4c0 6.627-5.373 12-12 12h0c-6.627 0-12-5.373-12-12v-4z"
          fill={`url(#badgeGrad-${badge})`}
          stroke={config.color}
          strokeWidth="1.5"
        />
        {/* Trophy handles */}
        <Path d="M14 14H8a4 4 0 000 8h6" stroke={config.color} strokeWidth="2" strokeLinecap="round" fill="none" />
        <Path d="M38 14h6a4 4 0 010 8h-6" stroke={config.color} strokeWidth="2" strokeLinecap="round" fill="none" />
        {/* Base */}
        <Path d="M22 34h8l-2 6h-4l-2-6z" fill={config.color} />
        <Path d="M18 40h16" stroke={config.color} strokeWidth="2.5" strokeLinecap="round" />
        {/* Star */}
        <Path 
          d="M26 13l2.09 4.24L33 18l-3.5 3.41L30.18 26 26 23.77 21.82 26 22.5 21.41 19 18l4.91-.76L26 13z" 
          fill="#FFFFFF" 
          stroke={config.color}
          strokeWidth="0.5"
        />
      </Svg>
    </Animated.View>
  );
};

/** Percentage Display Component */
const PercentageDisplay: React.FC<{
  progress: number;
  color: string;
  textColor: string;
}> = ({ progress, color, textColor }) => (
  <View style={styles.percentageContainer}>
    <Text style={[styles.percentageValue, { color: textColor }]}>
      {Math.round(progress)}%
    </Text>
    <View style={[styles.percentageBar, { backgroundColor: `${color}20` }]}>
      <View
        style={[
          styles.percentageFill,
          {
            backgroundColor: color,
            width: `${Math.min(100, progress)}%`,
          },
        ]}
      />
    </View>
  </View>
);

/** Shine/Glow Effect Component for near-complete challenges */
const ShineEffect: React.FC<{ visible: boolean; color: string }> = ({ visible, color }) => {
  const shineOpacity = useSharedValue(visible ? 1 : 0);

  useEffect(() => {
    if (visible) {
      shineOpacity.value = withTiming(1, { duration: 500 });
    }
  }, [visible]);

  const shineStyle = useAnimatedStyle(() => ({
    opacity: shineOpacity.value,
  }));

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.shineOverlay,
        shineStyle,
        { shadowColor: color },
      ]}
    >
      <View style={[styles.shineLine, { backgroundColor: `${color}60` }]} />
    </Animated.View>
  );
};

// Need to import this properly
const AnimatedView = Animated.View;

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * ChallengeTracker - Progress tracker for wellness challenges/goals.
 * 
 * Displays a challenge with visual progress indicator, optional badge rewards,
 * and participant count. Features smooth animations for progress changes
 * and badge achievements.
 * 
 * @example
 * ```tsx
 * <ChallengeTracker
 *   title="Daily Steps Challenge"
 *   icon="👟"
 *   current={7450}
 *   target={10000}
 *   unit="steps"
 *   badge="gold"
 *   participants={142}
 *   onPress={() => navigateToChallengeDetail()}
 * />
 * ```
 * 
 * @param props - ChallengeTracker properties
 * @returns React component
 */
const ChallengeTracker: React.FC<ChallengeTrackerProps> = ({
  title,
  description,
  icon = '🎯',
  current = 0,
  target = 100,
  unit = '',
  progress: progressProp,
  color: customColor,
  badge,
  participants,
  onPress,
  colors: customColors,
  isDarkMode = false,
  testID = 'challenge-tracker',
}) => {
  // Resolve theme colors
  const theme = customColors || (isDarkMode ? darkColors : defaultColors);
  
  // Animation values
  const scaleValue = useSharedValue(1);
  const progressWidth = useSharedValue(0);
  const badgeScale = useSharedValue(0);
  const badgeOpacity = useSharedValue(0);
  
  // Check reduced motion preference
  const shouldReduceMotion = reduceMotion;

  // Derived values
  const effectiveProgress = progressProp ?? calculateProgress(current, target);
  const clampedProgress = Math.min(100, Math.max(0, effectiveProgress));
  const accentColor = customColor || theme.primary;
  const hasBadge = !!badge;
  const isNearComplete = clampedProgress >= 90 && clampedProgress < 100;
  const isComplete = clampedProgress >= 100;

  // Determine progress bar color based on completion
  const progressColor = useMemo(() => {
    if (isComplete) return theme.success;
    if (isNearComplete) return theme.warning;
    return accentColor;
  }, [isComplete, isNearComplete, accentColor, theme.success, theme.warning]);

  // Animate progress on mount/change
  useEffect(() => {
    if (shouldReduceMotion) {
      progressWidth.value = clampedProgress;
    } else {
      progressWidth.value = withSpring(clampedProgress, {
        dampingRatio: 0.85,
        stiffness: 100,
        mass: 0.8,
      });
    }
  }, [clampedProgress, shouldReduceMotion]);

  // Animate badge appearance when achieved
  useEffect(() => {
    if (hasBadge) {
      if (shouldReduceMotion) {
        badgeScale.value = 1;
        badgeOpacity.value = 1;
      } else {
        // Small delay then animate in
        badgeScale.value = withTiming(0, { duration: 0 }); // Reset first
        badgeOpacity.value = withTiming(0, { duration: 0 });
        
        setTimeout(() => {
          badgeScale.value = withSpring(1, {
            dampingRatio: 0.6,
            stiffness: 200,
            mass: 0.5,
          });
          badgeOpacity.value = withTiming(1, { duration: 300 });
        }, 200);
      }
    }
  }, [hasBadge, shouldReduceMotion]);

  // Haptic feedback handler
  const triggerHaptic = useCallback(() => {
    Haptics.impactAsync(ImpactFeedbackStyle.Light).catch(() => {});
  }, []);

  // Handle press callback
  const handlePress = useCallback(() => {
    triggerHaptic();
    onPress?.();
  }, [triggerHaptic, onPress]);

  // Gesture configuration
  const gesture = Gesture.Tap()
    .onBegin(() => {
      if (!shouldReduceMotion) {
        scaleValue.value = withTiming(0.97, { duration: 150 });
      }
    })
    .onEnd(() => {
      runOnJS(handlePress)();
    })
    .onFinalize(() => {
      if (!shouldReduceMotion) {
        scaleValue.value = withSpring(1, {
          dampingRatio: 0.6,
          stiffness: 400,
        });
      }
    });

  // Animated styles
  const containerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleValue.value }],
  }));

  const progressBarAnimatedStyle = useAnimatedStyle(() => ({
    width: `${interpolate(
      progressWidth.value,
      [0, 100],
      [0, 100],
      Extrapolation.CLAMP
    )}%`,
  }));

  // Format display strings
  const progressDisplay = `${formatNumber(current)} / ${formatNumber(target)}${unit ? ` ${unit}` : ''}`;
  const participantDisplay = participants !== undefined ? `${formatNumber(participants)} participants` : null;

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        testID={testID}
        style={[
          styles.container,
          {
            backgroundColor: theme.card,
            borderColor: isComplete ? `${theme.success}40` : theme.border,
            shadowColor: theme.text,
          },
          containerAnimatedStyle,
        ]}
      >
        {/* Shine effect overlay for near-complete */}
        <ShineEffect visible={isNearComplete || isComplete} color={progressColor} />

        {/* Main Content Row */}
        <View style={styles.mainRow}>
          {/* Left: Icon */}
          <View
            style={[
              styles.iconContainer,
              {
                borderColor: isComplete 
                  ? theme.success 
                  : isNearComplete 
                    ? theme.warning 
                    : accentColor,
              },
            ]}
          >
            <Text style={styles.icon}>{icon}</Text>
            
            {/* Completion checkmark overlay */}
            {isComplete && (
              <View style={[styles.completeOverlay, { backgroundColor: theme.success }]}>
                <CheckIcon size={16} color="#FFFFFF" />
              </View>
            )}
          </View>

          {/* Middle: Info Section */}
          <View style={styles.infoSection} style={{ flex: 1, marginHorizontal: 14 }}>
            <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
              {title}
            </Text>
            
            {description && (
              <Text style={[styles.description, { color: theme.mutedText }]} numberOfLines={1}>
                {description}
              </Text>
            )}

            {/* Progress Text */}
            <Text style={[styles.progressText, { color: theme.mutedText }]}>
              {progressDisplay}
            </Text>

            {/* Progress Bar */}
            <View style={[styles.progressBar, { backgroundColor: theme.border }]}>
              <Animated.View
                style={[
                  styles.progressFill,
                  {
                    backgroundColor: progressColor,
                  },
                  progressBarAnimatedStyle,
                ]}
              />
              
              {/* Gradient overlay for visual depth */}
              <Animated.View
                style={[
                  styles.progressGradient,
                  {
                    width: `${Math.min(100, clampedProgress)}%`,
                  },
                  progressBarAnimatedStyle,
                ]}
                pointerEvents="none"
              />
            </View>
          </View>

          {/* Right: Badge or Percentage */}
          <View style={styles.rightSection}>
            {hasBadge ? (
              <BadgeIcon
                badge={badge!}
                size={48}
                animatedScale={badgeScale}
                animatedOpacity={badgeOpacity}
              />
            ) : (
              <PercentageDisplay
                progress={clampedProgress}
                color={progressColor}
                textColor={theme.text}
              />
            )}
          </View>
        </View>

        {/* Bottom: Participants row */}
        {participantDisplay && (
          <View style={styles.footerRow}>
            <ParticipantsIcon color={theme.mutedText} size={14} />
            <Text style={[styles.participantsText, { color: theme.mutedText }]}>
              {participantDisplay}
            </Text>
          </View>
        )}
      </Animated.View>
    </GestureDetector>
  );
};

// ============================================================================
// HELPER ICON COMPONENTS
// ============================================================================

const CheckIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M20 6L9 17L4 12" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const ParticipantsIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M9 11C11.2091 11 13 9.20914 13 7C13 4.79086 11.2091 3 9 3C6.79086 3 5 4.79086 5 7C5 9.20914 6.79086 11 9 11Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89318 18.7122 8.75608 18.1676 9.45769C17.623 10.1593 16.8604 10.6597 16 10.88" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    marginVertical: 8,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
    position: 'relative',
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  icon: {
    fontSize: 26,
  },
  completeOverlay: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  infoSection: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  description: {
    fontSize: 12,
    marginBottom: 6,
  },
  progressText: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    position: 'relative',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
    position: 'absolute',
    left: 0,
    top: 0,
  },
  progressGradient: {
    height: '100%',
    borderRadius: 4,
    position: 'absolute',
    left: 0,
    top: 0,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  rightSection: {
    marginLeft: 12,
    alignItems: 'center',
    minWidth: 52,
  },
  percentageContainer: {
    alignItems: 'center',
  },
  percentageValue: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  percentageBar: {
    width: 44,
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  percentageFill: {
    height: '100%',
    borderRadius: 2,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  participantsText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 6,
  },
  shineOverlay: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    borderRadius: 16,
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  shineLine: {
    position: 'absolute',
    top: 0,
    left: '-50%',
    right: '-50%',
    height: '100%',
    transform: [{ skewX: '-15deg' }],
  },
});

// ============================================================================
// EXPORTS
// ============================================================================

export default ChallengeTracker;
export { defaultColors, darkColors };
export type { ThemeColors, ChallengeBadge };
