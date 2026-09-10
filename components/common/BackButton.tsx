import React from "react";
import { Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type BackButtonProps = {
  onPress: () => void;
};

export function BackButton({ onPress }: BackButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      className="w-10 h-10 rounded-xl bg-surface border border-border items-center justify-center"
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
    >
      <StyledFeather name="chevron-left" size={18} className="text-foreground" />
    </Pressable>
  );
}

export default BackButton;
