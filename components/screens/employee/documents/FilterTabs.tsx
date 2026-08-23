import React from "react";
import { View, Text } from "react-native";
import { Tabs } from "heroui-native";
import type { FilterTab } from "./data";

type FilterTabsProps = {
  tabs: FilterTab[];
  activeTab: string;
  onSelect: (id: string) => void;
};

const FilterTabs = ({ tabs, activeTab, onSelect }: FilterTabsProps) => {
  return (
    <View style={{ marginTop: 12 }}>
      <Tabs
        animation="disable-all"
        variant="secondary"
        value={activeTab}
        onValueChange={(value) => onSelect(value as string)}
      >
        <Tabs.List className="border-b-0">
          <Tabs.ScrollView
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-2 px-5 py-1"
          >
            <Tabs.Indicator />
            {tabs.map((tab) => (
              <Tabs.Trigger
                key={tab.id}
                value={tab.id}
                className="rounded-full"
              >
                {({ isSelected }) => (
                  <View
                    style={{
                      paddingVertical: 8,
                      paddingHorizontal: 16,
                      borderRadius: 9999,
                      backgroundColor: isSelected ? "#FFFFFF" : "transparent",
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: isSelected ? "Inter-SemiBold" : "Inter-Medium",
                        fontSize: 13,
                        color: isSelected ? "#0E0F0C" : "#8A8A82",
                      }}
                    >
                      {tab.label}
                    </Text>
                  </View>
                )}
              </Tabs.Trigger>
            ))}
          </Tabs.ScrollView>
        </Tabs.List>
      </Tabs>
    </View>
  );
};

export default FilterTabs;
