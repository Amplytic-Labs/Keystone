import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { filterOptions, categories } from "./data";

const StyledFeather = withUniwind(Feather);

type FilterPillsProps = {
  activeFilter: string;
  onFilterChange: (filter: string) => void;
  activeCategory: string;
  onCategoryChange: (category: string) => void;
};

const FilterPills = ({
  activeFilter,
  onFilterChange,
  activeCategory,
  onCategoryChange,
}: FilterPillsProps) => {
  return (
    <View style={{ marginBottom: 20 }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 24, gap: 8 }}
      >
        {filterOptions.map((filter) => {
          const isActive = activeFilter === filter;
          return (
            <Pressable
              key={filter}
              onPress={() => onFilterChange(filter)}
              hitSlop={4}
              style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
            >
              <View
                style={{
                  backgroundColor: isActive ? "#0E0F0C" : "#FFFFFF",
                  borderRadius: 9999,
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 12,
                    color: isActive ? "#FFFFFF" : "#8A8A82",
                  }}
                >
                  {filter}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 24, gap: 10, marginTop: 12 }}
      >
        {categories.map((category) => {
          const isActive = activeCategory === category.label;
          return (
            <Pressable
              key={category.label}
              onPress={() => onCategoryChange(category.label)}
              hitSlop={4}
              style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  borderRadius: 14,
                  backgroundColor: isActive ? "#0E0F0C" : "#FFFFFF",
                }}
              >
                <StyledFeather
                  name={category.icon as any}
                  size={18}
                  color={isActive ? "#FFFFFF" : "#8A8A82"}
                />
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 13,
                    color: isActive ? "#FFFFFF" : "#0E0F0C",
                  }}
                >
                  {category.label}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default FilterPills;
