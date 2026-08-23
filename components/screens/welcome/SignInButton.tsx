import React from "react";
import { Text, Pressable, type PressableProps } from "react-native";

type SignInButtonProps = {
  onPress: () => void;
};

const SignInButton = ({ onPress }: SignInButtonProps) => {
  return (
    <Pressable
      onPress={onPress}
      className="px-5 py-2.5 rounded-xl bg-surface border border-border items-center justify-center"
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
    >
      <Text className="text-[13px] font-semibold text-foreground tracking-[0.3px]" style={{fontFamily: "Inter-SemiBold"}}>
        Sign In
      </Text>
    </Pressable>
  );
};

export default SignInButton;
