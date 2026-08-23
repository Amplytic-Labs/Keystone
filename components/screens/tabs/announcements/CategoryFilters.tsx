import React from "react";
import { View, Text } from "react-native";
import { Tabs } from "heroui-native";
import type { Category } from "./types";

type CategoryFiltersProps = {
  categories: Category[];
  activeCategory: string;
  onSelect: (id: string) => void;
};

const CategoryFilters = ({
  categories,
  activeCategory,
  onSelect,
}: CategoryFiltersProps) => {
  return (
    <View className="px-6 mt-5">
      <Tabs
        animation="disable-all"
        variant="secondary"
        value={activeCategory}
        onValueChange={(value) => onSelect(value as string)}
      >
        <Tabs.List className="border-b-0">
          <Tabs.ScrollView
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-2 py-1"
          >
            <Tabs.Indicator />
            {categories.map((cat) => (
              <Tabs.Trigger
                key={cat.id}
                value={cat.id}
                className="rounded-full"
              >
                {({ isSelected }) => (
                  <View
                    className={`flex-row items-center gap-1.5 py-2.5 px-3.5 rounded-full ${
                      isSelected ? "bg-foreground" : "bg-surface"
                    }`}
                  >
                    <Text
                      className={`text-[12px] font-semibold ${
                        isSelected ? "text-surface" : "text-muted-foreground"
                      }`}
                    >
                      {cat.label}
                    </Text>
                    {cat.count !== undefined && (
                      <View
                        className={`px-1.5 py-0.5 rounded-full items-center justify-center ${
                          isSelected ? "bg-surface/20" : "bg-background"
                        }`}
                      >
                        <Text
                          className={`text-[10px] font-semibold ${
                            isSelected ? "text-surface" : "text-muted-foreground"
                          }`}
                        >
                          {cat.count}
                        </Text>
                      </View>
                    )}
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

export default CategoryFilters;
