import React from "react";
import { StatusBar as RNStatusBar } from "react-native";
import { useTheme } from "@/lib/theme-context";

export function StatusBar() {
  const { isDark } = useTheme();
  return (
    <RNStatusBar
      barStyle={isDark ? "light-content" : "dark-content"}
      backgroundColor="transparent"
      translucent
    />
  );
}

export default StatusBar;
