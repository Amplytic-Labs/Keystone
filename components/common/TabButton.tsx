import React, { type ComponentProps } from "react";
import { View, Text, Pressable } from "react-native";
import { type TabTriggerSlotProps } from "expo-router/ui";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type IconName = ComponentProps<typeof Feather>["name"];

type TabButtonProps = TabTriggerSlotProps & {
  icon: IconName;
  label: string;
};

const TabButton = ({ icon, label, isFocused, ...props }: TabButtonProps) => {
  return (
    <Pressable
      {...props}
      className="flex-1 items-center justify-center py-2"
      style={{ opacity: isFocused ? 1 : 0.5 }}
    >
      <View
        className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full"
        style={{ backgroundColor: isFocused ? "#FF5A1F" : "transparent" }}
      >
        <StyledFeather name={icon} size={18} className="text-background" />
        {isFocused && (
          <Text className="text-xs font-semibold text-background">{label}</Text>
        )}
      </View>
    </Pressable>
  );
};

export default TabButton;
