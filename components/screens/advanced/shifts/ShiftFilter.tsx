import React from "react";
import { View, Text } from "react-native";
import { Select, useThemeColor } from "heroui-native";
import { shiftLegend, type ShiftType } from "./data";

type SelectOption = { value: string; label: string } | undefined;

type ShiftFilterProps = {
  value: string;
  onValueChange: (value: string) => void;
};

const filterOptions: { value: string; label: string }[] = [
  { value: "all", label: "All Shifts" },
  ...shiftLegend
    .filter((item) => item.type !== "Off")
    .map((item) => ({ value: (item.type as ShiftType).toLowerCase(), label: item.type })),
];

const ShiftFilter = ({ value, onValueChange }: ShiftFilterProps) => {
  const mutedForeground = useThemeColor("muted");
  const selectedOption = filterOptions.find((opt) => opt.value === value);

  const handleValueChange = (option: SelectOption) => {
    if (option) {
      onValueChange(option.value);
    }
  };

  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      <Text
        style={{
          fontFamily: "Inter-Medium",
          fontSize: 12,
          color: mutedForeground,
        }}
      >
        Filter
      </Text>
      <View style={{ flex: 1, maxWidth: 200 }}>
        <Select value={selectedOption} onValueChange={handleValueChange}>
          <Select.Trigger variant="default" className="bg-surface border border-border">
            <Select.Value placeholder="All Shifts" className="text-foreground" />
            <Select.TriggerIndicator />
          </Select.Trigger>
          <Select.Portal>
            <Select.Overlay />
            <Select.Content presentation="popover" width="trigger">
              {filterOptions.map((option) => (
                <Select.Item key={option.value} value={option.value} label={option.label} />
              ))}
            </Select.Content>
          </Select.Portal>
        </Select>
      </View>
    </View>
  );
};

export default ShiftFilter;
