import { useColorScheme } from "react-native";
import { DarkTheme, DefaultTheme } from "expo-router/react-navigation";

/**
 * Keystone runtime theme tokens.
 *
 * Keep this file in sync with the variables in global.css (@layer theme)
 * so JS-driven styles and navigation colors match Uniwind/CSS tokens.
 */

export const THEME = {
  light: {
    background: "#F4F2EC",
    foreground: "#0E0F0C",

    card: "#FFFFFF",
    cardForeground: "#0E0F0C",

    popover: "#FFFFFF",
    popoverForeground: "#0E0F0C",

    primary: "#FF5A1F",
    primaryForeground: "#FFFFFF",

    secondary: "#F8F7F4",
    secondaryForeground: "#0E0F0C",

    muted: "#8A8A82",
    mutedForeground: "#8A8A82",

    accent: "#FF5A1F",
    accentForeground: "#FFFFFF",

    destructive: "#EF4444",
    border: "#E3E0D7",
    input: "#FFFFFF",
    ring: "#FF5A1F",

    radius: "0.625rem",

    chart1: "#FF5A1F",
    chart2: "#3B82F6",
    chart3: "#22C55E",
    chart4: "#F59E0B",
    chart5: "#A855F7",

    success: "#22C55E",
    warning: "#F59E0B",
    info: "#3B82F6",
    error: "#EF4444",

    surfacePrimary: "#F4F2EC",
    surfaceSecondary: "#EBE8E0",
    surfaceTertiary: "#E3E0D7",
  },
  dark: {
    background: "#1A1B18",
    foreground: "#F8F7F4",

    card: "#242522",
    cardForeground: "#F8F7F4",

    popover: "#2A2B28",
    popoverForeground: "#F8F7F4",

    primary: "#FF6B2F",
    primaryForeground: "#1A1B18",

    secondary: "#2E2F2C",
    secondaryForeground: "#F8F7F4",

    muted: "#6B6C68",
    mutedForeground: "#9A9B97",

    accent: "#FF6B2F",
    accentForeground: "#1A1B18",

    destructive: "#F87171",
    border: "#383936",
    input: "#2A2B28",
    ring: "#FF6B2F",

    radius: "0.625rem",

    chart1: "#FF6B2F",
    chart2: "#3B82F6",
    chart3: "#22C55E",
    chart4: "#F59E0B",
    chart5: "#A855F7",

    success: "#4ADE80",
    warning: "#FBBF24",
    info: "#3B82F6",
    error: "#F87171",

    surfacePrimary: "#1A1B18",
    surfaceSecondary: "#2E2F2C",
    surfaceTertiary: "#383936",
  },
};

export const NAV_THEME = {
  light: {
    ...DefaultTheme,
    colors: {
      background: THEME.light.background,
      border: THEME.light.border,
      card: THEME.light.card,
      notification: THEME.light.destructive,
      primary: THEME.light.primary,
      text: THEME.light.foreground,
    },
  },
  dark: {
    ...DarkTheme,
    colors: {
      background: THEME.dark.background,
      border: THEME.dark.border,
      card: THEME.dark.card,
      notification: THEME.dark.destructive,
      primary: THEME.dark.primary,
      text: THEME.dark.foreground,
    },
  },
};

export function useTheme() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = isDark ? THEME.dark : THEME.light;

  return {
    theme: isDark ? "dark" : "light",
    colors: theme,
    isDark,
  };
}
