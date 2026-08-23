import React from "react";
import { Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

export type DemoScreen = {
  label: string;
  route: string;
};

type DemoScreenButtonProps = {
  label: string;
  route: string;
  onPress: (route: string) => void;
};

const DemoScreenButton = ({ label, route, onPress }: DemoScreenButtonProps) => {
  return (
    <Pressable
      onPress={() => onPress(route)}
      className="flex-row items-center justify-between px-4 py-3.5 rounded-xl bg-surface border border-border"
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
    >
      <Text className="text-[14px] font-semibold text-foreground" style={{fontFamily: "Inter-SemiBold"}}>
        {label}
      </Text>
      <StyledFeather
        name="chevron-right"
        size={16}
        className="text-muted-foreground"
      />
    </Pressable>
  );
};

export default DemoScreenButton;
