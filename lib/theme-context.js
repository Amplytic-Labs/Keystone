import React, { createContext, useContext, useEffect, useState } from 'react';
import { Appearance } from 'react-native';
import { Uniwind } from 'uniwind';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ───────────────────────────────────────────────────────────────────────────
// CRITICAL: Patch `Uniwind.setTheme` so it does NOT call
// `Appearance.setColorScheme` under the hood.
//
// ROOT CAUSE OF THE THEME-TOGGLE LAYOUT GLITCH
// `Uniwind.setTheme(theme)` does two things internally (see
// `node_modules/uniwind/dist/module/core/config/config.common.js:40-73`):
//   1. Updates Uniwind's internal `#currentTheme` + notifies Uniwind
//      listeners (the intended behavior — flips the CSS variables that
//      your Tailwind theme tokens read from).
//   2. Calls `Appearance.setColorScheme(theme)` (lines 58-63) — an
//      UNINTENDED side effect. This flips the OS-level color scheme,
//      which on iOS/Expo Go causes the system to re-evaluate the status
//      bar style, home indicator, and SAFE-AREA LAYOUT.
//      `NativeSafeAreaProvider` then fires `onInsetsChange` with
//      transient relayout values — that's the "layout bugs out a bit and
//      crosses safe area boundary in height" glitch the user saw.
//      It only happens on the FIRST try because the first
//      `setColorScheme` transitions from "unspecified" (system default)
//      to an explicit value, which triggers the heaviest native
//      relayout; subsequent calls hit an already-stable state.
//
// FIX (Option A — surgical)
// Wrap `Uniwind.setTheme` so `Appearance.setColorScheme` is a no-op
// during the call. Uniwind's internal theme switch (CSS variables,
// Tailwind theme tokens) still happens — only the OS-level side effect
// is suppressed. After the call, we restore the native
// `Appearance.setColorScheme` so other libraries (if any) that rely on
// it still work.
//
// This is preferable to:
//   - Option B (freeze the entire safe-area tree): heavier change, locks
//     out rotation/keyboard re-measurements.
//   - Option C (bypass Uniwind.setTheme entirely, drive everything from
//     a `dark:` class): larger blast radius, requires re-auditing every
//     theme token.
//
// The frozen-`bottomInset` patches in login.jsx / admin-register.jsx /
// OtpBottomSheet.tsx are kept as defense-in-depth — they're no longer
// strictly needed once this patch is in, but they cost nothing and
// protect against any future safe-area re-emission.
//
// SIDE EFFECT — OS STATUS BAR
// Because we suppress `Appearance.setColorScheme`, the OS status bar
// will NOT follow the app theme. The auth screens already have
// `<StatusBar style="light" />` hardcoded (because the paywall image
// is dark), so they're fine. The (tabs) screens currently inherit the
// OS status bar style — if you want the (tabs) status bar to follow
// the app theme, add `<StatusBar style={isDark ? 'light' : 'dark'} />`
// in `app/(tabs)/_layout.jsx`. That call does NOT trigger a safe-area
// relayout, so it's safe.
// ───────────────────────────────────────────────────────────────────────────
const _nativeSetColorScheme = Appearance.setColorScheme.bind(Appearance);
const applyUniwindTheme = (theme) => {
  Appearance.setColorScheme = () => {};
  try {
    Uniwind.setTheme(theme);
  } finally {
    Appearance.setColorScheme = _nativeSetColorScheme;
  }
};

// ───────────────────────────────────────────────────────────────────────────
// Set the initial theme SYNCHRONOUSLY at module scope, BEFORE any
// component renders.
//
// The user's requirement: "the default theme should be the theme saved in
// storage. so before app load, that theme color should have been set up.
// but if it's first time keep light as the first theme."
//
// AsyncStorage is async — we CANNOT read the saved theme synchronously.
// So the strategy is:
//   1. Default to LIGHT at module scope (first-time users see light).
//   2. ThemeProvider's useEffect loads the saved theme from AsyncStorage
//      ASAP and switches if it's different.
//   3. The splash screen stays visible until `themeLoaded === true` (handled
//      in app/_layout.jsx), so the user never sees a flash when the saved
//      theme is different from the default.
//
// THEME DISCIPLINE (critical):
// The ThemeToggle is the ONLY thing that decides the theme. NO screen, NO
// layout, NO component is allowed to override the runtime theme — not even
// "temporarily" with a restore-on-unmount cleanup. Any such override is a
// theme leak waiting to happen. Screens that want theme-aware colors MUST
// use theme tokens (text-foreground, text-muted-foreground, text-accent,
// bg-surface-*, border-border, etc.) so they automatically follow whatever
// the user chose via the ThemeToggle. This is the "flexible, not forced"
// rule: the screen adapts to the theme; the theme is NEVER adapted to the
// screen.
// ───────────────────────────────────────────────────────────────────────────
applyUniwindTheme('light');

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  // Runtime theme (what's currently rendered). Default LIGHT for first-time.
  const [theme, setThemeState] = useState('light');
  // True once AsyncStorage has been read. Splash screen waits for this.
  const [themeLoaded, setThemeLoaded] = useState(false);

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const stored = await AsyncStorage.getItem('app-theme');
        // Only accept 'light' or 'dark'. Default to 'light' for first-time.
        const valid = stored === 'light' || stored === 'dark' ? stored : 'light';
        applyUniwindTheme(valid);
        setThemeState(valid);
      } catch (error) {
        console.error('Failed to load theme from storage:', error);
        // Stay on light (already set at module scope + initial state)
      } finally {
        setThemeLoaded(true);
      }
    };
    loadTheme();
  }, []);

  // setTheme — the user-facing theme switcher (used by ThemeToggle).
  // This is the ONLY way the theme changes. Persists to storage + updates
  // runtime. No screen or layout should call this except the ThemeToggle.
  const setTheme = async (newTheme) => {
    if (newTheme !== 'light' && newTheme !== 'dark') return;
    try {
      await AsyncStorage.setItem('app-theme', newTheme);
      applyUniwindTheme(newTheme);
      setThemeState(newTheme);
    } catch (error) {
      console.error('Failed to save theme to storage:', error);
    }
  };

  const toggleTheme = async () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    await setTheme(newTheme);
  };

  const isDark = theme === 'dark';
  const isLight = theme === 'light';

  const value = {
    theme, // 'light' | 'dark' — current RUNTIME theme
    themeLoaded, // boolean — true once AsyncStorage has been read
    toggleTheme,
    isDark,
    isLight,
    setTheme, // persists + updates runtime (used by ThemeToggle ONLY)
    getThemeValue: (lightVal, darkVal) => (theme === 'dark' ? darkVal : lightVal),
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};
