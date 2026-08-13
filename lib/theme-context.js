import React, { createContext, useContext, useEffect, useState } from 'react';
import { Appearance } from 'react-native';
import { Uniwind } from 'uniwind';
import AsyncStorage from '@react-native-async-storage/async-storage';
const _nativeSetColorScheme = Appearance.setColorScheme.bind(Appearance);
const applyUniwindTheme = (theme) => {
  Appearance.setColorScheme = () => {};
  try {
    Uniwind.setTheme(theme);
  } finally {
    Appearance.setColorScheme = _nativeSetColorScheme;
  }
};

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
