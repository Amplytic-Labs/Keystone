import React, { useCallback, useEffect, useMemo } from 'react';
import { View, StyleSheet, ViewStyle, Text, LayoutChangeEvent } from 'react-native';
import Svg, { Rect, Circle, Line, Defs, LinearGradient } from 'react-native-svg';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming, runOnJS, interpolate, Extrapolation, SharedValue } from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../lib/theme';

export interface SalaryRangeSliderProps {
  min: number;
  max: number;
  step?: number;
  lowValue: number;
  highValue: number;
  onValueChange?: (low: number, high: number) => void;
  currency?: string;
  showLabels?: boolean;
  showMarkers?: number[];
  trackHeight?: number;
  style?: ViewStyle;
}

const snapToStep = (value: number, step: number): number => Math.round(value / step) * step;
const formatCurrency = (value: number, currency: string = '$'): string => {
  if (value >= 1000000) return `${currency}${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `${currency}${(value / 1000).toFixed(0)}K`;
  return `${currency}${value.toLocaleString()}`;
};
const triggerHaptic = () => { try { Haptics.selectionAsync(); } catch {} };

const SliderHandle: React.FC<{ type: 'low' | 'high'; positionX: SharedValue<number>; isActive: SharedValue<boolean>; trackHeight: number; label: string; showLabel: boolean; containerWidth: number }> = ({ type, positionX, isActive, trackHeight, label, showLabel }) => {
  const handleSize = 28, activeSize = 32;
  const { colors: theme } = useTheme();

  const animatedHandleStyle = useAnimatedStyle(() => {
    const scale = isActive.value ? 1.15 : 1, size = isActive.value ? activeSize : handleSize;
    return { transform: [{ translateX: positionX.value - size / 2 }, { scale: withSpring(scale, { damping: 15, stiffness: 200 }) }], width: size, height: size };
  });

  const animatedGlowStyle = useAnimatedStyle(() => ({ opacity: isActive.value ? 0.4 : 0, transform: [{ translateX: positionX.value - (activeSize + 8) / 2 }] }));
  const animatedLabelStyle = useAnimatedStyle(() => ({ opacity: showLabel ? 1 : 0, transform: [{ translateX: positionX.value }, { translateY: -trackHeight - 36 }] }));

  return (
    <>
      <Animated.View style={[styles.handleGlow, { width: activeSize + 16, height: activeSize + 16, borderRadius: (activeSize + 16) / 2, backgroundColor: theme.primary }, animatedGlowStyle]} />
      <Animated.View style={[styles.labelContainer, animatedLabelStyle]} pointerEvents="none"><Text style={[styles.labelText, { color: theme.foreground }]}>{label}</Text></Animated.View>
      <Animated.View style={[styles.handle, { borderRadius: handleSize / 2, borderColor: theme.primary }, animatedHandleStyle]}>
        <View style={[styles.handleInner, { backgroundColor: type === 'low' ? theme.primary : theme.chart2, borderRadius: handleSize / 2 - 3 }]} />
      </Animated.View>
    </>
  );
};
SliderHandle.displayName = 'SliderHandle';

const MarkerDot: React.FC<{ position: number; containerWidth: number; min: number; max: number }> = ({ position, containerWidth, min, max }) => {
  const x = ((position - min) / (max - min)) * containerWidth;
  return (<View style={[styles.markerContainer, { left: x }]}><View style={styles.markerDot} /></View>);
};
MarkerDot.displayName = 'MarkerDot';

export const SalaryRangeSlider: React.FC<SalaryRangeSliderProps> = ({
  min, max, step = 1000, lowValue, highValue, onValueChange, currency = '$', showLabels = true, showMarkers, trackHeight = 6, style,
}) => {
  const { colors: theme } = useTheme();
  const trackWidth = useSharedValue(300);
  const lowPosition = useSharedValue(0);
  const highPosition = useSharedValue(0);
  const lowActive = useSharedValue(false);
  const highActive = useSharedValue(false);
  const prevLowValue = useSharedValue(lowValue);
  const prevHighValue = useSharedValue(highValue);

  useEffect(() => {
    const range = max - min;
    lowPosition.value = ((lowValue - min) / range) * trackWidth.value;
    highPosition.value = ((highValue - min) / range) * trackWidth.value;
    prevLowValue.value = lowValue; prevHighValue.value = highValue;
  }, [lowValue, highValue, min, max]);

  useEffect(() => {
    const range = max - min;
    lowPosition.value = withTiming(((lowValue - min) / range) * trackWidth.value);
    highPosition.value = withTiming(((highValue - min) / range) * trackWidth.value);
  }, [lowValue, highValue, min, max, trackWidth.value]);

  const lowLabel = formatCurrency(lowValue, currency), highLabel = formatCurrency(highValue, currency);

  const onLayout = useCallback((event: LayoutChangeEvent) => {
    const width = event.nativeEvent.layout.width; trackWidth.value = width;
    const range = max - min;
    lowPosition.value = ((lowValue - min) / range) * width;
    highPosition.value = ((highValue - min) / range) * width;
  }, [min, max, lowValue, highValue]);

  const positionToValue = useCallback((pos: number): number => {
    const ratio = Math.max(0, Math.min(1, pos / trackWidth.value));
    return snapToStep(min + ratio * (max - min), step);
  }, [min, max, step, trackWidth.value]);

  const lowGesture = Gesture.Pan()
    .onStart(() => { lowActive.value = true; })
    .onUpdate((e) => { let newPos = lowPosition.value + e.translationX; newPos = Math.max(0, Math.min(newPos, highPosition.value - 20)); lowPosition.value = newPos; const newValue = positionToValue(newPos); if (newValue !== prevLowValue.value && onValueChange) { prevLowValue.value = newValue; runOnJS(triggerHaptic)(); runOnJS(onValueChange)(newValue, highValue); }})
    .onEnd(() => { lowActive.value = false; const currentValue = positionToValue(lowPosition.value); const range = max - min; lowPosition.value = withSpring(((currentValue - min) / range) * trackWidth.value, { damping: 20, stiffness: 300 }); });

  const highGesture = Gesture.Pan()
    .onStart(() => { highActive.value = true; })
    .onUpdate((e) => { let newPos = highPosition.value + e.translationX; newPos = Math.max(lowPosition.value + 20, Math.min(newPos, trackWidth.value)); highPosition.value = newPos; const newValue = positionToValue(newPos); if (newValue !== prevHighValue.value && onValueChange) { prevHighValue.value = newValue; runOnJS(triggerHaptic)(); runOnJS(onValueChange)(lowValue, newValue); }})
    .onEnd(() => { highActive.value = false; const currentValue = positionToValue(highPosition.value); const range = max - min; highPosition.value = withSpring(((currentValue - min) / range) * trackWidth.value, { damping: 20, stiffness: 300 }); });

  const composedGesture = Gesture.Race(lowGesture, highGesture);
  const animatedTrackStyle = useAnimatedStyle(() => ({ left: lowPosition.value, width: Math.max(0, highPosition.value - lowPosition.value) }));

  return (
    <View style={[styles.container, style]} onLayout={onLayout}>
      {showLabels && (<View style={styles.labelsRow}><Text style={[styles.rangeLabel, { color: theme.mutedForeground }]}>{formatCurrency(min, currency)}</Text><Text style={[styles.currentRange, { color: theme.foreground }]}>{formatCurrency(lowValue, currency)} - {formatCurrency(highValue, currency)}</Text><Text style={[styles.rangeLabel, { color: theme.mutedForeground }]}>{formatCurrency(max, currency)}</Text></View>)}
      <GestureDetector gesture={composedGesture}>
        <View style={[styles.trackArea, { minHeight: trackHeight + 40 }]}>
          <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
            <Defs><LinearGradient id="activeTrackGrad" x1="0" y1="0" x2="1" y2="0"><Stop offset="0%" stopColor={theme.primary} /><Stop offset="100%" stopColor={theme.chart2} /></LinearGradient></Defs>
            <Rect x="0" y={(40 - trackHeight) / 2} width="100%" height={trackHeight} rx={trackHeight / 2} ry={trackHeight / 2} fill={theme.border} />
            <Animated.Rect y={(40 - trackHeight) / 2} height={trackHeight} rx={trackHeight / 2} ry={trackHeight / 2} fill="url(#activeTrackGrad)" style={animatedTrackStyle} />
          </Svg>
          {showMarkers?.map((marker, index) => (<MarkerDot key={`marker-${index}`} position={marker} containerWidth={trackWidth.value} min={min} max={max} />))}
          <SliderHandle type="low" positionX={lowPosition} isActive={lowActive} trackHeight={trackHeight} label={lowLabel} showLabel={showLabels} containerWidth={trackWidth.value} />
          <SliderHandle type="high" positionX={highPosition} isActive={highActive} trackHeight={trackHeight} label={highLabel} showLabel={showLabels} containerWidth={trackWidth.value} />
        </View>
      </GestureDetector>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { paddingVertical: 8 },
  labelsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  rangeLabel: { fontSize: 12, fontWeight: '500' },
  currentRange: { fontSize: 14, fontWeight: '600' },
  trackArea: { position: 'relative', justifyContent: 'center' },
  handle: { position: 'absolute', top: (40 - 28) / 2, backgroundColor: '#FFFFFF', borderWidth: 2.5, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4, zIndex: 10 },
  handleInner: { flex: 1, margin: 3 },
  handleGlow: { position: 'absolute', top: (40 - 48) / 2, zIndex: 5 },
  labelContainer: { position: 'absolute', backgroundColor: 'transparent', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, borderWidth: 1, zIndex: 20, alignSelf: 'center', transform: [{ translateX: -50 }] },
  labelText: { fontSize: 11, fontWeight: '700' },
  markerContainer: { position: 'absolute', top: (40 - 6) / 2 + trackHeight / 2 + 4, alignItems: 'center' },
  markerDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'transparent', opacity: 0.6 },
});

export default SalaryRangeSlider;
