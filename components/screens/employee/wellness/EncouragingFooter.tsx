import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

const EncouragingFooter = () => {
  return (
    <View style={{ alignItems: "center", paddingVertical: 16, marginTop: 8 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingHorizontal: 20,
          paddingVertical: 12,
          borderRadius: 9999,
          backgroundColor: "#FAF5FF",
          borderWidth: 1,
          borderColor: "#F3E8FF",
        }}
      >
        <StyledFeather name="heart" size={16} color="#EC4899" />
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 13,
            color: "#4B5563",
          }}
        >
          Remember: Your well-being matters! 💜
        </Text>
        <StyledFeather name="star" size={16} color="#FACC15" />
      </View>
    </View>
  );
};

export default EncouragingFooter;
