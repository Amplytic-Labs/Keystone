import React from "react";
import { useTheme } from "../lib/theme-context";
import { Button } from "heroui-native";
import { Icon } from "@/components/ui/icon";
import { View } from "react-native";

export function ThemeToggle({ className }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <Button
      onPress={toggleTheme}
      variant="flat"
      size="sm"
      className={className}
    >
      {isDark ? (
        <Icon icon="material-community:white-balance-sunny" size={20} className="text-foreground" />
      ) : (
        <Icon icon="material-community:moon-waning-crescent" size={20} className="text-foreground" />
      )}
    </Button>
  );
}
