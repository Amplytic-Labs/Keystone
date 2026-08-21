import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type DemoHeaderProps = {
  onBack: () => void;
};

const DemoHeader = ({ onBack }: DemoHeaderProps) => {
  return (
    <View className="px-5 pt-3 pb-4">
      <Pressable
        onPress={onBack}
        className="self-start flex-row items-center gap-1.5 px-3 py-2 rounded-xl bg-surface border border-border mb-5"
        style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      >
        <StyledFeather
          name="chevron-left"
          size={16}
          className="text-foreground"
        />
        <Text className="text-[13px] font-semibold text-foreground" style={{fontFamily: "Inter-SemiBold"}}>
          Back to Welcome
        </Text>
      </Pressable>

      <View className="flex-row items-center gap-2.5 mb-1.5">
        <View className="w-9 h-9 rounded-xl bg-accent items-center justify-center">
          <StyledFeather
            name="layout"
            size={18}
            className="text-background"
          />
        </View>
        <Text
          className="text-[24px] font-bold text-foreground"
          style={{fontFamily: "SpaceGrotesk-Bold", letterSpacing: -0.5 }}
        >
          Demo Menu
        </Text>
      </View>

      <Text className="text-[13px] text-muted-foreground">
        Tap any screen to navigate to it for UI testing.
      </Text>
    </View>
  );
};

export default DemoHeader;
