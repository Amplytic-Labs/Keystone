import React, { useCallback, useEffect, useReducer } from 'react';
import {
  View,
  Text,
  Pressable,
  Dimensions,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
  Extrapolation,
  runOnJS,
  useReducedMotion,
  ReduceMotion,
} from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import { Haptics, ImpactFeedbackStyle } from 'expo-haptics';
import Svg, { Circle, Defs, LinearGradient as SvgLinearGradient, Path, Stop } from 'react-native-svg';
import { useTheme } from '../../lib/theme';

export type GoalStatus = 'on-track' | 'at-risk' | 'behind' | 'completed';

export interface KeyResult {
  title: string;
  progress: number;
  owner?: string;
}

export interface GoalCardProps {
  title: string;
  description?: string;
  progress: number;
  status: GoalStatus;
  keyResults?: KeyResult[];
  dueDate?: string;
  onPress?: (expanded: boolean) => void;
  expanded?: boolean;
  testID?: string;
}

interface StatusConfig {
  label: string;
  color: string;
  bgColor: string;
}

const getStatusConfig = (status: GoalStatus, colors: any): StatusConfig => {
  switch (status) {
    case 'on-track':
      return { label: 'On Track', color: colors.success, bgColor: `${colors.success}20` };
    case 'at-risk':
      return { label: 'At Risk', color: colors.warning, bgColor: `${colors.warning}20` };
    case 'behind':
      return { label: 'Behind', color: colors.error, bgColor: `${colors.error}20` };
    case 'completed':
      return { label: 'Completed', color: colors.info, bgColor: `${colors.info}20` };
    default:
      return { label: 'Unknown', color: colors.mutedForeground, bgColor: `${colors.mutedForeground}20` };
  }
};

const getProgressColor = (status: GoalStatus, colors: any): string => {
  switch (status) {
    case 'on-track': return colors.success;
    case 'at-risk': return colors.warning;
    case 'behind': return colors.error;
    case 'completed': return colors.primary;
    default: return colors.mutedForeground;
  }
};

