/**
 * SalaryRangeSlider Component
 * 
 * A dual-handle range slider for salary band configuration.
 * Features draggable handles with spring animations and haptic feedback.
 * 
 * @example
 * ```tsx
 * const [low, setLow] = useState(50000);
 * const [high, setHigh] = useState(120000);
 * 
 * <SalaryRangeSlider
 *   min={30000}
 *   max={200000}
 *   step={5000}
 *   lowValue={low}
 *   highValue={high}
 *   onValueChange={(l, h) => { setLow(l); setHigh(h); }}
 *   currency="$"
 *   showLabels
 *   showMarkers={[60000, 80000, 100000, 150000]}
 * />
 * ```
 */

import React, { useCallback, useEffect, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
  Text,
  LayoutChangeEvent,
} from 'react-native';
import Svg, {
  Rect,
  Circle,
  Line,
  Defs,
  LinearGradient,
} from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';

// ============================================================================
// Theme Colors (Keystone HRMS)
// ============================================================================
const colors = {
  primary: '#FF5A1F',
  secondary: '#3B82F6',
  success: '#22C55E',
  warning: '#F59E0B',
  danger: '#EF4444',
  purple: '#8B5CF6',
  cyan: '#06B6D4',
  background: '#F4F2EC',
  card: '#EBE8E0',
  text: '#0E0F0C',
  mutedText: '#8A8A82',
  border: '#E3E0D7',
};

// ============================================================================
// Types
// ============================================================================

export interface SalaryRangeSliderProps {
  /** Minimum value of the range */
  min: number;
  /** Maximum value of the range */
  max: number;
  /** Step increment for values */
  step?: number;
  /** Current low value */
  lowValue: number;
  /** Current high value */
  highValue: number;
  /** Callback when values change */
  onValueChange?: (low: number, high: number) => void;
  /** Currency symbol for display */
  currency?: string;
  /** Show value labels above handles */
  showLabels?: boolean;
  /** Predefined marker positions */
  showMarkers?: number[];
  /** Height of the track */
  trackHeight?: number;
  /** Additional container styles */
  style?: ViewStyle;
}

// ============================================================================
// Utility Functions
// ============================================================================

/** Snap a value to the nearest step */
const snapToStep = (value: number, step: number): number => {
  return Math.round(value / step) * step;
};

