import React from "react";
import { Text, Pressable } from "react-native";
import { useThemeColor } from "heroui-native";

const COMPANY_SIZES = ["1-10", "11-50", "51-200", "200+"];

type CompanySizeSelectorProps = {
  value: string;
  onChange: (size: string) => void;
};

const CompanySizeSelector = ({ value, onChange }: CompanySizeSelectorProps) => {
  const border = useThemeColor("border");
  return (
    <Pressable
      className="flex-row gap-2.5"
      onPress={(e) => e}
      style={{ pointerEvents: "box-none" }}
    >
      {COMPANY_SIZES.map((size) => {
        const selected = value === size;
        return (
          <Pressable
            key={size}
            onPress={() => onChange(size)}
            className="flex-1 h-12 rounded-full items-center justify-center"
            style={{
              backgroundColor: selected ? "#0E0F0C" : "#FFFFFF",
              borderWidth: selected ? 0 : 1,
              borderColor: border,
            }}
          >
            <Text
              className="text-sm font-semibold"
              style={{fontFamily: "Inter-SemiBold", color: selected ? "#FFFFFF" : "#0E0F0C" }}
            >
              {size}
            </Text>
          </Pressable>
        );
      })}
    </Pressable>
  );
};

export default CompanySizeSelector;
