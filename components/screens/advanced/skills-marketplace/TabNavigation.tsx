import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { Tabs } from "heroui-native";
import { TABS } from "./data";
import type { TabId } from "./types";

const StyledFeather = withUniwind(Feather);

type TabNavigationProps = {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
};

const TabNavigation = ({ activeTab, onTabChange }: TabNavigationProps) => {
  return (
    <View style={{ paddingHorizontal: 24, marginTop: 18 }}>
      <View className="bg-surface rounded-[12px] p-1">
        <Tabs value={activeTab} onValueChange={(v) => onTabChange(v as TabId)} animation="disable-all">
          <Tabs.List className="flex-row gap-1.5">
            <Tabs.Indicator />
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <Tabs.Trigger
                  key={tab.id}
                  value={tab.id}
                  className={`flex-1 rounded-[10px] py-2.5 flex-row items-center justify-center gap-1 ${
                    isActive ? "bg-foreground" : "bg-transparent"
                  }`}
                >
                  <StyledFeather
                    name={tab.iconName}
                    size={13}
                    color={isActive ? "#FFFFFF" : "#8A8A82"}
                  />
                  <Text
                    style={{
                      fontFamily: "Inter-SemiBold",
                      fontSize: 11,
                      fontWeight: 600,
                      color: isActive ? "#FFFFFF" : "#8A8A82",
                    }}
                  >
                    {tab.label}
                  </Text>
                </Tabs.Trigger>
              );
            })}
          </Tabs.List>
        </Tabs>
      </View>
    </View>
  );
};

export default TabNavigation;
