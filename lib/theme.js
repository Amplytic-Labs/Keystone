import { useColorScheme } from "react-native";
import { DarkTheme, DefaultTheme } from "expo-router/react-navigation";

/**
 * KEYSTONE HRMS — BRAND THEME (Warm Cream / Orange)
 * ──────────────────────────────────────────────
 * Designer-crafted palette from Design-Showcase.
 * Warm neutral surfaces with vibrant orange accent.
 * 
 * Light Mode: Cream backgrounds (#F4F2EC) + Keystone Black text (#0E0F0C)
 * Dark Mode: Deep charcoal (#1A1915) + Warm white text (#FAF8F5)
 * Accent: Keystone Orange (#FF5A1F) in both modes
 */

export const THEME = {
  light: {
    /* ─── Base Surfaces ──────────────────────────────────── */
    background: "#F4F2EC",           // Warm Cream - main background
    foreground: "#0E0F0C",           // Keystone Black - primary text
    
    /* ─── Cards & Elevated Surfaces ──────────────────────── */
    card: "#EBE8E0",                 // Light Cream - cards, inputs
    cardForeground: "#0E0F0C",       // Text on cards
    
    /* ─── Popover / Modal ────────────────────────────────── */
    popover: "#FAFAF8",              // Off-White - popovers
    popoverForeground: "#0E0F0C",    // Text in popovers
    
    /* ─── Primary Action Color ───────────────────────────── */
    primary: "#FF5A1F",              // Keystone Orange - CTA, brand
    primaryForeground: "#FFFFFF",    // White text on orange
    
    /* ─── Secondary Action ───────────────────────────────── */
    secondary: "#EBE8E0",            // Light Cream secondary btn
    secondaryForeground: "#0E0F0C",  // Dark text on secondary
    
    /* ─── Muted Elements ─────────────────────────────────── */
    muted: "#F4F2EC",               // Muted background
    mutedForeground: "#8A8A82",     // Medium Gray - secondary text
    
    /* ─── Accent Subtle ──────────────────────────────────── */
    accent: "rgba(255, 90, 31, 0.12)",  // Orange tint at 12%
    accentForeground: "#FF5A1F",         // Orange text on accent bg
    
    /* ─── Destructive ────────────────────────────────────── */
    destructive: "#EF4444",          // Error Red
    border: "#E3E0D7",              // Border Gray
    input: "#EBE8E0",               // Input field background
    ring: "#FF5A1F",                // Focus ring - orange
    
    /* ─── Radius ─────────────────────────────────────────── */
    radius: "0.625rem",
    
    /* ─── Chart Colors (5-color palette for data viz) ────── */
    chart1: "#FF5A1F",              // 🟠 Orange - primary data
    chart2: "#3B82F6",              // 🔵 Blue - secondary data  
    chart3: "#22C55E",              // 🟢 Green - positive/success
    chart4: "#F59E0B",              // 🟡 Yellow - warning/attention
    chart5: "#8B5CF6",              // 🟣 Purple - special/highlight
    
    /* ─── Status Colors ──────────────────────────────────── */
    success: "#22C55E",             // Success Green
    warning: "#F59E0B",             // Warning Amber
    info: "#3B82F6",                // Info Blue
    error: "#EF4444",               // Error Red
    
    /* ─── Semantic Surface Colors ────────────────────────── */
    surfacePrimary: "#F4F2EC",      // Main surface
    surfaceSecondary: "#EBE8E0",    // Elevated surface
    surfaceTertiary: "#E3E0D7",     // Borders/dividers
  },
  dark: {
    /* ─── Base Surfaces ──────────────────────────────────── */
    background: "#1A1915",           // Deep Charcoal - main bg
    foreground: "#FAF8F5",           // Warm White - primary text
    
    /* ─── Cards & Elevated Surfaces ──────────────────────── */
    card: "#252420",                 // Dark Card surface
    cardForeground: "#FAF8F5",       // Text on dark cards
    
    /* ─── Popover / Modal ────────────────────────────────── */
    popover: "#2D2A25",              // Dark popover
    popoverForeground: "#FAF8F5",    // Text in dark popovers
    
    /* ─── Primary Action Color ───────────────────────────── */
    primary: "#FF6B35",              // Brighter Orange for dark mode visibility
    primaryForeground: "#1A1915",    // Dark text on bright orange
    
    /* ─── Secondary Action ───────────────────────────────── */
    secondary: "#353230",            // Dark secondary btn
    secondaryForeground: "#FAF8F5",  // Light text on secondary
    
    /* ─── Muted Elements ─────────────────────────────────── */
    muted: "#252420",               // Dark muted bg
    mutedForeground: "#9A9890",     // Light gray - secondary text in dark
    
    /* ─── Accent Subtle ──────────────────────────────────── */
    accent: "rgba(255, 107, 53, 0.18)",  // Orange tint at 18% for dark
    accentForeground: "#FF6B35",          // Bright orange text
    
    /* ─── Destructive ────────────────────────────────────── */
    destructive: "#F87171",          // Lighter red for dark mode
    border: "#3D3A35",              // Dark border
    input: "#252420",               // Dark input field
    ring: "#FF6B35",                // Focus ring - bright orange
    
    /* ─── Radius ─────────────────────────────────────────── */
    radius: "0.625rem",
    
    /* ─── Chart Colors (adjusted for dark backgrounds) ────── */
    chart1: "#FF6B35",              // 🟠 Bright Orange
    chart2: "#60A5FA",              // 🔵 Lighter Blue
    chart3: "#4ADE80",              // 🟢 Brighter Green
    chart4: "#FBBF24",              // 🟡 Brighter Yellow
    chart5: "#A78BFA",              // 🟣 Lighter Purple
    
    /* ─── Status Colors (brighter for dark mode) ─────────── */
    success: "#4ADE80",             // Brighter Success Green
    warning: "#FBBF24",             // Brighter Warning Amber
    info: "#60A5FA",                // Brighter Info Blue
    error: "#F87171",               // Brighter Error Red
    
    /* ─── Semantic Surface Colors ────────────────────────── */
    surfacePrimary: "#1A1915",      // Main dark surface
    surfaceSecondary: "#252420",    // Elevated dark surface
    surfaceTertiary: "#3D3A35",     // Dark borders/dividers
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
