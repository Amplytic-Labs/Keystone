import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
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
import Svg, {
  Circle,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
  Path,
  G,
} from 'react-native-svg';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

/** Risk trend direction */
export type RiskTrend = 'up' | 'down' | 'stable';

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

/** RiskScoreCard component props */
export interface RiskScoreCardProps {
  /** Employee name */
  name: string;
  /** Avatar URL or URI (optional) */
  avatar?: string;
  /** Job role/title */
  role: string;
  /** Department name */
  department?: string;
  /** Risk score value (0-100) */
  riskScore: number;
  /** Array of risk factor descriptions */
  riskFactors: string[];
  /** Trend direction for risk score */
  trend?: RiskTrend;
  /** Callback when card is pressed */
  onPress?: () => void;
  /** Custom theme colors override */
  colors?: ThemeColors;
  /** Whether dark mode is active */
  isDarkMode?: boolean;
  /** Test ID for testing */
  testID?: string;
}

// ============================================================================
// RISK LEVEL CONFIGURATION
// ============================================================================

interface RiskLevelConfig {
  label: string;
  color: string;
  bgColor: string;
  gaugeColor: string;
  gaugeBgColor: string;
}

const getRiskLevelConfig = (score: number, colors: ThemeColors): RiskLevelConfig => {
  if (score >= 70) {
    return {
      label: 'High Risk',
      color: colors.danger,
      bgColor: `${colors.danger}15`,
      gaugeColor: colors.danger,
      gaugeBgColor: `${colors.danger}20`,
    };
  }
  if (score >= 40) {
    return {
      label: 'Medium Risk',
      color: colors.warning,
      bgColor: `${colors.warning}15`,
      gaugeColor: colors.warning,
      gaugeBgColor: `${colors.warning}20`,
    };
  }
  return {
    label: 'Low Risk',
    color: colors.success,
    bgColor: `${colors.success}15`,
    gaugeColor: colors.success,
    gaugeBgColor: `${colors.success}20`,
  };
};

const getTrendColor = (trend: RiskTrend, colors: ThemeColors): string => {
  switch (trend) {
    case 'up':
      return colors.danger; // Red - getting worse
    case 'down':
      return colors.success; // Green - improving
    case 'stable':
      return colors.mutedText; // Gray - no change
    default:
      return colors.mutedText;
  }
};

// ============================================================================
// CIRCULAR GAUGE COMPONENT
// ============================================================================

interface CircularGaugeProps {
  score: number;
  size: number;
  strokeWidth: number;
  color: string;
  backgroundColor: string;
  textColor: string;
  animatedValue: Animated.SharedValue<number>;
}

const CircularGauge: React.FC<CircularGaugeProps> = ({
  score,
  size,
  strokeWidth,
  color,
  backgroundColor,
  textColor,
  animatedValue,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  // Animated stroke dash offset
  const gaugeAnimatedStyle = useAnimatedStyle(() => {
    const progress = animatedValue.value / 100;
    return {
      strokeDashoffset: interpolate(
        progress,
        [0, 1],
        [circumference, 0],
        Extrapolation.CLAMP
      ),
    };
  });

  return (
    <Svg width={size} height={size}>
      <Defs>
        <SvgLinearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={color} stopOpacity="1" />
          <Stop offset="100%" stopColor={color} stopOpacity="0.7" />
        </SvgLinearGradient>
      </Defs>
      
      {/* Background circle */}
      <Circle
        cx={center}
        cy={center}
        r={radius}
        fill="none"
        stroke={backgroundColor}
        strokeWidth={strokeWidth}
      />
      
      {/* Progress circle */}
      <AnimatedCircle
        cx={center}
        cy={center}
        r={radius}
        fill="none"
        stroke="url(#gaugeGradient)"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        rotation="-90"
        origin={`${center}, ${center}`}
        strokeDasharray={circumference}
        style={gaugeAnimatedStyle}
      />
      
      {/* Score text */}
      <Svg.Text
        x={center}
        y={center + 6}
        fontSize={size * 0.28}
        fontWeight="700"
        fill={textColor}
        textAnchor="middle"
      >
        {Math.round(score)}
      </Svg.Text>
    </Svg>
  );
};

// Animated Circle wrapper
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// ============================================================================
// TREND ICON COMPONENT
// ============================================================================

const TrendIcon: React.FC<{ trend: RiskTrend; color: string; size?: number }> = ({
  trend,
  color,
  size = 24,
}) => {
  switch (trend) {
    case 'up':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M12 19V5M5 12L12 5L19 12" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );
    case 'down':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M12 5V19M5 12L12 19L19 12" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );
    case 'stable':
    default:
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M5 12H19" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
        </Svg>
      );
  }
};

// ============================================================================
// AVATAR COMPONENT
// ============================================================================

const Avatar: React.FC<{
  uri?: string;
  name: string;
  size: number;
  colors: ThemeColors;
}> = ({ uri, name, size, colors }) => {
  // Get initials from name
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  if (uri) {
    // In a real app, you'd use Image/FastImage here
    // For now, show initials as fallback
    return (
      <View
        style={[
          styles.avatarContainer,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: colors.primary,
          },
        ]}
      >
        <Text style={[styles.avatarInitials, { fontSize: size * 0.38 }]}>
          {initials}
        </Text>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.avatarContainer,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: colors.primary,
        },
      ]}
    >
      <Text style={[styles.avatarInitials, { fontSize: size * 0.38 }]}>
        {initials}
      </Text>
    </View>
  );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * RiskScoreCard - At-risk employee indicator with risk factors.
 * 
 * Displays an employee's risk assessment with a circular gauge visualization,
 * trend indicator, and scrollable list of contributing risk factors.
 * Features press feedback animations and haptic interaction.
 * 
 * @example
 * ```tsx
 * <RiskScoreCard
 *   name="John Smith"
 *   role="Senior Developer"
 *   department="Engineering"
 *   riskScore={72}
 *   riskFactors={['Low engagement', 'Missed deadlines', 'High absenteeism']}
 *   trend="up"
 *   onPress={() => navigateToEmployeeDetail()}
 * />
 * ```
 * 
 * @param props - RiskScoreCard properties
 * @returns React component
 */
