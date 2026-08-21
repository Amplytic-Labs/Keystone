import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";

type DepartmentFilterPillsProps = {
  departments: string[];
  active: string;
  onSelect: (department: string) => void;
};

const DepartmentFilterPills = ({
  departments,
  active,
  onSelect,
}: DepartmentFilterPillsProps) => {
  return (
    <View className="pt-2 pb-5 px-6">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
      >
        <View className="flex-row items-center gap-2.5">
          {departments.map((dept) => {
            const isActive = dept === active;
            return (
              <Pressable
                key={dept}
                onPress={() => onSelect(dept)}
                className={`h-8 rounded-2xl items-center justify-center ${
                  isActive ? "px-5 bg-foreground" : "px-4 bg-surface"
                }`}
                style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
              >
                <Text
                  className={`text-[12px] font-semibold ${
                    isActive ? "text-background" : "text-foreground"
                  }`}
                >
                  {dept}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};

export default DepartmentFilterPills;
