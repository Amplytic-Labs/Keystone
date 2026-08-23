import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { Tabs } from "heroui-native";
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
      <Tabs
        animation="disable-all"
        variant="secondary"
        value={activeFilter}
        onValueChange={(value) => onFilterChange(value as string)}
      >
        <Tabs.List className="border-b-0">
          <Tabs.ScrollView
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-2 px-6 py-1"
          >
            <Tabs.Indicator />
            {filterOptions.map((filter) => (
              <Tabs.Trigger
                key={filter}
                value={filter}
                className="rounded-full"
              >
                {({ isSelected }) => (
                  <View
                    style={{
                      backgroundColor: isSelected ? "#0E0F0C" : "#FFFFFF",
                      borderRadius: 9999,
                      paddingHorizontal: 14,
                      paddingVertical: 8,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: "Inter-SemiBold",
                        fontSize: 12,
                        color: isSelected ? "#FFFFFF" : "#8A8A82",
                      }}
                    >
                      {filter}
                    </Text>
                  </View>
                )}
              </Tabs.Trigger>
            ))}
          </Tabs.ScrollView>
        </Tabs.List>
      </Tabs>

      <Tabs
        animation="disable-all"
        variant="secondary"
        value={activeCategory}
        onValueChange={(value) => onCategoryChange(value as string)}
      >
        <Tabs.List className="border-b-0 mt-3">
          <Tabs.ScrollView
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-2.5 px-6 py-1"
          >
            <Tabs.Indicator />
            {categories.map((category) => (
              <Tabs.Trigger
                key={category.label}
                value={category.label}
                className="rounded-2xl"
              >
                {({ isSelected }) => (
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                      paddingHorizontal: 16,
                      paddingVertical: 12,
                      borderRadius: 14,
                      backgroundColor: isSelected ? "#0E0F0C" : "#FFFFFF",
                    }}
                  >
                    <StyledFeather
                      name={category.icon as any}
                      size={18}
                      color={isSelected ? "#FFFFFF" : "#8A8A82"}
                    />
                    <Text
                      style={{
                        fontFamily: "Inter-SemiBold",
                        fontSize: 13,
                        color: isSelected ? "#FFFFFF" : "#0E0F0C",
                      }}
                    >
                      {category.label}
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

export default FilterPills;
