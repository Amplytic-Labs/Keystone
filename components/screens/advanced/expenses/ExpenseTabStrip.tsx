import React from "react";
import { View, Text, Pressable } from "react-native";
import { EXPENSE_TABS, type ExpenseTabId } from "./data";
import { useThemeColor } from "heroui-native";

type ExpenseTabStripProps = {
  value: ExpenseTabId;
  onChange: (value: ExpenseTabId) => void;
};

const ExpenseTabStrip = ({ value, onChange }: ExpenseTabStripProps) => {
  const border = useThemeColor("border");
  return (
    <View
      style={{
        flexDirection: "row",
        borderBottomWidth: 1,
        borderBottomColor: border,
        gap: 4,
      }}
    >
      {EXPENSE_TABS.map((tab) => {
        const isActive = value === tab.id;
        return (
          <Pressable
            key={tab.id}
            onPress={() => onChange(tab.id)}
            hitSlop={4}
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
          >
            <View style={{ paddingHorizontal: 16, paddingVertical: 8, alignItems: "center" }}>
              <Text
                style={{
                  fontFamily: isActive ? "Inter-SemiBold" : "Inter-Medium",
                  fontSize: 13,
                  color: isActive ? "#0E0F0C" : "#8A8A82",
                }}
              >
                {tab.label}
              </Text>
              {isActive ? (
                <View
                  style={{
                    position: "absolute",
                    bottom: 0,
                    width: 24,
                    height: 3,
                    borderRadius: 2,
                    backgroundColor: "#0E0F0C",
                  }}
                />
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
};

export default ExpenseTabStrip;
