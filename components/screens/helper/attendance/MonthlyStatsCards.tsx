import React from "react";
import { View, Text } from "react-native";
import { MONTHLY_STATS } from "./data";

const MonthlyStatsCards = () => {
  return (
    <View style={{ paddingHorizontal: 24, marginBottom: 24 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        {MONTHLY_STATS.map((stat) => (
          <View
            key={stat.label}
            style={{
              width: 110,
              height: 96.5,
              backgroundColor: stat.isAccent ? "#FF5A1F" : "#EBE8E0",
              borderRadius: 24,
              justifyContent: "center",
              alignItems: "center",
              padding: 16,
              gap: 4,
            }}
          >
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontWeight: "400",
                fontSize: 10,
                letterSpacing: 0.5,
                textTransform: "uppercase",
                color: stat.isAccent ? "rgba(255,255,255,0.75)" : "#8A8A82",
                textAlign: "center",
              }}
            >
              {stat.label}
            </Text>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontWeight: "700",
                fontSize: 24,
                color: stat.isAccent ? "#FFFFFF" : "#0E0F0C",
              }}
            >
              {stat.value}
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontWeight: "500",
                fontSize: 10,
                color: stat.isAccent ? "rgba(255,255,255,0.85)" : "#8A8A82",
              }}
            >
              {stat.unit}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

export default MonthlyStatsCards;
