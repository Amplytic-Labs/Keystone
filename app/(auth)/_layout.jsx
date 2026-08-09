import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

/**
 * (auth) route group — Login & Register screens.
 *
 * Visually: dark premium background image with frosted-glass form cards,
 * inspired by HeroUI's paywall showcase. No header — the screens render
 * their own logo + content.
 *
 * THEME DISCIPLINE (critical):
 * This layout does NOT force the global theme. The auth screens use
 * HARDCODED dark colors (white-family text, white/60 labels, etc.)
 * directly on each element, because they always sit on the dark paywall
 * background image. The global uniwind theme stays whatever the user
 * chose via the ThemeToggle — so navigating to auth and back does NOT
 * leak a theme change.
 *
 * The ThemeToggle is the ONLY thing that decides the theme. Auth screens
 * just happen to look dark because their content is hardcoded for the
 * dark paywall image, regardless of the global theme.
 *
 * StatusBar style is 'light' because the paywall image is always dark,
 * so light status bar icons (white) are correct.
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
