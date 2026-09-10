import React, { type ComponentProps } from "react";
import { View, Text, Pressable } from "react-native";
import { type TabTriggerSlotProps } from "expo-router/ui";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type IconName = ComponentProps<typeof Feather>["name"];

type AdminTabButtonProps = TabTriggerSlotProps & {
  icon: IconName;
  label: string;
};

const AdminTabButton = ({ icon, label, isFocused, ...props }: AdminTabButtonProps) => {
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

export default AdminTabButton;
