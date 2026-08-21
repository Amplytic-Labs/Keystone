import React from "react";
import { View, Text, Pressable } from "react-native";
import { ControlField, Label, Checkbox, useThemeColor } from "heroui-native";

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
  const foreground = useThemeColor("foreground");
  const accent = useThemeColor("accent");
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: 4 }}>
      <ControlField isSelected={rememberMe} onSelectedChange={onToggleRemember} animation="disable-all">
        <ControlField.Indicator>
          <Checkbox />
        </ControlField.Indicator>
        <Label>
          <Label.Text style={{ fontFamily: "Inter-Medium", fontSize: 14, color: foreground }}>
            Remember me
          </Label.Text>
        </Label>
      </ControlField>

      <Pressable onPress={onForgotPassword} hitSlop={8}>
        <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: accent }}>
          Forgot password?
        </Text>
      </Pressable>
    </View>
  );
};

export default RememberForgotRow;
