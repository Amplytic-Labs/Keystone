import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { PERIODS } from "./data";

type PeriodFilterProps = {
  activePeriod: string;
  onChange: (period: string) => void;
};

const PeriodFilter = ({ activePeriod, onChange }: PeriodFilterProps) => {
  return (
    <View style={{ paddingLeft: 20, paddingRight: 4, paddingBottom: 16 }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingRight: 16, gap: 8 }}
      >
        {PERIODS.map((period) => {
          const isActive = activePeriod === period;
          return (
            <Pressable
              key={period}
              onPress={() => onChange(period)}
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
                  fontFamily: isActive ? "Inter-SemiBold" : "Inter-Medium",
                  fontSize: 12,
                  color: isActive ? "#FFFFFF" : "#8A8A82",
                }}
              >
                {period}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default PeriodFilter;
