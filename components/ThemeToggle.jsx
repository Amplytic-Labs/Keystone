import React from "react";
import { Switch } from "heroui-native";
import Animated, { ZoomIn } from "react-native-reanimated";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { useTheme } from "@/lib/theme-context";


const SIZE_CONFIG = {
  sm: { width: 48, height: 28, thumbSize: 18, iconSize: 13 },
  md: { width: 56, height: 32, thumbSize: 22, iconSize: 16 },
  lg: { width: 64, height: 36, thumbSize: 26, iconSize: 19 },
};

const ThemeToggle = ({ size = "md" }) => {
  const { isDark, setTheme } = useTheme();
  const { width, height, thumbSize, iconSize } = SIZE_CONFIG[size];

  // isSelected = light, so true shows light mode, false shows dark mode
  const handleChange = (selected) => setTheme(selected ? "light" : "dark");

  return (
    <Switch
      isSelected={!isDark}
      onSelectedChange={handleChange}
      className={`w-[${width}px] h-[${height}px]`}
      animation={{
        backgroundColor: {
          value: ["#172554", "#eab308"], // light: yellow track, dark: navy track
        },
      }}
    >
      <Switch.Thumb
        className={`size-[${thumbSize}px]`}
        animation={{
          left: {
            value: 4,
            springConfig: {
              damping: 30,
              stiffness: 300,
              mass: 1,
            },
          },
        }}
      />
      <Switch.StartContent className="inset-s-2">
        {!isDark && (
          <Animated.View key="sun" entering={ZoomIn.springify()}>
            <Ionicons name="sunny-outline" size={iconSize} color="#854d0e" />
          </Animated.View>
        )}
      </Switch.StartContent>
      <Switch.EndContent className="inset-e-2">
        {isDark && (
          <Animated.View key="moon" entering={ZoomIn.springify()}>
            <Ionicons name="moon" size={iconSize} color="#dbeafe" />
          </Animated.View>
        )}
      </Switch.EndContent>
    </Switch>
  );
};

export default ThemeToggle;
