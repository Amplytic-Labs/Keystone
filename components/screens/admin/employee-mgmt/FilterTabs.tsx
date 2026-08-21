import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import type { FilterType } from "./types";
import { FILTER_TABS } from "./data";

type FilterTabsProps = {
  activeFilter: FilterType;
  onSelect: (value: FilterType) => void;
  count: number;
};

const FilterTabs = ({ activeFilter, onSelect, count }: FilterTabsProps) => {
  return (
    <View style={{ paddingHorizontal: 24, paddingTop: 8, paddingBottom: 16 }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 10, alignItems: "center" }}
      >
        {FILTER_TABS.map((tab) => {
          const isActive = activeFilter === tab.value;
          return (
            <Pressable
              key={tab.value}
              onPress={() => onSelect(tab.value)}
              hitSlop={4}
              style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
            >
              <View
                style={{
                  height: 32,
                  paddingLeft: isActive ? 20 : 16,
                  paddingRight: isActive ? 20 : 16,
                  backgroundColor: isActive ? "#0E0F0C" : "#FFFFFF",
                  borderRadius: 16,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 12,
                    color: isActive ? "#FFFFFF" : "#0E0F0C",
                  }}
                >
                  {tab.label}
                </Text>
              </View>
            </Pressable>
          );
        })}
        <Text
          style={{
            fontFamily: "Inter-Medium",
            fontSize: 12,
            color: "#8A8A82",
            marginLeft: "auto",
          }}
        >
          {count} found
        </Text>
      </ScrollView>
    </View>
  );
};

export default FilterTabs;
