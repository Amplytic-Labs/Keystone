import React from 'react';
import { Stack } from 'expo-router';

/**
 * (auth) route group — Login & Register screens.
 *
 * Visually: dark premium background image with frosted-glass form cards,
 * inspired by HeroUI's paywall showcase. No header — the screens render
 * their own logo + content.
 *
 * THEME DISCIPLINE (critical):
 * This layout does NOT touch the theme. Period. No `forceDarkScope`, no
 * `setTheme`, no `Uniwind.setTheme`, nothing. The theme stays whatever
 * the user chose via the ThemeToggle. The auth screens use THEME TOKENS
 * (text-foreground, text-muted-foreground, text-accent, bg-surface-*,
 * border-border, etc.) so their colors automatically follow whatever the
 * global theme is. Light theme → light-themed auth screen. Dark theme →
 * dark-themed auth screen. Flexible, not forced.
 *
 * NO StatusBar — removed because it was inconsistently enforcing safe area
 * across Android versions (12 vs 16), causing the bottom sheet peeking
 * issue. Edge-to-edge in app.json now handles inset reporting consistently.
 */
export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#070b18' },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="login" />
      <Stack.Screen name="admin-register" />
      <Stack.Screen name="employee-register" />
    </Stack>
  );
}
