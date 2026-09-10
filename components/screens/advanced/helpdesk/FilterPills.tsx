import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";
import { CATEGORY_OPTIONS } from "./data";

const StyledFeather = withUniwind(Feather);

type FilterPillsProps = {
  activeCategory: string;
  onCategoryChange: (category: string) => void;
}

const FilterPills = ({ activeCategory, onCategoryChange }: FilterPillsProps) => {
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");
  const foreground = useThemeColor("foreground");
  return (
    <View style={{ paddingBottom: 16 }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 10, paddingHorizontal: 24, paddingVertical: 4 }}
      >
        <Pressable
          onPress={() => onCategoryChange("all")}
          style={({ pressed }) => ({
            opacity: pressed ? 0.9 : 1,
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            paddingHorizontal: 14,
            paddingVertical: 10,
            borderRadius: 9999,
            backgroundColor: activeCategory === "all" ? "#0E0F0C" : surface,
            borderWidth: 1.5,
            borderColor: activeCategory === "all" ? "#0E0F0C" : surfaceSecondary,
          })}
        >
          <StyledFeather name="layers" size={14} color={activeCategory === "all" ? "#FFFFFF" : "#8A8A82"} />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 12,
              color: activeCategory === "all" ? "#FFFFFF" : foreground,
            }}
          >
            All
          </Text>
        </Pressable>
        {CATEGORY_OPTIONS.map((category) => {
          const isSelected = activeCategory === category.value;
          return (
            <Pressable
              key={category.value}
              onPress={() => onCategoryChange(category.value)}
              style={({ pressed }) => ({
                opacity: pressed ? 0.9 : 1,
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                paddingHorizontal: 14,
                paddingVertical: 10,
                borderRadius: 9999,
                backgroundColor: isSelected ? "#0E0F0C" : surface,
                borderWidth: 1.5,
                borderColor: isSelected ? "#0E0F0C" : surfaceSecondary,
              })}
            >
              <StyledFeather
                name={category.icon as any}
                size={14}
                color={isSelected ? "#FFFFFF" : "#8A8A82"}
              />
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 12,
                  color: isSelected ? "#FFFFFF" : foreground,
                }}
              >
                {category.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default FilterPills;
