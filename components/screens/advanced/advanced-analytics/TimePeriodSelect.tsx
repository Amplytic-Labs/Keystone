import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { TimePeriod } from "./types";
import { TIME_PERIODS } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type TimePeriodSelectProps = {
  value: TimePeriod;
  onChange: (value: TimePeriod) => void;
};

const TimePeriodSelect = ({ value, onChange }: TimePeriodSelectProps) => {
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");
  const foreground = useThemeColor("foreground");
  return (
    <View
      style={{
        paddingHorizontal: 24,
        marginTop: 20,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 12,
          backgroundColor: surface,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <StyledFeather name="calendar" size={18} color="#0E0F0C" />
      </View>
      <View style={{ flex: 1, flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
        {TIME_PERIODS.map((p) => {
          const isSelected = value.value === p.value;
          return (
            <Pressable
              key={p.value}
              onPress={() => onChange(p)}
              style={({ pressed }) => ({
                opacity: pressed ? 0.85 : 1,
                paddingVertical: 8,
                paddingHorizontal: 14,
                borderRadius: 12,
                backgroundColor: isSelected ? "#0E0F0C" : surface,
                borderWidth: 1.5,
                borderColor: isSelected ? "#0E0F0C" : surfaceSecondary,
              })}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 12,
                  color: isSelected ? "#FFFFFF" : foreground,
                }}
              >
                {p.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

export default TimePeriodSelect;
