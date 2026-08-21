import React from "react";
import { View, Text } from "react-native";
import { TEAM_STATS } from "./data";
import { useThemeColor } from "heroui-native";

const chunk = <T,>(arr: T[], size: number): T[][] => {
  const result: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    result.push(arr.slice(i, i + size));
  }
  return result;
};

const TeamLeaveSummary = () => {
  const background = useThemeColor("background");

  const rows = chunk(TEAM_STATS, 2);
  return (
    <View className="px-6 pb-5">
      <Text className="text-[17px] font-semibold text-foreground mb-3" style={{fontFamily: "Inter-SemiBold"}}>
        Team Leave Summary
      </Text>
      <View className="bg-surface rounded-[16px] p-4" style={{ gap: 12 }}>
        {rows.map((row, rowIdx) => (
          <View key={rowIdx} className="flex-row" style={{ gap: 12 }}>
            {row.map((stat, colIdx) => (
              <View
                key={colIdx}
                className="flex-1 p-3 rounded-[12px]"
                style={{ backgroundColor: background }}
              >
                <Text className="text-[11px] font-medium text-muted-foreground" style={{fontFamily: "Inter-Medium"}}>
                  {stat.label}
                </Text>
                <Text
                  className="text-[22px] font-bold mt-1"
                  style={{fontFamily: "Inter-Bold", color: stat.color }}
                >
                  {stat.value}
                </Text>
              </View>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
};

export default TeamLeaveSummary;
