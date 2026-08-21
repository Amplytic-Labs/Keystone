import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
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
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8, paddingBottom: 4 }}
      >
        {categories.map((cat) => {
          const active = activeCategory === cat.id;
          return (
            <Pressable
              key={cat.id}
              onPress={() => onSelect(cat.id)}
              hitSlop={4}
              className={`flex-row items-center gap-1.5 py-2.5 px-3.5 rounded-full ${
                active ? "bg-foreground" : "bg-surface"
              }`}
              style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
            >
              <Text
                className={`text-[12px] font-semibold ${
                  active ? "text-surface" : "text-muted-foreground"
                }`}
              >
                {cat.label}
              </Text>
              {cat.count !== undefined && (
                <View
                  className={`px-1.5 py-0.5 rounded-full items-center justify-center ${
                    active ? "bg-surface/20" : "bg-background"
                  }`}
                >
                  <Text
                    className={`text-[10px] font-semibold ${
                      active ? "text-surface" : "text-muted-foreground"
                    }`}
                  >
                    {cat.count}
                  </Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default CategoryFilters;
