import React from "react";
import { Text } from "react-native";
import { Button, useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type SignOutButtonProps = {
  onPress: () => void;
};

export function SignOutButton({ onPress }: SignOutButtonProps) {
  const surface = useThemeColor("surface");
  return (
    <Button
      variant="ghost"
      onPress={onPress}
      style={{
        backgroundColor: surface,
        borderRadius: 24,
        paddingVertical: 16,
        paddingHorizontal: 20,
        height: 56,
        width: "100%",
        gap: 10,
      }}
    >
      <StyledFeather name="log-out" size={20} color="#EF4444" />
      <Text
        style={{
          fontFamily: "Inter-SemiBold",
          fontSize: 15,
          fontWeight: "600",
          color: "#EF4444",
          letterSpacing: 0.2,
        }}
      >
        Sign out of all devices
      </Text>
    </Button>
  );
}

export default SignOutButton;
