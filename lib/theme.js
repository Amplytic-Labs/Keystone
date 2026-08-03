import { useColorScheme } from "react-native";
import { DarkTheme, DefaultTheme } from "expo-router/react-navigation";

export const THEME = {
  light: {
    background: "hsl(75 29% 96%)",
    foreground: "hsl(135 25% 14%)",
    card: "hsl(60 25% 98%)",
    cardForeground: "hsl(135 25% 14%)",
    popover: "hsl(60 25% 98%)",
    popoverForeground: "hsl(135 25% 14%)",
    primary: "hsl(135 25% 14%)",
    primaryForeground: "hsl(75 29% 96%)",
    secondary: "hsl(104 31% 52%)",
    secondaryForeground: "hsl(75 29% 96%)",
    muted: "hsl(104 15% 88%)",
    mutedForeground: "hsl(135 15% 35%)",
    accent: "hsl(104 31% 52% / 0.15)",
    accentForeground: "hsl(135 25% 14%)",
    destructive: "hsl(0 84.2% 60.2%)",
    border: "hsl(135 15% 85%)",
    input: "hsl(135 15% 85%)",
    ring: "hsl(104 31% 52%)",
    radius: "0.625rem",
    chart1: "hsl(104 31% 52%)",
    chart2: "hsl(135 25% 14%)",
    chart3: "hsl(135 30% 25%)",
    chart4: "hsl(75 29% 90%)",
    chart5: "hsl(104 20% 40%)",
  },
  dark: {
    background: "hsl(135 27% 14%)",
    foreground: "hsl(75 29% 96%)",
    card: "hsl(135 30% 11%)",
    cardForeground: "hsl(75 29% 96%)",
    popover: "hsl(135 30% 11%)",
    popoverForeground: "hsl(75 29% 96%)",
    primary: "hsl(104 31% 52%)",
    primaryForeground: "hsl(135 27% 14%)",
    secondary: "hsl(135 30% 20%)",
    secondaryForeground: "hsl(75 29% 96%)",
    muted: "hsl(135 25% 18%)",
    mutedForeground: "hsl(104 20% 70%)",
    accent: "hsl(104 31% 52% / 0.2)",
    accentForeground: "hsl(75 29% 96%)",
    destructive: "hsl(0 70.9% 59.4%)",
    border: "hsl(135 25% 22%)",
    input: "hsl(135 25% 22%)",
    ring: "hsl(104 31% 52%)",
    radius: "0.625rem",
    chart1: "hsl(104 31% 52%)",
    chart2: "hsl(75 29% 96%)",
    chart3: "hsl(135 25% 30%)",
    chart4: "hsl(104 20% 40%)",
    chart5: "hsl(135 30% 15%)",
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
