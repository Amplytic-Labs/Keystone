import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { CATEGORIES } from "./data";

type CategoryFilterProps = {
  activeCategory: string;
  onChange: (category: string) => void;
};

const CategoryFilter = ({ activeCategory, onChange }: CategoryFilterProps) => {
  return (
    <View style={{ paddingLeft: 20, paddingRight: 4 }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingRight: 16, gap: 8 }}
      >
        {CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat;
          return (
            <Pressable
              key={cat}
              onPress={() => onChange(cat)}
              style={({ pressed }) => ({
                opacity: pressed ? 0.85 : 1,
                paddingVertical: 10,
                paddingHorizontal: 16,
                borderRadius: 9999,
                backgroundColor: isActive ? "#0E0F0C" : "#FFFFFF",
              })}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 12,
                  color: isActive ? "#FFFFFF" : "#8A8A82",
                }}
              >
                {cat}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default CategoryFilter;
