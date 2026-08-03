import React from "react";
import { useTheme } from "../lib/theme-context";
import { Button } from "@/components/ui/button";
import { Sun, Moon } from "lucide-react-native";
import { View } from "react-native";

export function ThemeToggle({ className }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <Button
      onPress={toggleTheme}
      variant="outline"
      size="icon"
      className={className}
    >
      {isDark ? (
        <Sun size={20} className="text-foreground" />
      ) : (
        <Moon size={20} className="text-foreground" />
      )}
    </Button>
  );
}
