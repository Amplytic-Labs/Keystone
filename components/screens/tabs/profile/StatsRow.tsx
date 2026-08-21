import React from "react";
import { View, Text } from "react-native";

type StatsItem = {
  label: string;
  value: string;
};

const STATS: StatsItem[] = [
  { label: "Department", value: "Engineering" },
  { label: "Designation", value: "Lead Engineer" },
  { label: "Reports To", value: "Alex R." },
];

export function StatsRow() {
  return (
    <View className="bg-surface-secondary rounded-[32px] py-5 px-4 flex-row justify-between gap-2">
      {STATS.map((stat, idx) => (
        <React.Fragment key={stat.label}>
          <View className="flex-1 items-center gap-1.5">
            <Text className="text-[10px] font-medium text-muted-foreground uppercase tracking-[0.5px]" style={{fontFamily: "Inter-Medium"}}>
              {stat.label}
            </Text>
            <Text className="text-[18px] font-bold text-foreground text-center" style={{fontFamily: "Inter-Bold"}}>
              {stat.value}
            </Text>
          </View>
          {idx < STATS.length - 1 && (
            <View
              className="w-px"
              style={{ backgroundColor: "rgba(142, 138, 130, 0.3)" }}
            />
          )}
        </React.Fragment>
      ))}
    </View>
  );
}

export default StatsRow;
