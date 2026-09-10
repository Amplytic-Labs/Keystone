import React from "react";
import { Text, Pressable } from "react-native";
import MicrosoftLogo from "@/assets/icons/microsoft.svg";

type MicrosoftButtonProps = {
  onPress: () => void;
};

const MicrosoftButton = ({ onPress }: MicrosoftButtonProps) => {
  return (
    <Pressable
      onPress={onPress}
      className="flex-1 h-[54px] flex-row items-center justify-center gap-2.5 bg-surface rounded-2xl"
      style={({ pressed }) => ({
        borderWidth: 1.5,
        borderColor: pressed ? "#0E0F0C" : "#E3E0D7",
      })}
    >
      <MicrosoftLogo width={18} height={18} />
      <Text className="text-sm font-semibold text-foreground" style={{fontFamily: "Inter-SemiBold"}}>Microsoft</Text>
    </Pressable>
  );
};

export default MicrosoftButton;
