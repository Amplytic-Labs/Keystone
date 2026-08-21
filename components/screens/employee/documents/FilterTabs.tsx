import React from "react";
import { View, ScrollView, Pressable, Text } from "react-native";
import type { FilterTab } from "./data";

type FilterTabsProps = {
  tabs: FilterTab[];
  activeTab: string;
  onSelect: (id: string) => void;
};

const FilterTabs = ({ tabs, activeTab, onSelect }: FilterTabsProps) => {
  return (
    <View style={{ marginTop: 12 }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          gap: 8,
          paddingVertical: 4,
        }}
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <Pressable
              key={tab.id}
              onPress={() => onSelect(tab.id)}
              hitSlop={4}
              style={({ pressed }) => ({
                paddingVertical: 8,
                paddingHorizontal: 16,
                borderRadius: 9999,
                backgroundColor: active ? "#FFFFFF" : "transparent",
                opacity: pressed ? 0.9 : 1,
              })}
            >
              <Text
                style={{
                  fontFamily: active ? "Inter-SemiBold" : "Inter-Medium",
                  fontSize: 13,
                  color: active ? "#0E0F0C" : "#8A8A82",
                }}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default FilterTabs;
