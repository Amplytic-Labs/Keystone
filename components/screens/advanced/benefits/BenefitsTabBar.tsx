import React from "react";
import { View, Text, Pressable } from "react-native";
import { useThemeColor } from "heroui-native";
import type { BenefitTab } from "./data";
import { BENEFIT_TABS } from "./data";

type BenefitsTabBarProps = {
  value: BenefitTab;
  onChange: (value: BenefitTab) => void;
};

const BenefitsTabBar = ({ value, onChange }: BenefitsTabBarProps) => {
  const surfaceSecondary = useThemeColor("surface-secondary");
  return (
    <View
      style={{
        marginHorizontal: 24,
        marginBottom: 16,
        flexDirection: "row",
        backgroundColor: surfaceSecondary,
        borderRadius: 14,
        padding: 4,
        gap: 4,
      }}
    >
      {BENEFIT_TABS.map((tab) => {
        const isActive = value === tab.key;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onChange(tab.key)}
            style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.85 : 1 })}
          >
            <View
              style={{
                paddingVertical: 10,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 10,
                backgroundColor: isActive ? "#0E0F0C" : "transparent",
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 12,
                  color: isActive ? "#FFFFFF" : "#8A8A82",
                }}
              >
                {tab.label}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
};

export default BenefitsTabBar;
