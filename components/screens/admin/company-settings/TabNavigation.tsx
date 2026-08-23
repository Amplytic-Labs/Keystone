import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { ComponentProps } from "react";
import type { TabId } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type IconName = ComponentProps<typeof Feather>["name"];

type Tab = {
  id: TabId;
  label: string;
  iconName: IconName;
};

const TABS: Tab[] = [
  { id: "general", label: "General", iconName: "briefcase" },
  { id: "departments", label: "Departments", iconName: "users" },
  { id: "locations", label: "Locations", iconName: "map-pin" },
  { id: "policies", label: "Policies", iconName: "file-text" },
];

type TabNavigationProps = {
  activeTab: TabId;
  onSelect: (tab: TabId) => void;
};

const TabNavigation = ({ activeTab, onSelect }: TabNavigationProps) => {
  const surface = useThemeColor("surface");
  return (
    <View style={{ paddingHorizontal: 20, marginBottom: 16 }}>
      <View
        style={{
          flexDirection: "row",
          backgroundColor: surface,
          borderRadius: 14,
          padding: 4,
          gap: 4,
        }}
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <Pressable
              key={tab.id}
              onPress={() => onSelect(tab.id)}
              hitSlop={2}
              style={{ flex: 1 }}
            >
              <View
                style={{
                  paddingVertical: 10,
                  paddingHorizontal: 8,
                  borderRadius: 10,
                  backgroundColor: isActive ? "#0E0F0C" : "transparent",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                <StyledFeather
                  name={tab.iconName}
                  size={16}
                  color={isActive ? "#FFFFFF" : "#8A8A82"}
                />
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 11,
                    color: isActive ? "#FFFFFF" : "#8A8A82",
                    textAlign: "center",
                  }}
                  numberOfLines={1}
                >
                  {tab.label}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

export default TabNavigation;
