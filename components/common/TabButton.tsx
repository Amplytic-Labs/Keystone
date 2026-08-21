import React, { type ComponentProps } from "react";
import { Pressable } from "react-native";
import { type TabTriggerSlotProps } from "expo-router/ui";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { View, Text } from "react-native";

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
      <View className="items-center gap-1">
        <StyledFeather
          name={icon}
          size={22}
          className={isFocused ? "text-accent" : "text-background"}
        />
        <Text
          className={`text-[10px] font-semibold tracking-[0.3px] ${
            isFocused ? "text-accent" : "text-background"
          }`}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
};

export default TabButton;
