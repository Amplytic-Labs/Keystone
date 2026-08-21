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
      className="w-full h-[54px] rounded-2xl bg-foreground flex-row items-center justify-center gap-2.5"
      style={({ pressed }) => ({ opacity: pressed ? 0.92 : 1 })}
    >
      <Text className="text-[15px] font-semibold text-background tracking-[0.3px]" style={{fontFamily: "Inter-SemiBold"}}>
        Get Started Free
      </Text>
      <StyledFeather
        name="arrow-right"
        size={17}
        className="text-background"
      />
    </Pressable>
  );
};

export default GetStartedButton;
