import React, { useEffect } from "react";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { PortalHost } from "@rn-primitives/portal";
import { GestureHandlerRootView } from "react-native-gesture-handler";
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
  const backgroundColor = isDark ? "#191c1c" : "#f8f9f9";

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor },
      }}
    >
      {/* The (tabs) group handles all tab navigation via NativeTabs */}
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

      {/* Non-tab pushed screens that still need the tab bar */}
      <Stack.Screen
        name="(tabs)/dashboard"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="(tabs)/leave/apply"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="(tabs)/leave/submitted"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="(tabs)/employee/profile2"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="(tabs)/appraisal/index"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="(tabs)/appraisal/history"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="(tabs)/payroll/index"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="(tabs)/assets/index"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="(tabs)/org-chart"
        options={{ headerShown: false }}
      />
    </Stack>
  );
}

function ThemeAwareRoot() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <GestureHandlerRootView
      style={{ flex: 1, backgroundColor: isDark ? "#191c1c" : "#f8f9f9" }}
    >
      <RootStack />
      <PortalHost />
    </GestureHandlerRootView>
  );
}

export default function RootLayout() {
  const [fontsLoaded, error] = useFonts({
    "Geist-Black": require("../assets/fonts/Geist-Black.ttf"),
    "Geist-BlackItalic": require("../assets/fonts/Geist-BlackItalic.ttf"),
    "Geist-Bold": require("../assets/fonts/Geist-Bold.ttf"),
    "Geist-BoldItalic": require("../assets/fonts/Geist-BoldItalic.ttf"),
    "Geist-ExtraBold": require("../assets/fonts/Geist-ExtraBold.ttf"),
    "Geist-ExtraBoldItalic": require("../assets/fonts/Geist-ExtraBoldItalic.ttf"),
    "Geist-ExtraLight": require("../assets/fonts/Geist-ExtraLight.ttf"),
    "Geist-ExtraLightItalic": require("../assets/fonts/Geist-ExtraLightItalic.ttf"),
    "Geist-Italic": require("../assets/fonts/Geist-Italic.ttf"),
    "Geist-Light": require("../assets/fonts/Geist-Light.ttf"),
    "Geist-LightItalic": require("../assets/fonts/Geist-LightItalic.ttf"),
    "Geist-Medium": require("../assets/fonts/Geist-Medium.ttf"),
    "Geist-MediumItalic": require("../assets/fonts/Geist-MediumItalic.ttf"),
    "Geist-Regular": require("../assets/fonts/Geist-Regular.ttf"),
    "Geist-SemiBold": require("../assets/fonts/Geist-SemiBold.ttf"),
    "Geist-SemiBoldItalic": require("../assets/fonts/Geist-SemiBoldItalic.ttf"),
    "Geist-Thin": require("../assets/fonts/Geist-Thin.ttf"),
    "Geist-ThinItalic": require("../assets/fonts/Geist-ThinItalic.ttf"),
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  return (
    <ThemeProvider>
      <ThemeAwareRoot />
    </ThemeProvider>
  );
}
