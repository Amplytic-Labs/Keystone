import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

const BrowseLibraryButton = () => {
  return (
    <Pressable
      style={({ pressed }) => ({
        opacity: pressed ? 0.85 : 1,
        width: "100%",
        height: 52,
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: "#E3E0D7",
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
          color: "#0E0F0C",
        }}
      >
        Browse Course Library
      </Text>
    </Pressable>
  );
};

export default BrowseLibraryButton;
