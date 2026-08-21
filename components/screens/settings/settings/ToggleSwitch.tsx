import React from "react";
import { Switch } from "heroui-native";

type ToggleSwitchProps = {
  value: boolean;
  onChange: (value: boolean) => void;
};

export function ToggleSwitch({ value, onChange }: ToggleSwitchProps) {
  return (
    <Switch
      isSelected={value}
      onSelectedChange={onChange}
      className="w-[48px] h-[28px] rounded-[14px]"
    >
      <Switch.Thumb className="w-[22px] h-[22px] bg-white rounded-full" />
    </Switch>
  );
}

export default ToggleSwitch;
