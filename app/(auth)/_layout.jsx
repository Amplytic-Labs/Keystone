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
 * This layout does NOT touch the theme. Period. No `forceDarkScope`, no
 * `setTheme`, no `Uniwind.setTheme`, nothing. The theme stays whatever
 * the user chose via the ThemeToggle. The auth screens use THEME TOKENS
 * (text-foreground, text-muted-foreground, text-accent, bg-surface-*,
 * border-border, etc.) so their colors automatically follow whatever the
 * global theme is. Light theme → light-themed auth screen. Dark theme →
 * dark-themed auth screen. Flexible, not forced.
 *
 * StatusBar style is 'light' because the paywall image is dark in BOTH
 * themes (it's a dark image), so white status bar icons read better
 * against it regardless of the theme.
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
        <Stack.Screen name="admin-register" />
        <Stack.Screen name="employee-register" />
      </Stack>
    </>
  );
}
