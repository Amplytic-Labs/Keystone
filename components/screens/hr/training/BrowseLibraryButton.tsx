import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type BrowseLibraryButtonProps = {
  onPress?: () => void;
}

const BrowseLibraryButton = ({ onPress }: BrowseLibraryButtonProps) => {
  const foreground = useThemeColor("foreground");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        opacity: pressed ? 0.85 : 1,
        width: "100%",
        height: 52,
        backgroundColor: surface,
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: border,
        borderStyle: "dashed",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
      })}
    >
      <StyledFeather name="book-open" size={18} color="#0E0F0C" />
      <Text
        style={{
          fontFamily: "Inter-SemiBold",
          fontSize: 14,
          color: foreground,
        }}
      >
        Browse Course Library
      </Text>
    </Pressable>
  );
};

export default BrowseLibraryButton;
