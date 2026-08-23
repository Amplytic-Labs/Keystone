import React from "react";
import { View } from "react-native";
import { Card } from "heroui-native";
import StatCard from "./StatCard";
import type { StatCard as StatCardType } from "./types";

type StatsGridProps = {
  stats: StatCardType[];
};

const StatsGrid = ({ stats }: StatsGridProps) => {
  return (
    <View style={{ paddingHorizontal: 16, marginTop: 8 }}>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        {stats.map((stat, idx) => (
          <Card
            key={idx}
            variant="default"
            style={{
              width: (354 - 12) / 2,
              borderRadius: 12,
              padding: 16,
              backgroundColor: stat.isHighlighted ? "#FFF7ED" : "#FFFFFF",
              borderColor: stat.isHighlighted
                ? "rgba(255, 90, 31, 0.20)"
                : "#E3E0D7",
              borderWidth: 1,
              margin: 0,
            }}
          >
            <StatCard stat={stat} />
          </Card>
        ))}
      </View>
    </View>
  );
};

export default StatsGrid;
