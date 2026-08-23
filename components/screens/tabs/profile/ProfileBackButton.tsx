import React from "react";
import { Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type ProfileBackButtonProps = {
  onPress: () => void;
};

export function ProfileBackButton({ onPress }: ProfileBackButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      className="w-10 h-10 rounded-full bg-surface-secondary items-center justify-center"
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
    >
      <StyledFeather name="chevron-left" size={20} className="text-foreground" />
    </Pressable>
  );
}

export default ProfileBackButton;
