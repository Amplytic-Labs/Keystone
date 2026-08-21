import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { QuickAction } from "./data";

const StyledFeather = withUniwind(Feather);

type QuickActionButtonProps = {
  action: QuickAction;
  onPress?: () => void;
};

const QuickActionButton = ({ action, onPress }: QuickActionButtonProps) => {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => ({
        backgroundColor: action.bgColor,
        borderRadius: 20,
        padding: 16,
        flexDirection: "row",
        alignItems: "center",
        opacity: pressed ? 0.9 : 1,
      })}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 12,
          backgroundColor: action.isAccent
            ? "rgba(255, 255, 255, 0.2)"
            : "#FFFFFF",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <StyledFeather
          name={action.iconName}
          size={18}
          color={action.isAccent ? "#FFFFFF" : "#0E0F0C"}
        />
      </View>
      <Text
        style={{
          fontFamily: "Inter-SemiBold",
          fontSize: 13,
          color: action.isAccent ? "#FFFFFF" : "#0E0F0C",
          marginLeft: 12,
        }}
      >
        {action.label}
      </Text>
    </Pressable>
  );
};

export default QuickActionButton;
