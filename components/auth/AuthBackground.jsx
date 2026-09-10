import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

/**
 * AuthBackground — full-bleed premium background shared by login & register.
 *
 * Uses expo-linear-gradient to simulate the curated radial gradient look.
 */
export function AuthBackground() {
  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, { backgroundColor: '#000000', overflow: 'hidden' }]}
      entering={FadeInUp.duration(1000)}
      pointerEvents="none"
    >
      <View
        style={[
          StyleSheet.absoluteFill,
          {
            transform: [{ scale: 1.1 }],
          },
        ]}
      >
        <LinearGradient
          colors={['#ffffff', '#ecfdf5', '#10b981', '#044e39', '#021a13', '#000000']}
          locations={[0, 0.2, 0.4, 0.6, 0.8, 1]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </View>
    </Animated.View>
  );
}
