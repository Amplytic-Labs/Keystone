import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type QuickActionsProps = {
  onEditEmployee?: () => void;
  onDeactivate?: () => void;
};

export function QuickActions({ onEditEmployee, onDeactivate }: QuickActionsProps) {
  return (
    <View className="flex-row gap-3">
      <Pressable
        onPress={onEditEmployee}
        className="flex-1 h-12 rounded-3xl bg-foreground flex-row items-center justify-center gap-2"
        style={({ pressed }) => ({ opacity: pressed ? 0.92 : 1 })}
      >
        <StyledFeather name="edit-3" size={18} className="text-background" />
        <Text className="text-sm font-semibold text-background" style={{fontFamily: "Inter-SemiBold"}}>Edit Employee</Text>
      </Pressable>

      <Pressable
        onPress={onDeactivate}
        className="flex-1 h-12 rounded-3xl bg-surface flex-row items-center justify-center gap-2"
        style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      >
        <StyledFeather name="user-x" size={18} className="text-accent" />
        <Text className="text-sm font-semibold text-accent" style={{fontFamily: "Inter-SemiBold"}}>Deactivate</Text>
      </Pressable>
    </View>
  );
}

export default QuickActions;
