import React, { useEffect, useMemo } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import Animated, {
  useSharedValue, useAnimatedStyle, useAnimatedProps, withTiming, withSpring, Easing, interpolate, useReducedMotion, ReduceMotion,
} from 'react-native-reanimated';
import { useTheme } from '../../lib/theme';

export interface ProgressRingProps {
  progress: number;
  size?: number;
  thickness?: number;
  color?: string;
  bgColor?: string;
  animated?: boolean;
  style?: ViewStyle;
  lineCap?: 'round' | 'butt' | 'square';
  gradient?: string[];
}

const ProgressRing: React.FC<ProgressRingProps> = ({
  progress = 0, size = 80, thickness = 8, color, bgColor, animated = true, style, lineCap = 'round', gradient,
}) => {
  const { colors: theme } = useTheme();
  const progressColor = color || theme.primary;
  const trackColor = bgColor || theme.border;
  const reducedMotion = useReducedMotion();

  const scaleValue = useSharedValue(0.85);
  const opacityValue = useSharedValue(0);
  const progressValue = useSharedValue(0);

  const { radius, circumference, center, clampedProgress } = useMemo(() => {
    const r = (size - thickness) / 2;
    return { radius: r, circumference: 2 * Math.PI * r, center: size / 2, clampedProgress: Math.min(100, Math.max(0, progress)) };
  }, [size, thickness, progress]);

  const getStrokeDashOffset = (prog: number) => circumference - (prog / 100) * circumference;
  const gradientId = `ring-gradient-${Math.random().toString(36).substr(2, 9)}`;

  useEffect(() => {
    const shouldAnimate = animated && reducedMotion === ReduceMotion.Never;
    if (shouldAnimate) {
      scaleValue.value = withSpring(1, { duration: 400, dampingRatio: 1 });
      opacityValue.value = withTiming(1, { duration: 300, easing: Easing.bezier(0.23, 1, 0.32, 1) });
      progressValue.value = withTiming(clampedProgress, { duration: 600, easing: Easing.bezier(0.23, 1, 0.32, 1) });
    } else { scaleValue.value = 1; opacityValue.value = 1; progressValue.value = clampedProgress; }
  }, [clampedProgress, animated, reducedMotion]);

  const containerAnimatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scaleValue.value }], opacity: opacityValue.value }));
  const animatedCircleProps = useAnimatedProps(() => ({ strokeDashoffset: getStrokeDashOffset(progressValue.value) }));

  const AnimatedSvg = Animated.createAnimatedComponent(Svg);
  const AnimatedCircle = Animated.createAnimatedComponent(Circle);

  return (
    <View style={[styles.container, style]}>
      <Animated.View style={[styles.animatedContainer, containerAnimatedStyle]}>
        <AnimatedSvg width={size} height={size}>
          <Defs>{gradient && gradient.length > 1 && (<LinearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">{gradient.map((gColor, index) => (<Stop key={`stop-${index}`} offset={`${(index / (gradient.length - 1)) * 100}%`} stopColor={gColor} stopOpacity="1" />))}</LinearGradient>)}</Defs>
          <Circle cx={center} cy={center} r={radius} fill="none" stroke={trackColor} strokeWidth={thickness} />
          <AnimatedCircle animatedProps={animatedCircleProps} cx={center} cy={center} r={radius} fill="none" stroke={gradient && gradient.length > 1 ? `url(#${gradientId})` : progressColor} strokeWidth={thickness} strokeLinecap={lineCap} rotation="-90" origin={`${center}, ${center}`} strokeDasharray={circumference} strokeDashoffset={getStrokeDashOffset(0)} />
        </AnimatedSvg>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({ container: { justifyContent: 'center', alignItems: 'center' }, animatedContainer: { justifyContent: 'center', alignItems: 'center' } });

export { ProgressRing };
export default ProgressRing;
