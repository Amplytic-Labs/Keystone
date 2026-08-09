import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

/**
 * (auth) route group — Login & Register screens.
 *
 * Visually: dark premium background image with frosted-glass form cards,
 * inspired by HeroUI's paywall showcase. No header — the screens render
 * their own logo + content.
 */
export default function AuthLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#070b18' },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
      </Stack>
    </>
  );
}
