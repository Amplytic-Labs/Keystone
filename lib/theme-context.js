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
// Why LIGHT (not DARK like before): first-time users should see the light
// theme. Returning users have their saved theme loaded before the splash
// screen hides, so no flash.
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
  // Persisted theme (what the user chose). Loaded from AsyncStorage.
  const [savedTheme, setSavedTheme] = useState('light');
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
        setSavedTheme(valid);
      } catch (error) {
        console.error('Failed to load theme from storage:', error);
        // Stay on light (already set at module scope + initial state)
      } finally {
        setThemeLoaded(true);
      }
    };
    loadTheme();
  }, []);

  // setTheme — the user-facing theme switcher. Persists to storage + updates
  // runtime. Used by the ThemeToggle in the sidebar.
  const setTheme = async (newTheme) => {
    if (newTheme !== 'light' && newTheme !== 'dark') return;
    try {
      await AsyncStorage.setItem('app-theme', newTheme);
      Uniwind.setTheme(newTheme);
      setThemeState(newTheme);
      setSavedTheme(newTheme);
    } catch (error) {
      console.error('Failed to save theme to storage:', error);
    }
  };

  // setRuntimeTheme — temporarily switch the runtime theme WITHOUT persisting
  // to storage. Used by the auth flow to force dark theme (the auth screens
  // have a dark paywall background, so they always need dark theme regardless
  // of the user's saved preference).
  const setRuntimeTheme = (newTheme) => {
    if (newTheme !== 'light' && newTheme !== 'dark') return;
    Uniwind.setTheme(newTheme);
    setThemeState(newTheme);
  };

  // restoreSavedTheme — restore the runtime theme to whatever is in storage.
  // Used when leaving the auth flow and entering the tab screens, so the app
  // returns to the user's chosen theme after the auth forced dark.
  const restoreSavedTheme = () => {
    Uniwind.setTheme(savedTheme);
    setThemeState(savedTheme);
  };

  const toggleTheme = async () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    await setTheme(newTheme);
  };

  const isDark = theme === 'dark';
  const isLight = theme === 'light';

  const value = {
    theme, // 'light' | 'dark' — current RUNTIME theme
    savedTheme, // 'light' | 'dark' — what's persisted in storage
    themeLoaded, // boolean — true once AsyncStorage has been read
    toggleTheme,
    isDark,
    isLight,
    setTheme, // persists + updates runtime
    setRuntimeTheme, // updates runtime only (no persist)
    restoreSavedTheme, // sets runtime = savedTheme
    getThemeValue: (lightVal, darkVal) => (theme === 'dark' ? darkVal : lightVal),
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};
