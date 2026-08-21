import React from "react";
import { View, Text, Pressable } from "react-native";
import { ControlField, Label, Checkbox } from "heroui-native";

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
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: 4 }}>
      <ControlField isSelected={rememberMe} onSelectedChange={onToggleRemember} animation="disable-all">
        <ControlField.Indicator>
          <Checkbox />
        </ControlField.Indicator>
        <Label>
          <Label.Text style={{ fontFamily: "Inter-Medium", fontSize: 14, color: "#0E0F0C" }}>
            Remember me
          </Label.Text>
        </Label>
      </ControlField>

      <Pressable onPress={onForgotPassword} hitSlop={8}>
        <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FF5A1F" }}>
          Forgot password?
        </Text>
      </Pressable>
    </View>
  );
};

export default RememberForgotRow;
