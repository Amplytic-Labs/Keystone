import React, { useEffect } from "react";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { HeroUINativeProvider } from "heroui-native";
import {
  configureReanimatedLogger,
  ReanimatedLogLevel,
} from "react-native-reanimated";

// Disable strict mode to avoid Reanimated warnings during component render
configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false,
});

import "../global.css";
import { ThemeProvider, useTheme } from "../lib/theme-context";

function RootStack() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const backgroundColor = isDark ? "#0f1419" : "#f7f9fb";

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor },
      }}
    >
      {/* Auth flow — login & register (no tab bar, dark premium theme) */}
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />

      {/* Tab navigator — shows floating tab bar */}
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

      {/* Standalone Stack screens (moved from (tabs)/ subdirectories) — NO tab bar */}
      <Stack.Screen name="appraisal" options={{ headerShown: false, animation: 'slide_from_right' }} />
      <Stack.Screen name="appraisal-history" options={{ headerShown: false, animation: 'slide_from_right' }} />
      <Stack.Screen name="assets" options={{ headerShown: false, animation: 'slide_from_right' }} />
      <Stack.Screen name="payroll" options={{ headerShown: false, animation: 'slide_from_right' }} />
      <Stack.Screen name="employee-profile" options={{ headerShown: false, animation: 'slide_from_right' }} />
      <Stack.Screen name="leave-apply" options={{ headerShown: false, animation: 'slide_from_right' }} />
      <Stack.Screen name="leave-submitted" options={{ headerShown: false, animation: 'slide_from_right' }} />
    </Stack>
  );
}

function ThemeAwareRoot() {
  const { theme, themeLoaded } = useTheme();
  const isDark = theme === "dark";

  // Wait for BOTH fonts AND theme to be loaded before hiding the splash
  // screen. This prevents the white flash that happens when the saved theme
  // is dark but the app starts on light (the default) and switches after
  // AsyncStorage loads. The splash screen covers the switch.
  useEffect(() => {
    if (themeLoaded) {
      SplashScreen.hideAsync();
    }
  }, [themeLoaded]);

  return (
    <GestureHandlerRootView
      style={{ flex: 1, backgroundColor: isDark ? "#0f1419" : "#f7f9fb" }}
    >
      <RootStack />
      {/*
        NOTE: HeroUINativeProvider renders its OWN <PortalHost /> internally
        (as a sibling of `children`). That internal PortalHost is what
        `BottomSheet.Portal`, `Dialog.Portal`, `Popover.Portal`, etc. use —
        NOT `@rn-primitives/portal`.

        For the gesture-driven content (gorhom BottomSheet) lifted into that
        PortalHost to find a GestureHandlerRootView ancestor, the provider
        must live INSIDE GestureHandlerRootView. That is why this component
        (ThemeAwareRoot) wraps RootStack in GestureHandlerRootView, and the
        outer RootLayout wraps ThemeAwareRoot in HeroUINativeProvider — the
        provider's internal PortalHost then ends up inside the
        GestureHandlerRootView and BottomSheet gestures work.

        We do NOT add a separate <PortalHost /> here: the wrong one from
        `@rn-primitives/portal` is unused by HeroUI and only confuses things.
      */}
    </GestureHandlerRootView>
  );
}

export default function RootLayout() {
  const [fontsLoaded, error] = useFonts({
    // Almarai — 4 weights (Light 300, Regular 400, Bold 700, ExtraBold 800)
    "Almarai-Light": require("../assets/fonts/Almarai-Light.ttf"),
    "Almarai-Regular": require("../assets/fonts/Almarai-Regular.ttf"),
    "Almarai-Bold": require("../assets/fonts/Almarai-Bold.ttf"),
    "Almarai-ExtraBold": require("../assets/fonts/Almarai-ExtraBold.ttf"),
  });

  // NOTE: Splash screen hiding is now handled inside ThemeAwareRoot,
  // which waits for BOTH fontsLoaded AND themeLoaded. This ensures the
  // splash screen covers the theme-loading period (AsyncStorage read).

  return (
    <ThemeProvider>
      {/*
        GestureHandlerRootView must wrap HeroUINativeProvider (not the other
        way around) so that the provider's internal <PortalHost /> — which
        BottomSheet.Portal, Dialog.Portal, etc. render into — is a descendant
        of GestureHandlerRootView. Without this nesting, @gorhom/bottom-sheet
        throws "GestureDetector must be used as a descendant of
        GestureHandlerRootView" the moment a portal lifts sheet content
        out of the main React tree.
      */}
      <GestureHandlerRootView style={{ flex: 1 }}>
        <HeroUINativeProvider
          config={{
            devInfo: {
              // Silence the "HeroUI Native Styling Principles" console info
              // that fires on every reload. We know the rules already.
              stylingPrinciples: false,
            },
          }}
        >
          <ThemeAwareRoot />
        </HeroUINativeProvider>
      </GestureHandlerRootView>
    </ThemeProvider>
  );
}
