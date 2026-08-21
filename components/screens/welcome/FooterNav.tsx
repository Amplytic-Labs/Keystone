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
    <View className="flex-col gap-4 pb-2">
      <View className="flex-row justify-between items-center w-full">
        <Pressable onPress={onSkip} hitSlop={8} className="px-2 py-2">
          <Text className="text-[13px] font-medium text-muted-foreground" style={{fontFamily: "Inter-Medium"}}>
            Skip
          </Text>
        </Pressable>

        <Pressable
          onPress={onGetStarted}
          hitSlop={8}
          className="px-2 py-2 flex-row items-center gap-1"
        >
          <Text className="text-[13px] font-semibold text-accent" style={{fontFamily: "Inter-SemiBold"}}>
            Get Started
          </Text>
          <StyledFeather
            name="chevron-right"
            size={14}
            className="text-accent"
          />
        </Pressable>
      </View>
    </View>
  );
};

export default FooterNav;
