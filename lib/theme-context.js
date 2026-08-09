import React, { createContext, useContext, useEffect, useState } from 'react';
import { Uniwind } from 'uniwind';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ───────────────────────────────────────────────────────────────────────────
// CRITICAL: Set the uniwind theme SYNCHRONOUSLY at module scope, BEFORE any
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
Uniwind.setTheme('light');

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
        Uniwind.setTheme(valid);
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
      Uniwind.setTheme(newTheme);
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
