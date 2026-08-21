import React from "react";
import { View, Text } from "react-native";
import { Tabs, useThemeColor } from "heroui-native";
import type { FilterType } from "./types";
import { FILTER_TABS } from "./data";

type FilterTabsProps = {
  activeFilter: FilterType;
  onSelect: (value: FilterType) => void;
  count: number;
};

const FilterTabs = ({ activeFilter, onSelect, count }: FilterTabsProps) => {
  const mutedForeground = useThemeColor("muted");
  return (
    <View style={{ paddingHorizontal: 24, paddingTop: 8, paddingBottom: 16 }}>
      <Tabs
        animation="disable-all"
        variant="secondary"
        value={activeFilter}
        onValueChange={(value) => onSelect(value as FilterType)}
      >
        <Tabs.List className="border-b-0">
          <Tabs.ScrollView
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-2.5 py-1 items-center"
          >
            <Tabs.Indicator />
            {FILTER_TABS.map((tab) => (
              <Tabs.Trigger
                key={tab.value}
                value={tab.value}
                className="rounded-2xl"
              >
                {({ isSelected }) => (
                  <View
                    style={{
                      height: 32,
                      paddingLeft: isSelected ? 20 : 16,
                      paddingRight: isSelected ? 20 : 16,
                      backgroundColor: isSelected ? "#0E0F0C" : "#FFFFFF",
                      borderRadius: 16,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: "Inter-SemiBold",
                        fontSize: 12,
                        color: isSelected ? "#FFFFFF" : "#0E0F0C",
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
      <Text
        style={{
          fontFamily: "Inter-Medium",
          fontSize: 12,
          color: mutedForeground,
          marginTop: 8,
        }}
      >
        {count} found
      </Text>
    </View>
  );
};

export default FilterTabs;
