import React, { useCallback, useEffect, useReducer } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Dimensions,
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
} from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import { Haptics, ImpactFeedbackStyle } from 'expo-haptics';
import Svg, { Circle, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

/** Goal status types for visual indication */
export type GoalStatus = 'on-track' | 'at-risk' | 'behind' | 'completed';

/** Key result item structure */
export interface KeyResult {
  /** Title of the key result */
  title: string;
  /** Progress percentage (0-100) */
  progress: number;
  /** Owner name or identifier */
  owner?: string;
}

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

/** GoalCard component props */
export interface GoalCardProps {
  /** Goal title (required) */
  title: string;
  /** Optional description text */
  description?: string;
  /** Progress percentage (0-100) */
  progress: number;
  /** Current status of the goal */
  status: GoalStatus;
  /** Array of key results to show when expanded */
  keyResults?: KeyResult[];
  /** Optional due date string */
  dueDate?: string;
  /** Callback when card is pressed */
  onPress?: (expanded: boolean) => void;
  /** Controlled expanded state (optional - component manages internally if not provided) */
  expanded?: boolean;
  /** Custom theme colors override */
  colors?: ThemeColors;
  /** Whether dark mode is active */
  isDarkMode?: boolean;
  /** Test ID for testing */
  testID?: string;
}

// ============================================================================
// STATUS CONFIGURATION
// ============================================================================

interface StatusConfig {
  label: string;
  color: string;
  bgColor: string;
}

const getStatusConfig = (status: GoalStatus, colors: ThemeColors): StatusConfig => {
  switch (status) {
    case 'on-track':
      return { label: 'On Track', color: colors.success, bgColor: `${colors.success}20` };
    case 'at-risk':
      return { label: 'At Risk', color: colors.warning, bgColor: `${colors.warning}20` };
    case 'behind':
      return { label: 'Behind', color: colors.danger, bgColor: `${colors.danger}20` };
    case 'completed':
      return { label: 'Completed', color: colors.info, bgColor: `${colors.info}20` };
    default:
      return { label: 'Unknown', color: colors.mutedText, bgColor: `${colors.mutedText}20` };
  }
};

const getProgressColor = (status: GoalStatus, colors: ThemeColors): string => {
  switch (status) {
    case 'on-track':
      return colors.success;
    case 'at-risk':
      return colors.warning;
    case 'behind':
      return colors.danger;
    case 'completed':
      return colors.primary;
    default:
      return colors.mutedText;
  }
};

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * GoalCard - Expandable goal card component for OKR/performance tracking.
 * 
 * Displays a goal with progress indicator, status badge, and expandable key results.
 * Features smooth spring animations and haptic feedback on interaction.
 * 
 * @example
 * ```tsx
 * <GoalCard
 *   title="Q4 Revenue Target"
 *   description="Achieve $1M in quarterly revenue"
 *   progress={75}
 *   status="on-track"
 *   keyResults={[
 *     { title: "Enterprise Sales", progress: 80, owner: "John D." },
 *     { title: "SMB Growth", progress: 65, owner: "Sarah M." },
 *   ]}
 *   dueDate="2024-12-31"
 * />
 * ```
 * 
 * @param props - GoalCard properties
 * @returns React component
 */
const GoalCard: React.FC<GoalCardProps> = ({
  title,
  description,
  progress = 0,
  status = 'on-track',
  keyResults,
  dueDate,
  onPress,
  expanded: controlledExpanded,
  colors: customColors,
  isDarkMode = false,
  testID = 'goal-card',
}) => {
  // Resolve theme colors
  const theme = customColors || (isDarkMode ? darkColors : defaultColors);
  
  // Internal state for uncontrolled mode
  const [isExpandedInternal, toggleExpanded] = useReducer((prev: boolean) => !prev, false);
  const isExpanded = controlledExpanded !== undefined ? controlledExpanded : isExpandedInternal;

  // Animation values
  const scaleValue = useSharedValue(1);
  const expandProgress = useSharedValue(isExpanded ? 1 : 0);
  const chevronRotation = useSharedValue(isExpanded ? 180 : 0);
  const contentHeight = useSharedValue(0);

  // Check reduced motion preference
  const shouldReduceMotion = reduceMotion;

  // Update animation values when controlled prop changes
  useEffect(() => {
    const targetExpand = isExpanded ? 1 : 0;
    const targetRotation = isExpanded ? 180 : 0;
    
    if (shouldReduceMotion) {
      expandProgress.value = targetExpand;
      chevronRotation.value = targetRotation;
    } else {
      expandProgress.value = withSpring(targetExpand, {
        dampingRatio: 0.9,
        stiffness: 100,
        mass: 1,
      });
      chevronRotation.value = withSpring(targetRotation, {
        dampingRatio: 0.8,
        stiffness: 120,
      });
    }
  }, [isExpanded, shouldReduceMotion]);

  // Haptic feedback handler
  const triggerHaptic = useCallback(() => {
    Haptics.impactAsync(ImpactFeedbackStyle.Light).catch(() => {});
  }, []);

  // Press handler
  const handlePress = useCallback(() => {
    triggerHaptic();
    
    if (controlledExpanded === undefined) {
      toggleExpanded();
    }
    
    onPress?.(!isExpanded);
  }, [triggerHaptic, onPress, isExpanded, controlledExpanded]);

  // Gesture configuration
  const gesture = Gesture.Tap()
    .onBegin(() => {
      if (!shouldReduceMotion) {
        scaleValue.value = withTiming(0.98, { duration: 100 });
      }
    })
    .onEnd(() => {
      if (!shouldReduceMotion) {
        scaleValue.value = withSpring(1, {
          dampingRatio: 0.6,
          stiffness: 400,
        });
      }
      runOnJS(handlePress)();
    })
    .onFinalize(() => {
      if (!shouldReduceMotion) {
        scaleValue.value = withSpring(1);
      }
    });

  // Animated styles
  const cardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleValue.value }],
  }));

  const chevronAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${chevronRotation.value}deg` }],
  }));

  const expandAnimatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      expandProgress.value,
      [0, 0.3, 1],
      [0, 0, 1],
      Extrapolation.CLAMP
    ),
    maxHeight: interpolate(
      expandProgress.value,
      [0, 1],
      [0, 500],
      Extrapolation.CLAMP
    ),
  }));

  // Derived values
  const statusConfig = getStatusConfig(status, theme);
  const progressColor = getProgressColor(status, theme);
  const hasKeyResults = keyResults && keyResults.length > 0;
  const clampedProgress = Math.min(100, Math.max(0, progress));

  // Format due date
  const formattedDueDate = dueDate 
    ? new Date(dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : null;

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        testID={testID}
        style={[
          styles.container,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
            shadowColor: theme.text,
          },
          cardAnimatedStyle,
        ]}
      >
        {/* Header Section */}
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text
              style={[styles.title, { color: theme.text }]}
              numberOfLines={2}
            >
              {title}
            </Text>
            {/* Status Badge */}
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: statusConfig.bgColor },
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: statusConfig.color },
                ]}
              />
              <Text
                style={[styles.statusLabel, { color: statusConfig.color }]}
              >
                {statusConfig.label}
              </Text>
            </View>
          </View>

          {/* Chevron Icon */}
          <Animated.View style={chevronAnimatedStyle}>
            <ChevronIcon color={theme.mutedText} size={20} />
          </Animated.View>
        </View>

        {/* Description */}
        {description && (
          <Text
            style={[styles.description, { color: theme.mutedText }]}
            numberOfLines={isExpanded ? undefined : 2}
          >
            {description}
          </Text>
        )}

        {/* Progress Bar */}
        <View style={styles.progressSection}>
          <View style={styles.progressInfo}>
            <Text style={[styles.progressLabel, { color: theme.mutedText }]}>
              Progress
            </Text>
            <Text style={[styles.progressValue, { color: theme.text }]}>
              {Math.round(clampedProgress)}%
            </Text>
          </View>
          <View style={[styles.progressBar, { backgroundColor: theme.border }]}>
            <Animated.View
              style={[
                styles.progressFill,
                {
                  backgroundColor: progressColor,
                  width: shouldReduceMotion 
                    ? `${clampedProgress}%`
                    : undefined,
                },
              ]}
            >
              {!shouldReduceMotion && (
                <Animated.View
                  style={{
                    width: `${clampedProgress}%`,
                    height: '100%',
                    backgroundColor: progressColor,
                  }}
                />
              )}
            </Animated.View>
          </View>
        </View>

        {/* Due Date */}
        {formattedDueDate && (
          <View style={styles.dueDateRow}>
            <Text style={[styles.dueDateLabel, { color: theme.mutedText }]}>
              Due: {formattedDueDate}
            </Text>
          </View>
        )}

        {/* Expanded Content - Key Results */}
        {hasKeyResults && (
          <Animated.View style={[styles.expandedContent, expandAnimatedStyle]}>
            <View style={styles.divider} style={{ backgroundColor: theme.border }} />
            <Text style={[styles.keyResultsTitle, { color: theme.text }]}>
              Key Results ({keyResults!.length})
            </Text>
            
            {keyResults!.map((kr, index) => (
              <View key={`kr-${index}`} style={styles.keyResultItem}>
                <View style={styles.krHeader}>
                  <Text
                    style={[styles.krTitle, { color: theme.text }]}
                    numberOfLines={1}
                  >
                    {kr.title}
                  </Text>
                  {kr.owner && (
                    <Text style={[styles.krOwner, { color: theme.mutedText }]}>
                      {kr.owner}
                    </Text>
                  )}
                </View>
                <View style={[styles.krProgressBar, { backgroundColor: theme.border }]}>
                  <View
                    style={[
                      styles.krProgressFill,
                      {
                        width: `${Math.min(100, Math.max(0, kr.progress))}%`,
                        backgroundColor: kr.progress >= 100 
                          ? theme.success 
                          : kr.progress >= 50 
                            ? theme.primary 
                            : theme.warning,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.krProgress, { color: theme.mutedText }]}>
                  {Math.round(kr.progress)}%
                </Text>
              </View>
            ))}
          </Animated.View>
        )}
      </Animated.View>
    </GestureDetector>
  );
};

// ============================================================================
// CHEVRON ICON COMPONENT
// ============================================================================

const ChevronIcon: React.FC<{ color: string; size: number }> = ({ color, size }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M6 9L12 15L18 9"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// Simple SVG Path component
const Path: React.FC<{
  d: string;
  stroke: string;
  strokeWidth: number;
  strokeLinecap?: 'round' | 'butt' | 'square';
  strokeLinejoin?: 'round' | 'miter' | 'bevel';
}> = ({ d, stroke, strokeWidth, strokeLinecap = 'round', strokeLinejoin = 'round' }) => (
  <Svg.Path
    d={d}
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap={strokeLinecap}
    strokeLinejoin={strokeLinejoin}
    fill="none"
  />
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
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleContainer: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 22,
    marginBottom: 8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  progressSection: {
    marginBottom: 12,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  progressValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
    overflow: 'hidden',
  },
  dueDateRow: {
    marginBottom: 8,
  },
  dueDateLabel: {
    fontSize: 13,
  },
  expandedContent: {
    overflow: 'hidden',
    marginTop: 16,
    paddingTop: 16,
  },
  divider: {
    height: 1,
    marginBottom: 16,
  },
  keyResultsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  keyResultItem: {
    marginBottom: 16,
  },
  krHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  krTitle: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
    marginRight: 8,
  },
  krOwner: {
    fontSize: 12,
  },
  krProgressBar: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 4,
  },
  krProgressFill: {
    height: '100%',
    borderRadius: 3,
  },
  krProgress: {
    fontSize: 12,
    textAlign: 'right',
  },
});

// ============================================================================
// EXPORTS
// ============================================================================

export default GoalCard;
export { defaultColors, darkColors };
export type { ThemeColors, KeyResult };
