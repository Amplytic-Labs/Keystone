import React, { useEffect } from 'react';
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
  Text as SvgText,
} from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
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

export interface CircularProgressRingProps {
  /** Progress value from 0 to 100 */
  progress: number;
  /** Size of the ring in pixels */
  size?: number;
  /** Width of the stroke */
  strokeWidth?: number;
  /** Color of the progress arc (or gradient start color) */
  color?: string;
  /** Background track color */
  backgroundColor?: string;
  /** Whether to show center label */
  showLabel?: boolean;
  /** Custom label text (defaults to percentage) */
  labelText?: string;
  /** Enable gradient on the stroke */
  useGradient?: boolean;
  /** Gradient end color (if different from color) */
  gradientEndColor?: string;
  /** Container style override */
  style?: ViewStyle;
  /** Label text style override */
  labelStyle?: object;
}

const AnimatedSvg = Animated.createAnimatedComponent(Svg);

/**
 * CircularProgressRing - An animated circular progress indicator with gradient support.
 * 
 * Features:
 * - SVG-based rendering for crisp visuals at any size
 * - Gradient stroke support along the arc
 * - Smooth entrance animation (scale + fade)
 * - Reduced motion support
 * 
 * @example
 * ```tsx
 * <CircularProgressRing
 *   progress={75}
 *   size={120}
 *   strokeWidth={10}
 *   color="#FF5A1F"
 *   showLabel={true}
 *   useGradient={true}
 * />
 * ```
 */
const CircularProgressRing: React.FC<CircularProgressRingProps> = ({
  progress = 0,
  size = 120,
  strokeWidth = 8,
  color = colors.primary,
  backgroundColor = colors.border,
  showLabel = true,
  labelText,
  useGradient = false,
  gradientEndColor,
  style,
  labelStyle,
}) => {
  const reducedMotion = useReducedMotion();
  
  // Animation values
  const scaleValue = useSharedValue(0.9);
  const opacityValue = useSharedValue(0);
  const animatedProgress = useSharedValue(0);

  // Derived values
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  // Clamp progress between 0 and 100
  const clampedProgress = Math.min(100, Math.max(0, progress));

  // Calculate stroke dash offset based on progress
  const getStrokeDashOffset = (prog: number) => {
    return circumference - (prog / 100) * circumference;
  };

  // Entrance animation
  useEffect(() => {
    const shouldAnimate = reducedMotion === ReduceMotion.Never;
    
    if (shouldAnimate) {
      // Scale animation
      scaleValue.value = withTiming(1, {
        duration: 500,
        easing: Easing.bezier(0.23, 1, 0.32, 1),
      });
      
      // Opacity animation
      opacityValue.value = withTiming(1, {
        duration: 500,
        easing: Easing.bezier(0.23, 1, 0.32, 1),
      });
      
      // Progress animation (draw effect)
      animatedProgress.value = withTiming(clampedProgress, {
        duration: 800,
        easing: Easing.bezier(0.23, 1, 0.32, 1),
      });
    } else {
      // No animation - set final values immediately
      scaleValue.value = 1;
      opacityValue.value = 1;
      animatedProgress.value = clampedProgress;
    }
  }, [clampedProgress, reducedMotion]);

  // Container animated style
  const containerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleValue.value }],
    opacity: opacityValue.value,
  }));

  // Gradient ID for unique identification in case of multiple instances
  const gradientId = `progress-gradient-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <View style={[styles.container, style]}>
      <Animated.View style={[styles.animatedContainer, containerAnimatedStyle]}>
        <AnimatedSvg width={size} height={size}>
          <Defs>
            {useGradient && (
              <LinearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor={color} stopOpacity="1" />
                <Stop
                  offset="100%"
                  stopColor={gradientEndColor || colors.purple}
                  stopOpacity="1"
                />
              </LinearGradient>
            )}
          </Defs>

          {/* Background circle (track) */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={backgroundColor}
            strokeWidth={strokeWidth}
          />

          {/* Progress circle */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={useGradient ? `url(#${gradientId})` : color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            rotation="-90"
            origin={`${center}, ${center}`}
            strokeDasharray={circumference}
            // We'll animate this via the reanimated value
            strokeDashoffset={getStrokeDashOffset(clampedProgress)}
          />

          {/* Center label */}
          {showLabel && (
            <SvgText
              x={center}
              y={center}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={size * 0.18}
              fontWeight="700"
              fill={colors.text}
              fontFamily="System"
              {...labelStyle}
            >
              {labelText || `${Math.round(clampedProgress)}%`}
            </SvgText>
          )}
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
export { CircularProgressRing };

// Default export
export default CircularProgressRing;
