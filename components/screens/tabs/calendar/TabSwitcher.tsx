import React from "react";
import { View, Text, Pressable } from "react-native";
import { type LeaveTab } from "./data";

type TabItem = {
  id: LeaveTab;
  label: string;
};

const TABS: TabItem[] = [
  { id: "myleave", label: "My Leave" },
  { id: "calendar", label: "Calendar" },
  { id: "team", label: "Team" },
];

type TabSwitcherProps = {
  activeTab: LeaveTab;
  onChange: (tab: LeaveTab) => void;
};

const TabSwitcher = ({ activeTab, onChange }: TabSwitcherProps) => {
  return (
    <View className="px-6 pb-4">
      <View className="flex-row p-1 gap-1 rounded-[12px] bg-surface-secondary">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <Pressable
              key={tab.id}
              onPress={() => onChange(tab.id)}
              className="flex-1 py-2.5 px-4 rounded-[10px] items-center justify-center"
              style={{
                backgroundColor: isActive ? "#FFFFFF" : "transparent",
                shadowColor: "#000000",
                shadowOpacity: isActive ? 0.08 : 0,
                shadowRadius: isActive ? 8 : 0,
                shadowOffset: { width: 0, height: 2 },
                elevation: isActive ? 2 : 0,
              }}
            >
              <Text
                className="text-[13px] font-semibold"
                style={{fontFamily: "Inter-SemiBold", color: isActive ? "#0E0F0C" : "#8A8A82" }}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

export default TabSwitcher;
