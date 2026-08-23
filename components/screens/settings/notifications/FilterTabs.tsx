import React from "react";
import { ScrollView, Pressable, View, Text } from "react-native";
import type { FilterTab } from "./types";

type FilterTabsProps = {
  tabs: FilterTab[];
  activeTab: string;
  onSelect: (id: string) => void;
};

export function FilterTabs({ tabs, activeTab, onSelect }: FilterTabsProps) {
  return (
    <View style={{ paddingHorizontal: 24, marginBottom: 20 }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8, paddingBottom: 4 }}
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <Pressable
              key={tab.id}
              onPress={() => onSelect(tab.id)}
              hitSlop={4}
              style={({ pressed }) => ({
                paddingVertical: 10,
                paddingHorizontal: 20,
                borderRadius: 9999,
                backgroundColor: active ? "#0E0F0C" : "#FFFFFF",
                opacity: pressed ? 0.85 : 1,
              })}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 13,
                  fontWeight: "600",
                  color: active ? "#FFFFFF" : "#0E0F0C",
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
}

export default FilterTabs;
