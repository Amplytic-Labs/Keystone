import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn } from 'react-native-reanimated';

const BG = require('@/assets/auth/auth-bg.jpg');

/**
 * AuthBackground — full-bleed premium background shared by login & register.
 *
 * Layers (back → front):
 *   1. Background image (heavy blur, like HeroUI paywall showcase)
 *   2. Linear gradient overlay — deepens the navy/indigo base
 *   3. Top vignette — fades to near-black so logo & label pop
 *
 * Pure visual scaffolding — no HeroUI components inside, so this is
 * a true shared utility, not a consolidation layer.
 */
export function AuthBackground() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Animated.View entering={FadeIn.duration(1000)} style={StyleSheet.absoluteFill}>
        <Image source={BG} style={StyleSheet.absoluteFill} blurRadius={50} contentFit="cover" />
      </Animated.View>

      <LinearGradient
        colors={['rgba(7,11,24,0.55)', 'rgba(7,11,24,0.85)', 'rgba(7,11,24,0.95)']}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
      />

      <LinearGradient
        colors={['rgba(7,11,24,0.6)', 'rgba(7,11,24,0)']}
        locations={[0, 0.45]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}
