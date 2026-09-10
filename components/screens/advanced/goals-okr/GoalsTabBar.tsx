import React from "react";
import { View, Text, Pressable } from "react-native";
import { useThemeColor } from "heroui-native";
import { goalTabs, type GoalTabId } from "./data";

type GoalsTabBarProps = { value: GoalTabId; onChange: (v: GoalTabId) => void };

const GoalsTabBar = ({ value, onChange }: GoalsTabBarProps) => {
  const surface = useThemeColor("surface");
  return (
    <View style={{ paddingHorizontal: 24 }}>
      <View style={{ flexDirection: "row", backgroundColor: surface, borderRadius: 14, padding: 4, gap: 4 }}>
        {goalTabs.map((tab) => {
          const isActive = value === tab.id;
          return (
            <Pressable key={tab.id} onPress={() => onChange(tab.id)} style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.85 : 1 })}>
              <View style={{ height: 40, borderRadius: 10, backgroundColor: isActive ? "#0E0F0C" : "transparent", alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: isActive ? "#FFFFFF" : "#8A8A82" }}>{tab.label}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};
export default GoalsTabBar;
