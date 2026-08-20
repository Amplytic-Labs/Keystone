import React, { useEffect, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Stop,
} from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedProps,
  withTiming,
  withSpring,
  Easing,
  interpolate,
  useReducedMotion,
  ReduceMotion,
} from 'react-native-reanimated';

// Theme colors
const colors = {
  primary: '#FF5A1F',
  success: '#22C55E',
  warning: '#F59E0B',
  info: '#3B82F6',
  purple: '#8B5CF6',
  background: '#F4F2EC',
  card: '#EBE8E0',
  text: '#0E0F0C',
  mutedText: '#8A8A82',
  border: '#E3E0D7',
};

export interface ProgressRingProps {
  /** Progress value from 0 to 100 */
  progress: number;
  /** Size of the ring in pixels */
  size?: number;
  /** Thickness of the ring stroke */
  thickness?: number;
  /** Color of the progress arc */
  color?: string;
  /** Background track color */
  bgColor?: string;
  /** Whether to animate on mount */
  animated?: boolean;
  /** Container style override */
  style?: ViewStyle;
  /** Line cap style */
  lineCap?: 'round' | 'butt' | 'square';
  /** Enable gradient on stroke */
  gradient?: string[]; // Array of colors for gradient
}

/**
 * ProgressRing - A lightweight circular progress indicator for quick metrics.
 * 
 * Features:
 * - Simple and performant SVG rendering
 * - Quick scale + fade-in entrance animation
 * - Optional gradient support
 * - Reduced motion support
 * - Perfect for stat cards and metric displays
 * 
 * @example
 * ```tsx
 * <ProgressRing
 *   progress={65}
 *   size={80}
 *   thickness={8}
 *   color="#FF5A1F"
 *   animated={true}
 * />
 * ```
 */
const ProgressRing: React.FC<ProgressRingProps> = ({
  progress = 0,
  size = 80,
  thickness = 8,
  color = colors.primary,
  bgColor = colors.border,
  animated = true,
  style,
  lineCap = 'round',
  gradient,
}) => {
  const reducedMotion = useReducedMotion();
  
  // Animation values
  const scaleValue = useSharedValue(0.85);
  const opacityValue = useSharedValue(0);
  const progressValue = useSharedValue(0);

  // Derived values (memoized)
  const { radius, circumference, center, clampedProgress } = useMemo(() => {
    const r = (size - thickness) / 2;
    return {
      radius: r,
      circumference: 2 * Math.PI * r,
      center: size / 2,
      clampedProgress: Math.min(100, Math.max(0, progress)),
    };
  }, [size, thickness, progress]);

  // Calculate stroke dash offset
  const getStrokeDashOffset = (prog: number) => {
    return circumference - (prog / 100) * circumference;
  };

  // Unique ID for gradients
  const gradientId = `ring-gradient-${Math.random().toString(36).substr(2, 9)}`;

  // Entrance animation
  useEffect(() => {
    const shouldAnimate = animated && reducedMotion === ReduceMotion.Never;
    
    if (shouldAnimate) {
      // Quick scale + spring effect
      scaleValue.value = withSpring(1, {
        duration: 400,
        dampingRatio: 1,
      });
      
      // Fade in
      opacityValue.value = withTiming(1, {
        duration: 300,
        easing: Easing.bezier(0.23, 1, 0.32, 1),
      });

      // Animate progress value
      progressValue.value = withTiming(clampedProgress, {
        duration: 600,
        easing: Easing.bezier(0.23, 1, 0.32, 1),
      });
    } else {
      // Set final values immediately
      scaleValue.value = 1;
      opacityValue.value = 1;
      progressValue.value = clampedProgress;
    }
  }, [clampedProgress, animated, reducedMotion]);

  // Container animated style
  const containerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleValue.value }],
    opacity: opacityValue.value,
  }));

  // Animated circle props
  const animatedCircleProps = useAnimatedProps(() => {
    const currentProgress = progressValue.value;
    return {
      strokeDashoffset: getStrokeDashOffset(currentProgress),
    };
  });

  const AnimatedSvg = Animated.createAnimatedComponent(Svg);
  const AnimatedCircle = Animated.createAnimatedComponent(Circle);

  return (
    <View style={[styles.container, style]}>
      <Animated.View style={[styles.animatedContainer, containerAnimatedStyle]}>
        <AnimatedSvg width={size} height={size}>
          <Defs>
            {gradient && gradient.length > 1 && (
              <LinearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                {gradient.map((gColor, index) => (
                  <Stop
                    key={`stop-${index}`}
                    offset={`${(index / (gradient.length - 1)) * 100}%`}
                    stopColor={gColor}
                    stopOpacity="1"
                  />
                ))}
              </LinearGradient>
            )}
          </Defs>

          {/* Background circle (track) */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={bgColor}
            strokeWidth={thickness}
          />

          {/* Progress circle */}
          <AnimatedCircle
            animatedProps={animatedCircleProps}
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={
              gradient && gradient.length > 1
                ? `url(#${gradientId})`
                : color
            }
            strokeWidth={thickness}
            strokeLinecap={lineCap}
            rotation="-90"
            origin={`${center}, ${center}`}
            strokeDasharray={circumference}
            // Initial offset (will be animated)
            strokeDashoffset={getStrokeDashOffset(0)}
          />
        </AnimatedSvg>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  animatedContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

// Named export
export { ProgressRing };

// Default export
export default ProgressRing;
