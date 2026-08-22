import React, { type ComponentProps } from "react";
import { Pressable } from "react-native";
import { type TabTriggerSlotProps } from "expo-router/ui";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { View, Text } from "react-native";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type IconName = ComponentProps<typeof Feather>["name"];

type TabButtonProps = TabTriggerSlotProps & {
  icon: IconName;
  label: string;
};

const TabButton = ({ icon, label, isFocused, ...props }: TabButtonProps) => {
  const accent = useThemeColor("accent");
  const foreground = useThemeColor("foreground");
  const activeColor = isFocused ? accent : foreground;

  return (
    <Pressable
      {...props}
      className="flex-1 items-center justify-center py-2"
      style={{ opacity: isFocused ? 1 : 0.65 }}
    >
      <View className="items-center gap-1">
        <StyledFeather name={icon} size={22} color={activeColor} />
        <Text
          style={{
            fontSize: 10,
            fontWeight: "600",
            letterSpacing: 0.3,
            color: activeColor,
          }}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
};

export default TabButton;
