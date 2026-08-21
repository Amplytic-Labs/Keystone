import React from "react";
import { View, Text } from "react-native";
import { QUICK_STATS } from "./data";

const QuickStatsCards = () => {
  return (
    <View style={{ paddingHorizontal: 24, marginTop: 20 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        {QUICK_STATS.map((stat) => (
          <View
            key={stat.label}
            style={{
              width: 110,
              height: 96.5,
              backgroundColor: stat.isAccent ? "#FF5A1F" : "#EBE8E0",
              borderRadius: 24,
              justifyContent: "center",
              alignItems: "center",
              gap: 6,
              padding: 12,
            }}
          >
            <Text
              style={{
                fontFamily: stat.isAccent ? "Inter-SemiBold" : "Inter-Medium",
                fontSize: 10,
                fontWeight: stat.isAccent ? "600" : "500",
                color: stat.isAccent ? "#FFFFFF" : "#8A8A82",
                textAlign: "center",
                textTransform: "uppercase",
                letterSpacing: 0.5,
              }}
            >
              {stat.label}
            </Text>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: stat.isAccent ? 18 : 20,
                fontWeight: "700",
                color: stat.isAccent ? "#FFFFFF" : "#0E0F0C",
                lineHeight: 24,
              }}
            >
              {stat.value}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

export default QuickStatsCards;
