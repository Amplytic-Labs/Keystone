import React, { useEffect } from "react";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { PortalHost } from "@rn-primitives/portal";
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
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <GestureHandlerRootView
      style={{ flex: 1, backgroundColor: isDark ? "#0f1419" : "#f7f9fb" }}
    >
      <RootStack />
      <PortalHost />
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

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  return (
    <ThemeProvider>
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
    </ThemeProvider>
  );
}
