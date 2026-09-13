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
import { Platform, View, Text, TextInput } from "react-native";
import { EyesProvider } from "expo-eyes-app";
import { SafeAreaProvider } from "react-native-safe-area-context";

// Fix font clipping issue — custom fonts can cause last character to be clipped
// Setting includeFontPadding: false globally prevents this
(Text as any).defaultProps = {
  ...(Text as any).defaultProps,
  includeFontPadding: false,
};
(TextInput as any).defaultProps = {
  ...(TextInput as any).defaultProps,
  includeFontPadding: false,
};

configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false,
});

// ── expo-eyes (sandbox-only, DO NOT PUSH) ──
const ENV_RELAY_URL = process.env.EXPO_PUBLIC_RELAY_URL;
const ENV_PUBLIC_HOST = process.env.EXPO_PUBLIC_PUBLIC_HOST;
const EYES_TOKEN = process.env.EXPO_PUBLIC_EYES_TOKEN || "ultron123";
const RELAY_WS_PORT = 8766;

function resolveEyesRelayUrl(): string {
  if (ENV_RELAY_URL && ENV_RELAY_URL !== "auto" && ENV_RELAY_URL.startsWith("ws")) {
    return ENV_RELAY_URL;
  }
  if (Platform.OS === "web" && typeof window !== "undefined" && window.location) {
    const host = window.location.host;
    const proto = window.location.protocol === "https:" ? "wss" : "ws";
    return `${proto}://${host}/?XTransformPort=${RELAY_WS_PORT}`;
  }
  if (ENV_PUBLIC_HOST) {
    return `wss://${ENV_PUBLIC_HOST}/?XTransformPort=${RELAY_WS_PORT}`;
  }
  return "ws://localhost:8766";
}

import "../global.css";
import { ThemeProvider, useTheme } from "../lib/theme-context";
import { StatusBar } from "@/components/common/StatusBar";
import { SessionProvider } from "@/components/common/SessionProvider";

function RootStack() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const backgroundColor = isDark ? "#1a1b18" : "#F4F2EC";

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="demo" options={{ headerShown: false }} />
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="(admin-tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="(helper)" options={{ headerShown: false }} />
      <Stack.Screen name="(hr)" options={{ headerShown: false }} />
      <Stack.Screen name="(employee)" options={{ headerShown: false }} />
      <Stack.Screen name="(settings)" options={{ headerShown: false }} />
      <Stack.Screen name="(advanced)" options={{ headerShown: false }} />
      <Stack.Screen name="(admin)" options={{ headerShown: false }} />
    </Stack>
  );
}

function ThemeAwareRoot({ fontsReady }: { fontsReady: boolean | null }) {
  const { theme, themeLoaded } = useTheme();
  const isDark = theme === "dark";

  useEffect(() => {
    // Hide splash screen when theme is loaded AND either fonts are ready
    // OR font loading failed (error state — fall back to system fonts).
    // Previously: if fonts failed to load, splash screen was infinite.
    if (themeLoaded && (fontsReady || fontsReady === null)) {
      SplashScreen.hideAsync();
    }
  }, [themeLoaded, fontsReady]);

  // If fonts are still loading (not yet ready, not yet failed), show nothing.
  // If fonts failed, proceed with system fonts (don't block the app).
  if (fontsReady === false) {
    return null;
  }

  return (
    <View
      style={{ flex: 1, backgroundColor: isDark ? "#1a1b18" : "#F4F2EC" }}
    >
      <StatusBar />
      <RootStack />
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded, error] = useFonts({
    "Inter-Regular": require("../assets/fonts/Inter-Regular.ttf"),
    "Inter-Medium": require("../assets/fonts/Inter-Medium.ttf"),
    "Inter-SemiBold": require("../assets/fonts/Inter-SemiBold.ttf"),
    "Inter-Bold": require("../assets/fonts/Inter-Bold.ttf"),
    "SpaceGrotesk-Regular": require("../assets/fonts/SpaceGrotesk-Regular.ttf"),
    "SpaceGrotesk-Medium": require("../assets/fonts/SpaceGrotesk-Medium.ttf"),
    "SpaceGrotesk-SemiBold": require("../assets/fonts/SpaceGrotesk-SemiBold.ttf"),
    "SpaceGrotesk-Bold": require("../assets/fonts/SpaceGrotesk-Bold.ttf"),
    "Almarai-Light": require("../assets/fonts/Almarai-Light.ttf"),
    "Almarai-Regular": require("../assets/fonts/Almarai-Regular.ttf"),
    "Almarai-Bold": require("../assets/fonts/Almarai-Bold.ttf"),
    "Almarai-ExtraBold": require("../assets/fonts/Almarai-ExtraBold.ttf"),
  });

  // If font loading fails, log the error but continue with system fonts
  // instead of showing an infinite splash screen.
  if (error) {
    console.error("Font loading error:", error);
  }

  return (
    <ThemeProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <SessionProvider>
            <EyesProvider relayUrl={resolveEyesRelayUrl()} token={EYES_TOKEN}>
              <HeroUINativeProvider
                config={{
                  devInfo: {
                    stylingPrinciples: false,
                  },
                }}
              >
                {/* If font loading failed (error truthy), treat as ready (null)
                    so the app doesn't hang on splash screen forever. */}
                <ThemeAwareRoot fontsReady={error ? null : fontsLoaded} />
              </HeroUINativeProvider>
            </EyesProvider>
          </SessionProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ThemeProvider>
  );
}
