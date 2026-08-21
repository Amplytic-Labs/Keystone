import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type FooterNavProps = {
  onSkip: () => void;
  onGetStarted: () => void;
};

const FooterNav = ({ onSkip, onGetStarted }: FooterNavProps) => {
  return (
    <View style={{ flexDirection: "column", gap: 16, paddingBottom: 8 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
        <Pressable onPress={onSkip} hitSlop={8} style={{ paddingHorizontal: 8, paddingVertical: 8 }}>
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 13,
              color: "#8A8A82",
              includeFontPadding: false,
              paddingRight: 2,
            }}
          >
            Skip
          </Text>
        </Pressable>

        <Pressable
          onPress={onGetStarted}
          hitSlop={8}
          style={{ paddingHorizontal: 8, paddingVertical: 8, flexDirection: "row", alignItems: "center", gap: 4 }}
        >
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 13,
              color: "#FF5A1F",
              includeFontPadding: false,
              paddingRight: 2,
            }}
          >
            Get Started
          </Text>
          <StyledFeather name="chevron-right" size={14} color="#FF5A1F" />
        </Pressable>
      </View>
    </View>
  );
};

export default FooterNav;
