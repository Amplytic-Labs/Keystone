import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type NewReviewButtonProps = {
  onPress?: () => void;
};

const NewReviewButton = ({ onPress }: NewReviewButtonProps) => {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        opacity: pressed ? 0.9 : 1,
        width: "100%",
        height: 48,
        backgroundColor: "#FF5A1F",
        borderRadius: 14,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
      })}
    >
      <StyledFeather name="message-square" size={18} color="#FFFFFF" />
      <Text
        style={{
          fontFamily: "Inter-SemiBold",
          fontSize: 14,
          color: "#FFFFFF",
        }}
      >
        Start New Review
      </Text>
    </Pressable>
  );
};

export default NewReviewButton;
