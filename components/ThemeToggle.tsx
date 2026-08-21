import React from "react";
import { Switch } from "heroui-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { useTheme } from "@/lib/theme-context";

const ThemeToggle = () => {
  const { isDark, setTheme } = useTheme();

  const handleChange = (selected: boolean) => setTheme(selected ? "light" : "dark");

  return (
    <Switch
      isSelected={!isDark}
      onSelectedChange={handleChange}
      animation="disable-all"
      className="w-[52px] h-[30px]"
    >
      <Switch.Thumb className="size-[22px]" animation={false} />
      <Switch.StartContent className="inset-s-2">
        {!isDark && <Ionicons name="sunny-outline" size={14} color="#854d0e" />}
      </Switch.StartContent>
      <Switch.EndContent className="inset-e-2">
        {isDark && <Ionicons name="moon" size={14} color="#dbeafe" />}
      </Switch.EndContent>
    </Switch>
  );
};

export default ThemeToggle;
