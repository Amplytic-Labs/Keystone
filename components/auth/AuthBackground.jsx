import React from 'react';
import { StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import Animated, { FadeInUp } from 'react-native-reanimated';

const BG = require('@/assets/auth/auth-bg.jpg');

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
 * That's the entire paywall background — a single blurred image sitting on a
 * solid black root. No gradient overlays. No vignette. No scrim. The image
 * itself carries all the visual interest; anything else fights it.
 *
 * (Previous version layered two LinearGradient overlays on top of the image —
 *  that was unauthorized improvisation that dulled the image and made the
 *  screen feel muddy. Removed.)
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
