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
configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false,
});

import "../global.css";
import { ThemeProvider, useTheme } from "../lib/theme-context";
import { View } from "react-native";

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
      <Stack.Screen name="index" options={{ headerShown: false }} />
    </Stack>
  );
}

function ThemeAwareRoot() {
  const { theme, themeLoaded } = useTheme();
  const isDark = theme === "dark";
  useEffect(() => {
    if (themeLoaded) {
      SplashScreen.hideAsync();
    }
  }, [themeLoaded]);

  return (
    <View
      style={{ flex: 1, backgroundColor: isDark ? "#0f1419" : "#f7f9fb" }}
    >
      <RootStack />
    </View>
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


  return (
    <ThemeProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <HeroUINativeProvider
          config={{
            devInfo: {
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
