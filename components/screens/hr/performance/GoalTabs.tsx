import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

export type PerfTab = "goals" | "reviews";

type GoalTabsProps = {
  activeTab: PerfTab;
  onChange: (tab: PerfTab) => void;
};

const GoalTabs = ({ activeTab, onChange }: GoalTabsProps) => {
  const surfaceSecondary = useThemeColor("surface-secondary");
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const tabs: { id: PerfTab; label: string; iconName: "target" | "star" }[] = [
    { id: "goals", label: "Goals & OKRs", iconName: "target" },
    { id: "reviews", label: "Reviews", iconName: "star" },
  ];

  return (
    <View
      style={{
        flexDirection: "row",
        backgroundColor: surfaceSecondary,
        borderRadius: 12,
        padding: 4,
        gap: 4,
      }}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <Pressable
            key={tab.id}
            onPress={() => onChange(tab.id)}
            style={{
              flex: 1,
              height: 40,
              borderRadius: 10,
              backgroundColor: isActive ? "#FFFFFF" : "transparent",
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "row",
              gap: 6,
              shadowColor: "#000000",
              shadowOpacity: isActive ? 0.08 : 0,
              shadowRadius: isActive ? 8 : 0,
              shadowOffset: { width: 0, height: 2 },
              elevation: isActive ? 2 : 0,
            }}
          >
            <StyledFeather
              name={tab.iconName}
              size={15}
              color={isActive ? "#0E0F0C" : mutedForeground}
            />
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 13,
                color: isActive ? "#0E0F0C" : mutedForeground,
              }}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

export default GoalTabs;
