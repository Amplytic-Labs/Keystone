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
      animation={{
        backgroundColor: { value: ["#E3E0D7", "#FF5A1F"] },
      }}
    >
      <Switch.Thumb
        className="w-[22px] h-[22px] bg-white rounded-full"
        animation={{
          left: { value: 3 },
        }}
      />
    </Switch>
  );
}

export default ToggleSwitch;