const RiskScoreCard: React.FC<RiskScoreCardProps> = ({
  name,
  avatar,
  role,
  department,
  riskScore = 0,
  riskFactors = [],
  trend = 'stable',
  onPress,
  colors: customColors,
  isDarkMode = false,
  testID = 'risk-score-card',
}) => {
  // Resolve theme colors
  const theme = customColors || (isDarkMode ? darkColors : defaultColors);
  
  // Animation values
  const scaleValue = useSharedValue(1);
  const animatedScore = useSharedValue(0);
  
  // Check reduced motion preference
  const shouldReduceMotion = reduceMotion;

  // Derived values
  const clampedScore = Math.min(100, Math.max(0, riskScore));
  const riskConfig = getRiskLevelConfig(clampedScore, theme);
  const trendColor = getTrendColor(trend, theme);

  // Animate score on mount
  useEffect(() => {
    if (shouldReduceMotion) {
      animatedScore.value = clampedScore;
    } else {
      animatedScore.value = withSpring(clampedScore, {
        dampingRatio: 0.8,
        stiffness: 80,
        mass: 1,
      });
    }
  }, [clampedScore, shouldReduceMotion]);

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
        scaleValue.value = withTiming(0.97, { duration: 100 });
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
  const cardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleValue.value }],
  }));

  // High risk tint effect
  const isHighRisk = clampedScore >= 70;
  const cardBackgroundColor = isHighRisk 
    ? `${theme.danger}08` 
    : theme.card;

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        testID={testID}
        style={[
          styles.container,
          {
            backgroundColor: cardBackgroundColor,
            borderColor: isHighRisk ? `${theme.danger}30` : theme.border,
            shadowColor: theme.text,
          },
          cardAnimatedStyle,
        ]}
      >
        {/* Main Content Row */}
        <View style={styles.mainRow}>
          {/* Avatar */}
          <Avatar uri={avatar} name={name} size={52} colors={theme} />

          {/* Info Section */}
          <View style={styles.infoSection}>
            <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>
              {name}
            </Text>
            <Text style={[styles.role, { color: theme.mutedText }]} numberOfLines={1}>
              {role}
            </Text>
            {department && (
              <Text style={[styles.department, { color: theme.mutedText }]} numberOfLines={1}>
                {department}
              </Text>
            )}
          </View>

          {/* Score Gauge */}
          <View style={styles.scoreSection}>
            <CircularGauge
              score={clampedScore}
              size={64}
              strokeWidth={6}
              color={riskConfig.gaugeColor}
              backgroundColor={riskConfig.gaugeBgColor}
              textColor={theme.text}
              animatedValue={animatedScore}
            />
            
            {/* Trend Indicator */}
            <View style={styles.trendContainer}>
              <TrendIcon trend={trend} color={trendColor} size={16} />
            </View>
          </View>
        </View>

        {/* Risk Level Badge */}
        <View style={[styles.riskBadge, { backgroundColor: riskConfig.bgColor }]}>
          <View style={[styles.riskDot, { backgroundColor: riskConfig.color }]} />
          <Text style={[styles.riskLabel, { color: riskConfig.color }]}>
            {riskConfig.label}
          </Text>
        </View>

        {/* Risk Factors */}
        {riskFactors.length > 0 && (
          <View style={styles.factorsSection}>
            <Text style={[styles.factorsTitle, { color: theme.mutedText }]}>
              Risk Factors
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.factorsScrollContent}
            >
              {riskFactors.map((factor, index) => (
                <View
                  key={`factor-${index}`}
                  style={[
                    styles.factorChip,
                    { 
                      backgroundColor: isHighRisk ? `${theme.danger}10` : theme.surface,
                      borderColor: isHighRisk ? `${theme.danger}25` : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.factorText,
                      { color: isHighRisk ? theme.danger : theme.text },
                    ]}
                    numberOfLines={1}
                  >
                    {factor}
                  </Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}
      </Animated.View>
    </GestureDetector>
  );
};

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
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  avatarContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  avatarInitials: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  infoSection: {
    flex: 1,
    marginRight: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  role: {
    fontSize: 13,
    marginBottom: 1,
  },
  department: {
    fontSize: 12,
  },
  scoreSection: {
    alignItems: 'center',
  },
  trendContainer: {
    marginTop: 4,
    padding: 4,
  },
  riskBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 14,
  },
  riskDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  riskLabel: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  factorsSection: {
    marginTop: 4,
  },
  factorsTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  factorsScrollContent: {
    paddingRight: 8,
  },
  factorChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  factorText: {
    fontSize: 13,
    fontWeight: '500',
    maxWidth: 140,
  },
});

// ============================================================================
// EXPORTS
// ============================================================================

export default RiskScoreCard;
export { defaultColors, darkColors };
export type { ThemeColors, RiskTrend };
