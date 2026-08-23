import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { STAGE_FILTERS } from "./data";

type StageFilterProps = {
  activeStage: string;
  onChange: (stage: string) => void;
};

const StageFilter = ({ activeStage, onChange }: StageFilterProps) => {
  return (
    <View style={{ paddingLeft: 20, paddingRight: 4, paddingBottom: 20 }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingRight: 16, gap: 8 }}
      >
        {STAGE_FILTERS.map((stage) => {
          const isActive = activeStage === stage;
          return (
            <Pressable
              key={stage}
              onPress={() => onChange(stage)}
              style={({ pressed }) => ({
                opacity: pressed ? 0.85 : 1,
                paddingVertical: 10,
                paddingHorizontal: 18,
                backgroundColor: isActive ? "#0E0F0C" : "#FFFFFF",
                borderRadius: 20,
              })}
            >
              <Text
                style={{
                  fontFamily: isActive ? "Inter-SemiBold" : "Inter-Medium",
                  fontSize: 12,
                  color: isActive ? "#FFFFFF" : "#0E0F0C",
                }}
              >
                {stage}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default StageFilter;
