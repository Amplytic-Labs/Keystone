import React, { createContext, useContext, useEffect, useState } from 'react';
import { Uniwind } from 'uniwind';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ───────────────────────────────────────────────────────────────────────────
// CRITICAL: Set the uniwind theme to 'dark' SYNCHRONOUSLY at module scope,
// BEFORE any component renders.
//
// Why: uniwind's `#currentTheme` is initialized from `Appearance.getColorScheme()`
// which on Android defaults to 'light' unless the device is in dark mode. The
// ThemeProvider below defaults its React state to 'dark' synchronously, but
// previously only called `Uniwind.setTheme('dark')` inside `useEffect` — which
// runs AFTER the first paint. So the first paint used uniwind's device-default
// (light), then the effect switched to dark → white flash on first load.
//
// By calling `Uniwind.setTheme('dark')` here at module scope (this file is
// imported by app/_layout.jsx which is the root), we set uniwind's internal
// theme to dark before any component mounts. The first paint is dark. No flash.
//
// The ThemeProvider's useEffect still runs later to load any saved theme from
// AsyncStorage, but since the default is 'dark' and most users stay on dark,
// there's no visible transition.
// ───────────────────────────────────────────────────────────────────────────
Uniwind.setTheme('dark');

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  // Default to dark mode immediately to ensure consistent initial render
  const [theme, setThemeState] = useState('dark'); 

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('app-theme');
        // Validate saved theme - only accept 'light' or 'dark'. Default to 'dark' otherwise.
        const themeToUse = (savedTheme === 'light' || savedTheme === 'dark') ? savedTheme : 'dark';
        
        Uniwind.setTheme(themeToUse);
        setThemeState(themeToUse);
      } catch (error) {
        console.error('Failed to load theme from storage:', error);
        Uniwind.setTheme('dark');
        setThemeState('dark');
      }
    };

    loadTheme();
  }, []);

  const setTheme = async (newTheme) => {
    // Strictly enforce light/dark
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
  
  // With system mode removed, the current theme and color scheme are always explicit
  const isDark = theme === 'dark';
  const isLight = theme === 'light';

  const value = {
    theme, // 'light' | 'dark'
    actualTheme: theme, 
    toggleTheme,
    isDark,
    isLight,
    setTheme,
    getThemeValue: (lightVal, darkVal) => (theme === 'dark' ? darkVal : lightVal),
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};