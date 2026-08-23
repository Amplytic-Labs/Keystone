import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type HeaderBarProps = {
  onApply: () => void;
};

const HeaderBar = ({ onApply }: HeaderBarProps) => {
  return (
    <View className="pt-3 pb-5 px-6 flex-row items-center justify-between">
      <Text
        className="text-[30px] font-bold text-foreground"
        style={{fontFamily: "SpaceGrotesk-Bold", lineHeight: 36, letterSpacing: -0.75 }}
      >
        Leave
      </Text>
      <Pressable
        onPress={onApply}
        className="flex-row items-center px-[18px] py-2.5 rounded-full bg-foreground"
        style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
      >
        <StyledFeather name="plus" size={16} className="text-background" />
        <Text className="text-[13px] font-semibold text-background ml-2" style={{fontFamily: "Inter-SemiBold"}}>
          Apply
        </Text>
      </Pressable>
    </View>
  );
};

export default HeaderBar;
