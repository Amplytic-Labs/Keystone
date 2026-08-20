import React, { useCallback, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring, withTiming, interpolate, Extrapolation, runOnJS, useReducedMotion, ReduceMotion, Easing,
} from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import { Haptics, ImpactFeedbackStyle } from 'expo-haptics';
import Svg, { Circle, Defs, LinearGradient as SvgLinearGradient, Stop, Path, G } from 'react-native-svg';
import { useTheme } from '../../lib/theme';

export type RiskTrend = 'up' | 'down' | 'stable';

export interface RiskScoreCardProps {
  name: string;
  avatar?: string;
  role: string;
  department?: string;
  riskScore: number;
  riskFactors: string[];
  trend?: RiskTrend;
  onPress?: () => void;
  testID?: string;
}

interface RiskLevelConfig {
  label: string; color: string; bgColor: string; gaugeColor: string; gaugeBgColor: string;
}

const getRiskLevelConfig = (score: number, colors: any): RiskLevelConfig => {
  if (score >= 70) return { label: 'High Risk', color: colors.error, bgColor: `${colors.error}15`, gaugeColor: colors.error, gaugeBgColor: `${colors.error}20` };
  if (score >= 40) return { label: 'Medium Risk', color: colors.warning, bgColor: `${colors.warning}15`, gaugeColor: colors.warning, gaugeBgColor: `${colors.warning}20` };
  return { label: 'Low Risk', color: colors.success, bgColor: `${colors.success}15`, gaugeColor: colors.success, gaugeBgColor: `${colors.success}20` };
};

const getTrendColor = (trend: RiskTrend, colors: any): string => {
  switch (trend) {
    case 'up': return colors.error;
    case 'down': return colors.success;
    case 'stable': return colors.mutedForeground;
    default: return colors.mutedForeground;
  }
};

interface CircularGaugeProps {
  score: number; size: number; strokeWidth: number; color: string; backgroundColor: string; textColor: string; animatedValue: SharedValue<number>;
}

