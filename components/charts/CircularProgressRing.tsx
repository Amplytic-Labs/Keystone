import React, { useEffect } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop, Text as SvgText } from 'react-native-svg';
import Animated, {
  useSharedValue, useAnimatedStyle, withTiming, Easing, interpolate, useReducedMotion, ReduceMotion,
} from 'react-native-reanimated';
import { useTheme } from '../../lib/theme';

export interface CircularProgressRingProps {
  progress: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  backgroundColor?: string;
  showLabel?: boolean;
  labelText?: string;
  useGradient?: boolean;
  gradientEndColor?: string;
  style?: ViewStyle;
  labelStyle?: object;
}

const CircularProgressRing: React.FC<CircularProgressRingProps> = ({
  progress = 0, size = 120, strokeWidth = 8, color, backgroundColor, showLabel = true, labelText, useGradient = false, gradientEndColor, style, labelStyle,
}) => {
  const { colors: theme } = useTheme();
  const progressColor = color || theme.primary;
  const trackColor = backgroundColor || theme.border;
  const reducedMotion = useReducedMotion();
  
  const scaleValue = useSharedValue(0.9);
  const opacityValue = useSharedValue(0);
  const animatedProgress = useSharedValue(0);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;
  const clampedProgress = Math.min(100, Math.max(0, progress));
  const getStrokeDashOffset = (prog: number) => circumference - (prog / 100) * circumference;

  useEffect(() => {
    const shouldAnimate = reducedMotion === ReduceMotion.Never;
    if (shouldAnimate) {
      scaleValue.value = withTiming(1, { duration: 500, easing: Easing.bezier(0.23, 1, 0.32, 1) });
      opacityValue.value = withTiming(1, { duration: 500, easing: Easing.bezier(0.23, 1, 0.32, 1) });
      animatedProgress.value = withTiming(clampedProgress, { duration: 800, easing: Easing.bezier(0.23, 1, 0.32, 1) });
    } else { scaleValue.value = 1; opacityValue.value = 1; animatedProgress.value = clampedProgress; }
  }, [clampedProgress, reducedMotion]);

  const containerAnimatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scaleValue.value }], opacity: opacityValue.value }));
  const gradientId = `progress-gradient-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <View style={[styles.container, style]}>
      <Animated.View style={[styles.animatedContainer, containerAnimatedStyle]}>
        <AnimatedSvg width={size} height={size}>
          <Defs>{useGradient && <LinearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%"><Stop offset="0%" stopColor={progressColor} stopOpacity="1" /><Stop offset="100%" stopColor={gradientEndColor || theme.chart5} stopOpacity="1" /></LinearGradient>}</Defs>
          <Circle cx={center} cy={center} r={radius} fill="none" stroke={trackColor} strokeWidth={strokeWidth} />
          <Circle cx={center} cy={center} r={radius} fill="none" stroke={useGradient ? `url(#${gradientId})` : progressColor} strokeWidth={strokeWidth} strokeLinecap="round" rotation="-90" origin={`${center}, ${center}`} strokeDasharray={circumference} strokeDashoffset={getStrokeDashOffset(clampedProgress)} />
          {showLabel && <SvgText x={center} y={center} textAnchor="middle" dominantBaseline="central" fontSize={size * 0.18} fontWeight="700" fill={theme.foreground} fontFamily="System" {...labelStyle}>{labelText || `${Math.round(clampedProgress)}%`}</SvgText>}
        </AnimatedSvg>
      </Animated.View>
    </View>
  );
};

const AnimatedSvg = Animated.createAnimatedComponent(Svg);

const styles = StyleSheet.create({ container: { justifyContent: 'center', alignItems: 'center' }, animatedContainer: { justifyContent: 'center', alignItems: 'center' } });

export { CircularProgressRing };
export default CircularProgressRing;