const GoalCard: React.FC<GoalCardProps> = ({
  title,
  description,
  progress = 0,
  status = 'on-track',
  keyResults,
  dueDate,
  onPress,
  expanded: controlledExpanded,
  testID = 'goal-card',
}) => {
  const { colors: theme } = useTheme();
  const [isExpandedInternal, toggleExpanded] = useReducer((prev: boolean) => !prev, false);
  const isExpanded = controlledExpanded !== undefined ? controlledExpanded : isExpandedInternal;

  const scaleValue = useSharedValue(1);
  const expandProgress = useSharedValue(isExpanded ? 1 : 0);
  const chevronRotation = useSharedValue(isExpanded ? 180 : 0);

  const reducedMotion = useReducedMotion();
  const shouldReduceMotion = reducedMotion !== ReduceMotion.Never;

  useEffect(() => {
    const targetExpand = isExpanded ? 1 : 0;
    const targetRotation = isExpanded ? 180 : 0;
    
    if (shouldReduceMotion) {
      expandProgress.value = targetExpand;
      chevronRotation.value = targetRotation;
    } else {
      expandProgress.value = withTiming(targetExpand, { duration: 300 });
      chevronRotation.value = withTiming(targetRotation, { duration: 300 });
    }
  }, [isExpanded, shouldReduceMotion]);

  const triggerHaptic = useCallback(() => {
    Haptics.impactAsync(ImpactFeedbackStyle.Light).catch(() => {});
  }, []);

  const handlePress = useCallback(() => {
    triggerHaptic();
    if (controlledExpanded === undefined) toggleExpanded();
    onPress?.(!isExpanded);
  }, [triggerHaptic, onPress, isExpanded, controlledExpanded]);

  const gesture = Gesture.Tap()
    .onBegin(() => { if (!shouldReduceMotion) scaleValue.value = withTiming(0.98, { duration: 100 }); })
    .onEnd(() => {
      if (!shouldReduceMotion) scaleValue.value = withTiming(1, { duration: 150 });
      runOnJS(handlePress)();
    })
    .onFinalize(() => { if (!shouldReduceMotion) scaleValue.value = withTiming(1, { duration: 150 }); });

  const cardAnimatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scaleValue.value }] }));
  const chevronAnimatedStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${chevronRotation.value}deg` }] }));

  const expandAnimatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(expandProgress.value, [0, 0.3, 1], [0, 0, 1], Extrapolation.CLAMP),
    maxHeight: interpolate(expandProgress.value, [0, 1], [0, 500], Extrapolation.CLAMP),
  }));

  const statusConfig = getStatusConfig(status, theme);
  const progressColor = getProgressColor(status, theme);
  const hasKeyResults = keyResults && keyResults.length > 0;
  const clampedProgress = Math.min(100, Math.max(0, progress));
  const formattedDueDate = dueDate ? new Date(dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : null;

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View testID={testID} style={[{ borderRadius: 16, padding: 16, marginVertical: 8, borderWidth: 1, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 3, backgroundColor: theme.card, borderColor: theme.border, shadowColor: theme.foreground }, cardAnimatedStyle]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
          <View style={{ flex: 1, marginRight: 12 }}>
            <Text style={{ fontSize: 17, fontWeight: '700', lineHeight: 22, marginBottom: 8, color: theme.foreground }} numberOfLines={2}>{title}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, alignSelf: 'flex-start', backgroundColor: statusConfig.bgColor }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, marginRight: 6, backgroundColor: statusConfig.color }} />
              <Text style={{ fontSize: 12, fontWeight: '600', letterSpacing: 0.3, color: statusConfig.color }}>{statusConfig.label}</Text>
            </View>
          </View>
          <Animated.View style={chevronAnimatedStyle}>
            <ChevronIcon color={theme.mutedForeground} size={20} />
          </Animated.View>
        </View>

        {description && <Text style={{ fontSize: 14, lineHeight: 20, marginBottom: 16, color: theme.mutedForeground }} numberOfLines={isExpanded ? undefined : 2}>{description}</Text>}

        <View style={{ marginBottom: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <Text style={{ fontSize: 13, fontWeight: '500', color: theme.mutedForeground }}>Progress</Text>
            <Text style={{ fontSize: 14, fontWeight: '700', color: theme.foreground }}>{Math.round(clampedProgress)}%</Text>
          </View>
          <View style={{ height: 8, borderRadius: 4, overflow: 'hidden', backgroundColor: theme.border }}>
            <Animated.View style={{ height: '100%', borderRadius: 4, overflow: 'hidden', backgroundColor: progressColor, width: shouldReduceMotion ? `${clampedProgress}%` : undefined }}>
              {!shouldReduceMotion && <Animated.View style={{ width: `${clampedProgress}%`, height: '100%', backgroundColor: progressColor }} />}
            </Animated.View>
          </View>
        </View>

        {formattedDueDate && <View style={{ marginBottom: 8 }}><Text style={{ fontSize: 13, color: theme.mutedForeground }}>Due: {formattedDueDate}</Text></View>}

        {hasKeyResults && (
          <Animated.View style={[{ overflow: 'hidden', marginTop: 16, paddingTop: 16 }, expandAnimatedStyle]}>
            <View style={{ height: 1, marginBottom: 16, backgroundColor: theme.border }} />
            <Text style={{ fontSize: 14, fontWeight: '600', marginBottom: 12, color: theme.foreground }}>Key Results ({keyResults!.length})</Text>
            {keyResults!.map((kr, index) => (
              <View key={`kr-${index}`} style={{ marginBottom: 16 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <Text style={{ fontSize: 14, fontWeight: '500', flex: 1, marginRight: 8, color: theme.foreground }} numberOfLines={1}>{kr.title}</Text>
                  {kr.owner && <Text style={{ fontSize: 12, color: theme.mutedForeground }}>{kr.owner}</Text>}
                </View>
                <View style={{ height: 6, borderRadius: 3, overflow: 'hidden', marginBottom: 4, backgroundColor: theme.border }}>
                  <View style={{ height: '100%', borderRadius: 3, width: `${Math.min(100, Math.max(0, kr.progress))}%`, backgroundColor: kr.progress >= 100 ? theme.success : kr.progress >= 50 ? theme.primary : theme.warning }} />
                </View>
                <Text style={{ fontSize: 12, textAlign: 'right', color: theme.mutedForeground }}>{Math.round(kr.progress)}%</Text>
              </View>
            ))}
          </Animated.View>
        )}
      </Animated.View>
    </GestureDetector>
  );
};

const ChevronIcon: React.FC<{ color: string; size: number }> = ({ color, size }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M6 9L12 15L18 9" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);


export default GoalCard;
export type { KeyResult };