const CircularGauge: React.FC<CircularGaugeProps> = ({ score, size, strokeWidth, color, backgroundColor, textColor, animatedValue }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  const gaugeAnimatedStyle = useAnimatedStyle(() => ({
    strokeDashoffset: interpolate(animatedValue.value / 100, [0, 1], [circumference, 0], Extrapolation.CLAMP),
  }));

  return (
    <Svg width={size} height={size}>
      <Defs><SvgLinearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%"><Stop offset="0%" stopColor={color} stopOpacity="1" /><Stop offset="100%" stopColor={color} stopOpacity="0.7" /></SvgLinearGradient></Defs>
      <Circle cx={center} cy={center} r={radius} fill="none" stroke={backgroundColor} strokeWidth={strokeWidth} />
      <AnimatedCircle cx={center} cy={center} r={radius} fill="none" stroke="url(#gaugeGradient)" strokeWidth={strokeWidth} strokeLinecap="round" rotation="-90" origin={`${center}, ${center}`} strokeDasharray={circumference} style={gaugeAnimatedStyle} />
      <Svg.Text x={center} y={center + 6} fontSize={size * 0.28} fontWeight="700" fill={textColor} textAnchor="middle">{Math.round(score)}</Svg.Text>
    </Svg>
  );
};

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const TrendIcon: React.FC<{ trend: RiskTrend; color: string; size?: number }> = ({ trend, color, size = 24 }) => {
  switch (trend) {
    case 'up': return (<Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Path d="M12 19V5M5 12L12 5L19 12" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" /></Svg>);
    case 'down': return (<Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Path d="M12 5V19M5 12L12 19L19 12" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" /></Svg>);
    default: return (<Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Path d="M5 12H19" stroke={color} strokeWidth={2.5} strokeLinecap="round" /></Svg>);
  }
};

const Avatar: React.FC<{ uri?: string; name: string; size: number; colors: any }> = ({ uri, name, size, colors }) => {
  const initials = name.split(' ').map((part) => part[0]).join('').toUpperCase().slice(0, 2);
  return (
    <View style={[styles.avatarContainer, { width: size, height: size, borderRadius: size / 2, backgroundColor: colors.primary }]}>
      <Text style={[styles.avatarInitials, { fontSize: size * 0.38 }]}>{initials}</Text>
    </View>
  );
};

const RiskScoreCard: React.FC<RiskScoreCardProps> = ({
  name, avatar, role, department, riskScore = 0, riskFactors = [], trend = 'stable', onPress, testID = 'risk-score-card',
}) => {
  const { colors: theme } = useTheme();
  const scaleValue = useSharedValue(1);
  const animatedScore = useSharedValue(0);
  const reducedMotion = useReducedMotion();
  const shouldReduceMotion = reducedMotion !== ReduceMotion.Never;

  const clampedScore = Math.min(100, Math.max(0, riskScore));
  const riskConfig = getRiskLevelConfig(clampedScore, theme);
  const trendColor = getTrendColor(trend, theme);

  useEffect(() => {
    if (shouldReduceMotion) animatedScore.value = clampedScore;
    else animatedScore.value = withSpring(clampedScore, { dampingRatio: 0.8, stiffness: 80, mass: 1 });
  }, [clampedScore, shouldReduceMotion]);

  const triggerHaptic = useCallback(() => { Haptics.impactAsync(ImpactFeedbackStyle.Light).catch(() => {}); }, []);
  const handlePress = useCallback(() => { triggerHaptic(); onPress?.(); }, [triggerHaptic, onPress]);

  const gesture = Gesture.Tap()
    .onBegin(() => { if (!shouldReduceMotion) scaleValue.value = withTiming(0.97, { duration: 100 }); })
    .onEnd(() => { runOnJS(handlePress)(); })
    .onFinalize(() => { if (!shouldReduceMotion) scaleValue.value = withSpring(1, { dampingRatio: 0.6, stiffness: 400 }); });

  const cardAnimatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scaleValue.value }] }));
  const isHighRisk = clampedScore >= 70;
  const cardBackgroundColor = isHighRisk ? `${theme.error}08` : theme.card;

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View testID={testID} style={[styles.container, { backgroundColor: cardBackgroundColor, borderColor: isHighRisk ? `${theme.error}30` : theme.border, shadowColor: theme.foreground }, cardAnimatedStyle]}>
        <View style={styles.mainRow}>
          <Avatar uri={avatar} name={name} size={52} colors={theme} />
          <View style={styles.infoSection}>
            <Text style={[styles.name, { color: theme.foreground }]} numberOfLines={1}>{name}</Text>
            <Text style={[styles.role, { color: theme.mutedForeground }]} numberOfLines={1}>{role}</Text>
            {department && <Text style={[styles.department, { color: theme.mutedForeground }]} numberOfLines={1}>{department}</Text>}
          </View>
          <View style={styles.scoreSection}>
            <CircularGauge score={clampedScore} size={64} strokeWidth={6} color={riskConfig.gaugeColor} backgroundColor={riskConfig.gaugeBgColor} textColor={theme.foreground} animatedValue={animatedScore} />
            <View style={styles.trendContainer}><TrendIcon trend={trend} color={trendColor} size={16} /></View>
          </View>
        </View>
        <View style={[styles.riskBadge, { backgroundColor: riskConfig.bgColor }]}>
          <View style={[styles.riskDot, { backgroundColor: riskConfig.color }]} />
          <Text style={[styles.riskLabel, { color: riskConfig.color }]}>{riskConfig.label}</Text>
        </View>
        {riskFactors.length > 0 && (
          <View style={styles.factorsSection}>
            <Text style={[styles.factorsTitle, { color: theme.mutedForeground }]}>Risk Factors</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.factorsScrollContent}>
              {riskFactors.map((factor, index) => (
                <View key={`factor-${index}`} style={[styles.factorChip, { backgroundColor: isHighRisk ? `${theme.error}10` : theme.card, borderColor: isHighRisk ? `${theme.error}25` : theme.border }]}>
                  <Text style={[styles.factorText, { color: isHighRisk ? theme.error : theme.foreground }]} numberOfLines={1}>{factor}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}
      </Animated.View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  container: { borderRadius: 16, padding: 16, marginVertical: 8, borderWidth: 1, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 3 },
  mainRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  avatarContainer: { justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  avatarInitials: { color: '#FFFFFF', fontWeight: '700' },
  infoSection: { flex: 1, marginRight: 12 },
  name: { fontSize: 16, fontWeight: '700', marginBottom: 2 },
  role: { fontSize: 13, marginBottom: 1 },
  department: { fontSize: 12 },
  scoreSection: { alignItems: 'center' },
  trendContainer: { marginTop: 4, padding: 4 },
  riskBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, marginBottom: 14 },
  riskDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  riskLabel: { fontSize: 12, fontWeight: '600', letterSpacing: 0.3 },
  factorsSection: { marginTop: 4 },
  factorsTitle: { fontSize: 12, fontWeight: '600', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  factorsScrollContent: { paddingRight: 8 },
  factorChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, borderWidth: 1, marginRight: 8 },
  factorText: { fontSize: 13, fontWeight: '500', maxWidth: 140 },
});

export default RiskScoreCard;
export type { RiskTrend };
