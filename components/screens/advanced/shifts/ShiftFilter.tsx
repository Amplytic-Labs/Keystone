import React from "react";
import { View, Text, Pressable } from "react-native";
import { useThemeColor } from "heroui-native";

type ShiftFilterProps = {
  value: string;
  options: { value: string; label: string }[];
  onValueChange: (value: string) => void;
}

const ShiftFilter = ({ value, options, onValueChange }: ShiftFilterProps) => {
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");
  return (
    <View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <Text style={{ fontFamily: "Inter-Medium", fontSize: 12, color: mutedForeground }}>
          Filter
        </Text>
      </View>
      <ScrollViewHorizontal
        options={options}
        value={value}
        surface={surface}
        surfaceSecondary={surfaceSecondary}
        onValueChange={onValueChange}
      />
    </View>
  );
};

const ScrollViewHorizontal = ({
  options,
  value,
  surface,
  surfaceSecondary,
  onValueChange,
}: {
  options: { value: string; label: string }[];
  value: string;
  surface: string;
  surfaceSecondary: string;
  onValueChange: (value: string) => void;
}) => {
  return (
    <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
      {options.map((opt) => {
        const isSelected = value === opt.value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onValueChange(opt.value)}
            style={({ pressed }) => ({
              opacity: pressed ? 0.85 : 1,
              paddingVertical: 8,
              paddingHorizontal: 14,
              borderRadius: 14,
              backgroundColor: isSelected ? "#0E0F0C" : surface,
              borderWidth: 1.5,
              borderColor: isSelected ? "#0E0F0C" : surfaceSecondary,
            })}
          >
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 12,
                color: isSelected ? "#FFFFFF" : "#0E0F0C",
              }}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

export default ShiftFilter;