/** Format currency value for display */
const formatCurrency = (value: number, currency: string = '$'): string => {
  if (value >= 1000000) {
    return `${currency}${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `${currency}${(value / 1000).toFixed(0)}K`;
  }
  return `${currency}${value.toLocaleString()}`;
};

/** Format full currency value */
const formatFullCurrency = (value: number, currency: string = '$'): string => {
  return `${currency}${value.toLocaleString()}`;
};

/** Trigger haptic feedback */
const triggerHaptic = () => {
  try {
    Haptics.selectionAsync();
  } catch {
    // Haptics not available, ignore
  }
};

// ============================================================================
// Sub-components
// ============================================================================

/** Handle/Thumb component */
interface SliderHandleProps {
  type: 'low' | 'high';
  positionX: Animated.SharedValue<number>;
  isActive: Animated.SharedValue<boolean>;
  trackHeight: number;
  label: string;
  showLabel: boolean;
  containerWidth: number;
}

const SliderHandle: React.FC<SliderHandleProps> = ({
  type,
  positionX,
  isActive,
  trackHeight,
  label,
  showLabel,
  containerWidth,
}) => {
  const handleSize = 28;
  const activeSize = 32;

  const animatedHandleStyle = useAnimatedStyle(() => {
    const scale = isActive.value ? 1.15 : 1;
    const size = isActive.value ? activeSize : handleSize;
    
    return {
      transform: [
        { translateX: positionX.value - size / 2 },
        { scale: withSpring(scale, { damping: 15, stiffness: 200 }) },
      ],
      width: size,
      height: size,
    };
  });

  const animatedGlowStyle = useAnimatedStyle(() => {
    return {
      opacity: isActive.value ? 0.4 : 0,
      transform: [
        { translateX: positionX.value - (activeSize + 8) / 2 },
      ],
    };
  });

  const animatedLabelStyle = useAnimatedStyle(() => {
    return {
      opacity: showLabel ? 1 : 0,
      transform: [
        { translateX: positionX.value },
        { translateY: -trackHeight - 36 },
      ],
    };
  });

  return (
    <>
      {/* Glow effect when active */}
      <Animated.View
        style={[
          styles.handleGlow,
          {
            width: activeSize + 16,
            height: activeSize + 16,
            borderRadius: (activeSize + 16) / 2,
          },
          animatedGlowStyle,
        ]}
      />

      {/* Value Label */}
      <Animated.View
        style={[styles.labelContainer, animatedLabelStyle]}
        pointerEvents="none"
      >
        <Text style={styles.labelText}>{label}</Text>
      </Animated.View>

      {/* Handle */}
      <Animated.View
        style={[
          styles.handle,
          {
            borderRadius: handleSize / 2,
            borderColor: colors.primary,
          },
          animatedHandleStyle,
        ]}
      >
        <View
          style={[
            styles.handleInner,
            {
              backgroundColor: type === 'low' ? colors.primary : colors.secondary,
              borderRadius: handleSize / 2 - 3,
            },
          ]}
        />
      </Animated.View>
    </>
  );
};

SliderHandle.displayName = 'SliderHandle';

/** Marker dot component */
interface MarkerDotProps {
  position: number;
  containerWidth: number;
  min: number;
  max: number;
}

const MarkerDot: React.FC<MarkerDotProps> = ({ position, containerWidth, min, max }) => {
  const x = ((position - min) / (max - min)) * containerWidth;

  return (
    <View style={[styles.markerContainer, { left: x }]}>
      <View style={styles.markerDot} />
    </View>
  );
};

MarkerDot.displayName = 'MarkerDot';

// ============================================================================
// Main Component
// ============================================================================

/**
 * SalaryRangeSlider - Dual-handle range slider for salary configuration
 * 
 * @param props - Component properties
 * @returns React component
 */
export const SalaryRangeSlider: React.FC<SalaryRangeSliderProps> = ({
  min,
  max,
  step = 1000,
  lowValue,
  highValue,
  onValueChange,
  currency = '$',
  showLabels = true,
  showMarkers,
  trackHeight = 6,
  style,
}) => {
  // Track layout width
  const trackWidth = useSharedValue(300);
  
  // Handle positions (0 to trackWidth)
  const lowPosition = useSharedValue(0);
  const highPosition = useSharedValue(0);
  
  // Active state tracking
  const lowActive = useSharedValue(false);
  const highActive = useSharedValue(false);

  // Previous values for haptic detection
  const prevLowValue = useSharedValue(lowValue);
  const prevHighValue = useSharedValue(highValue);

  // Calculate initial positions
  useEffect(() => {
    const range = max - min;
    lowPosition.value = ((lowValue - min) / range) * trackWidth.value;
    highPosition.value = ((highValue - min) / range) * trackWidth.value;
    prevLowValue.value = lowValue;
    prevHighValue.value = highValue;
  }, [lowValue, highValue, min, max]);

  // Update positions when props change
  useEffect(() => {
    const range = max - min;
    lowPosition.value = withTiming(((lowValue - min) / range) * trackWidth.value);
    highPosition.value = withTiming(((highValue - min) / range) * trackWidth.value);
  }, [lowValue, highValue, min, max, trackWidth.value]);

  // Format labels
  const lowLabel = formatFullCurrency(lowValue, currency);
  const highLabel = formatFullCurrency(highValue, currency);

  // Handle layout measurement
  const onLayout = useCallback((event: LayoutChangeEvent) => {
    const width = event.nativeEvent.layout.width;
    trackWidth.value = width;
    
    // Recalculate positions with new width
    const range = max - min;
    lowPosition.value = ((lowValue - min) / range) * width;
    highPosition.value = ((highValue - min) / range) * width;
  }, [min, max, lowValue, highValue]);

  // Convert pixel position to value
  const positionToValue = useCallback((pos: number): number => {
    const ratio = Math.max(0, Math.min(1, pos / trackWidth.value));
    const rawValue = min + ratio * (max - min);
    return snapToStep(rawValue, step);
  }, [min, max, step, trackWidth.value]);

  // Low handle gesture
  const lowGesture = Gesture.Pan()
    .onStart(() => {
      lowActive.value = true;
    })
    .onUpdate((e) => {
      let newPos = lowPosition.value + e.translationX;
      
      // Clamp to valid range (can't go past high handle)
      newPos = Math.max(0, Math.min(newPos, highPosition.value - 20));
      
      lowPosition.value = newPos;
      
      const newValue = positionToValue(newPos);
      if (newValue !== prevLowValue.value && onValueChange) {
        prevLowValue.value = newValue;
        runOnJS(triggerHaptic)();
        runOnJS(onValueChange)(newValue, highValue);
      }
    })
    .onEnd(() => {
      lowActive.value = false;
      
      // Snap to nearest step position
      const currentValue = positionToValue(lowPosition.value);
      const range = max - min;
      const snappedPos = ((currentValue - min) / range) * trackWidth.value;
      
      lowPosition.value = withSpring(snappedPos, {
        damping: 20,
        stiffness: 300,
      });
    });

  // High handle gesture
  const highGesture = Gesture.Pan()
    .onStart(() => {
      highActive.value = true;
    })
    .onUpdate((e) => {
      let newPos = highPosition.value + e.translationX;
      
      // Clamp to valid range (can't go before low handle)
      newPos = Math.max(lowPosition.value + 20, Math.min(newPos, trackWidth.value));
      
      highPosition.value = newPos;
      
      const newValue = positionToValue(newPos);
      if (newValue !== prevHighValue.value && onValueChange) {
        prevHighValue.value = newValue;
        runOnJS(triggerHaptic)();
        runOnJS(onValueChange)(lowValue, newValue);
      }
    })
    .onEnd(() => {
      highActive.value = false;
      
      // Snap to nearest step position
      const currentValue = positionToValue(highPosition.value);
      const range = max - min;
      const snappedPos = ((currentValue - min) / range) * trackWidth.value;
      
      highPosition.value = withSpring(snappedPos, {
        damping: 20,
        stiffness: 300,
      });
    });

  // Combined gesture (allows both handles to be dragged)
  const composedGesture = Gesture.Race(lowGesture, highGesture);

  // Animated track styles
  const animatedTrackStyle = useAnimatedStyle(() => {
    return {
      left: lowPosition.value,
      width: Math.max(0, highPosition.value - lowPosition.value),
    };
  });

  return (
    <View style={[styles.container, style]} onLayout={onLayout}>
      {/* Labels row */}
      {showLabels && (
        <View style={styles.labelsRow}>
          <Text style={styles.rangeLabel}>{formatCurrency(min, currency)}</Text>
          <Text style={styles.currentRange}>
            {formatCurrency(lowValue, currency)} - {formatCurrency(highValue, currency)}
          </Text>
          <Text style={styles.rangeLabel}>{formatCurrency(max, currency)}</Text>
        </View>
      )}

      {/* Slider track area */}
      <GestureDetector gesture={composedGesture}>
        <View style={[styles.trackArea, { minHeight: trackHeight + 40 }]}>
          <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
            <Defs>
              <LinearGradient id="activeTrackGrad" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0%" stopColor={colors.primary} />
                <Stop offset="100%" stopColor={colors.secondary} />
              </LinearGradient>
            </Defs>

            {/* Background track (inactive) */}
            <Rect
              x="0"
              y={(40 - trackHeight) / 2}
              width="100%"
              height={trackHeight}
              rx={trackHeight / 2}
              ry={trackHeight / 2}
              fill={colors.border}
            />

            {/* Active track between handles */}
            <Animated.Rect
              y={(40 - trackHeight) / 2}
              height={trackHeight}
              rx={trackHeight / 2}
              ry={trackHeight / 2}
              fill="url(#activeTrackGrad)"
              style={animatedTrackStyle}
            />
          </Svg>

          {/* Markers */}
          {showMarkers?.map((marker, index) => (
            <MarkerDot
              key={`marker-${index}`}
              position={marker}
              containerWidth={trackWidth.value}
              min={min}
              max={max}
            />
          ))}

          {/* Low Handle */}
          <SliderHandle
            type="low"
            positionX={lowPosition}
            isActive={lowActive}
            trackHeight={trackHeight}
            label={lowLabel}
            showLabel={showLabels}
            containerWidth={trackWidth.value}
          />

          {/* High Handle */}
          <SliderHandle
            type="high"
            positionX={highPosition}
            isActive={highActive}
            trackHeight={trackHeight}
            label={highLabel}
            showLabel={showLabels}
            containerWidth={trackWidth.value}
          />
        </View>
      </GestureDetector>
    </View>
  );
};

// ============================================================================
// Styles
// ============================================================================

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
  },
  labelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  rangeLabel: {
    fontSize: 12,
    color: colors.mutedText,
    fontWeight: '500',
  },
  currentRange: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '600',
  },
  trackArea: {
    position: 'relative',
    justifyContent: 'center',
  },
  handle: {
    position: 'absolute',
    top: (40 - 28) / 2,
    backgroundColor: '#FFFFFF',
    borderWidth: 2.5,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    zIndex: 10,
  },
  handleInner: {
    flex: 1,
    margin: 3,
  },
  handleGlow: {
    position: 'absolute',
    top: (40 - 48) / 2,
    backgroundColor: colors.primary,
    zIndex: 5,
  },
  labelContainer: {
    position: 'absolute',
    backgroundColor: colors.card,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    zIndex: 20,
    alignSelf: 'center',
    transform: [{ translateX: -50 }],
  },
  labelText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.text,
  },
  markerContainer: {
    position: 'absolute',
    top: (40 - 6) / 2 + trackHeight / 2 + 4,
    alignItems: 'center',
  },
  markerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.mutedText,
    opacity: 0.6,
  },
});

// ============================================================================
// Exports
// ============================================================================

export default SalaryRangeSlider;

/**
 * @example Usage Example:
 * 
 * import SalaryRangeSlider from './components/viz/SalaryRangeSlider';
 * 
 * // Basic usage
 * <SalaryRangeSlider
 *   min={30000}
 *   max={200000}
 *   step={5000}
 *   lowValue={50000}
 *   highValue={120000}
 *   onValueChange={(low, high) => console.log(low, high)}
 *   currency="$"
 *   showLabels
 * />
 * 
 * // With markers for common salary bands
 * <SalaryRangeSlider
 *   min={40000}
 *   max={250000}
 *   lowValue={75000}
 *   highValue={150000}
 *   onValueChange={handleRangeChange}
 *   showMarkers={[60000, 90000, 125000, 175000]}
 *   trackHeight={8}
 * />
 */
