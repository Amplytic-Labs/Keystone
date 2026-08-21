import React from "react";
import { View, Text, Pressable } from "react-native";

type RememberForgotRowProps = {
  rememberMe: boolean;
  onToggleRemember: () => void;
  onForgotPassword: () => void;
};

const RememberForgotRow = ({
  rememberMe,
  onToggleRemember,
  onForgotPassword,
}: RememberForgotRowProps) => {
  return (
    <View className="flex-row items-center justify-between pt-1">
      <Pressable
        onPress={onToggleRemember}
        hitSlop={8}
        className="flex-row items-center gap-2.5"
      >
        <View
          className="w-[22px] h-[22px] rounded-[7px] items-center justify-center"
          style={{
            borderWidth: 2,
            borderColor: rememberMe ? "#FF5A1F" : "#C4C4BE",
            backgroundColor: rememberMe ? "#FF5A1F" : "transparent",
          }}
        >
          {rememberMe && (
            <View
              style={{
                width: 6,
                height: 10,
                borderLeftWidth: 2,
                borderBottomWidth: 2,
                borderColor: "#FFFFFF",
                transform: [{ rotate: "45deg" }],
                marginLeft: 1,
                marginTop: -2,
              }}
            />
          )}
        </View>
        <Text className="text-sm font-medium text-foreground" style={{fontFamily: "Inter-Medium"}}>Remember me</Text>
      </Pressable>

      <Pressable onPress={onForgotPassword} hitSlop={8}>
        <Text className="text-sm font-semibold text-accent" style={{fontFamily: "Inter-SemiBold"}}>Forgot password?</Text>
      </Pressable>
    </View>
  );
};

export default RememberForgotRow;
