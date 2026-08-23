import React from "react";
import { View } from "react-native";
import { QUICK_STATS } from "./data";
import StatCard from "./StatCard";

const QuickStatsRow = () => {
  return (
    <View
      style={{
        flexDirection: "row",
        gap: 12,
        marginTop: 20,
        paddingHorizontal: 20,
      }}
    >
      {QUICK_STATS.map((stat) => (
        <StatCard key={stat.id} stat={stat} />
      ))}
    </View>
  );
};

export default QuickStatsRow;
