import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type AddGoalButtonProps = {
  onPress?: () => void;
};

const AddGoalButton = ({ onPress }: AddGoalButtonProps) => {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        opacity: pressed ? 0.9 : 1,
        width: "100%",
        height: 48,
        backgroundColor: "#0E0F0C",
        borderRadius: 14,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
      })}
    >
      <StyledFeather name="plus" size={18} color="#FFFFFF" />
      <Text
        style={{
          fontFamily: "Inter-SemiBold",
          fontSize: 14,
          color: "#FFFFFF",
        }}
      >
        Add New Goal
      </Text>
    </Pressable>
  );
};

export default AddGoalButton;
