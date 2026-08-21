import React from "react";
import { Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type GetStartedButtonProps = {
  onPress: () => void;
};

const GetStartedButton = ({ onPress }: GetStartedButtonProps) => {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        width: "100%",
        height: 54,
        borderRadius: 16,
        backgroundColor: "#0E0F0C",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        opacity: pressed ? 0.92 : 1,
      })}
    >
      <Text
        style={{
          fontFamily: "Inter-SemiBold",
          fontSize: 15,
          color: "#FFFFFF",
          letterSpacing: 0.3,
          includeFontPadding: false,
          paddingRight: 2,
        }}
      >
        Get Started Free
      </Text>
      <StyledFeather name="arrow-right" size={17} color="#FFFFFF" />
    </Pressable>
  );
};

export default GetStartedButton;
