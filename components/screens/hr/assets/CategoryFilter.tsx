import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { CATEGORIES } from "./data";

type CategoryFilterProps = {
  activeCategory: string;
  onChange: (category: string) => void;
};

const CategoryFilter = ({ activeCategory, onChange }: CategoryFilterProps) => {
  return (
    <View style={{ paddingLeft: 20, paddingRight: 4, marginBottom: 20 }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingRight: 16, gap: 10 }}
      >
        {CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.label;
          return (
            <Pressable
              key={cat.label}
              onPress={() => onChange(cat.label)}
              style={({ pressed }) => ({
                opacity: pressed ? 0.85 : 1,
                height: 32,
                paddingHorizontal: 18,
                backgroundColor: isActive ? "#0E0F0C" : "#FFFFFF",
                borderRadius: 16,
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "row",
                gap: 6,
              })}
            >
              {cat.emoji ? (
                <Text style={{ fontSize: 12 }}>{cat.emoji}</Text>
              ) : null}
              <Text
                style={{
                  fontFamily: isActive ? "Inter-SemiBold" : "Inter-Medium",
                  fontSize: 12,
                  color: isActive ? "#FFFFFF" : "#0E0F0C",
                }}
              >
                {cat.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default CategoryFilter;
