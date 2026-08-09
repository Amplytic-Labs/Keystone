import React from 'react';
import { StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import Animated, { FadeInUp } from 'react-native-reanimated';

// EXACT same image HeroUI's paywall showcase uses — copied verbatim from
// heroui-native/example/assets/images/paywall-showcase-bg.jpeg.
const BG = require('@/assets/auth/paywall-bg.jpeg');

/**
 * AuthBackground — full-bleed premium background shared by login & register.
 *
 * Mirrors HeroUI's paywall showcase EXACTLY:
 *   <View className="flex-1 bg-black">
 *     <Animated.View style={StyleSheet.absoluteFill} entering={FadeInUp.duration(1000)}>
 *       <Image source={BG} style={StyleSheet.absoluteFill} blurRadius={50} />
 *     </Animated.View>
 *     ...content
 *   </View>
 *
 * Same image. Same blur radius. Same entrance animation. Same root `bg-black`.
 * No gradient overlays. No vignette. No scrim. Nothing improvised.
 */
export function AuthBackground() {
  return (
    <Animated.View
      style={StyleSheet.absoluteFill}
      entering={FadeInUp.duration(1000)}
      pointerEvents="none"
    >
      <Image
        source={BG}
        style={StyleSheet.absoluteFill}
        blurRadius={50}
        contentFit="cover"
      />
    </Animated.View>
  );
}
