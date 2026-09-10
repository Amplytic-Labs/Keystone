import React from "react";
import { Pressable, Text } from "react-native";

type ActionButtonProps = {
  label: string;
  variant?: "lime" | "gray";
  onPress?: () => void;
};

export function ActionButton({
  label,
  variant = "lime",
  onPress,
}: ActionButtonProps) {
  const isLime = variant === "lime";
  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => ({
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 9999,
        backgroundColor: isLime ? "#FF5A1F" : "#EBE8E0",
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <Text
        style={{
          fontFamily: "Inter-SemiBold",
          fontSize: 12,
          fontWeight: "600",
          color: isLime ? "#FFFFFF" : "#0E0F0C",
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export default ActionButton;
