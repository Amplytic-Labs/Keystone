import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Uniwind } from 'uniwind';
import { useTheme } from '@/lib/theme-context';

// ───────────────────────────────────────────────────────────────────────────
// CRITICAL: Force DARK theme for the auth flow BEFORE any auth screen renders.
//
// The auth screens use HeroUI's paywall background image (paywall-bg.jpeg)
// which is always dark. The text colors on auth screens use theme tokens
// (text-foreground, text-muted-foreground, etc.). If the global theme were
// LIGHT (the first-time default), those tokens would resolve to dark values
// → invisible text on the dark paywall background.
//
// By calling `Uniwind.setTheme('dark')` at module scope here, the theme is
// switched to dark the moment the (auth) route group is loaded — BEFORE
// login.jsx or register.jsx render their first paint. No flash.
//
// The useEffect below syncs the ThemeProvider's React state to 'dark' too
// (using setRuntimeTheme, which does NOT persist — the saved theme in
// AsyncStorage is preserved). When the user navigates to (tabs), the tab
// layout calls restoreSavedTheme() to return to the user's chosen theme.
// ───────────────────────────────────────────────────────────────────────────
Uniwind.setTheme('dark');

/**
 * (auth) route group — Login & Register screens.
 *
 * Visually: dark premium background image with frosted-glass form cards,
 * inspired by HeroUI's paywall showcase. No header — the screens render
 * their own logo + content.
 */
export default function AuthLayout() {
  const { setRuntimeTheme } = useTheme();

  // Sync the ThemeProvider's React state to 'dark' so useTheme().isDark
  // returns true on auth screens. This does NOT persist to storage.
  useEffect(() => {
    setRuntimeTheme('dark');
  }, []);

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
