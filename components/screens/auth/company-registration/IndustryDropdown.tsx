import React from "react";
import { View, Text } from "react-native";
import { Select } from "heroui-native";

const INDUSTRIES = [
  "Technology",
  "Healthcare",
  "Finance",
  "Education",
  "Retail",
  "Manufacturing",
  "Consulting",
  "Other",
];

type IndustryOption = {
  value: string;
  label: string;
};

const OPTIONS: IndustryOption[] = INDUSTRIES.map((industry) => ({
  value: industry,
  label: industry,
}));

type IndustryDropdownProps = {
  value: string;
  onChange: (industry: string) => void;
};

const IndustryDropdown = ({ value, onChange }: IndustryDropdownProps) => {
  const selectedOption: IndustryOption | undefined = value
    ? { value, label: value }
    : undefined;

  return (
    <Select
      animation="disable-all"
      value={selectedOption}
      onValueChange={(option) => {
        if (option) {
          onChange((option as IndustryOption).value);
        }
      }}
    >
      <Select.Trigger variant="unstyled">
        <View
          className="w-full h-[52px] px-[18px] bg-surface rounded-2xl flex-row items-center justify-between"
          style={{
            borderWidth: value ? 2 : 1.5,
            borderColor: value ? "#FF5A1F" : "#E3E0D7",
          }}
        >
          <Select.Value
            placeholder="Select industry..."
            className="text-[15px] text-foreground"
          />
          <Select.TriggerIndicator />
        </View>
      </Select.Trigger>
      <Select.Portal>
        <Select.Overlay />
        <Select.Content presentation="popover" width="trigger" placement="bottom">
          {OPTIONS.map((option) => (
            <Select.Item
              key={option.value}
              value={option.value}
              label={option.label}
            >
              <Text className="text-[15px] text-foreground">{option.label}</Text>
              <Select.ItemIndicator />
            </Select.Item>
          ))}
        </Select.Content>
      </Select.Portal>
    </Select>
  );
};

export default IndustryDropdown;
