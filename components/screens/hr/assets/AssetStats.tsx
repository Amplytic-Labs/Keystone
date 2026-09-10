import React from "react";
import { View, Text } from "react-native";

type AssetStatsProps = {
  total: number;
  assigned: number;
  available: number;
  damaged: number;
};

const AssetStats = ({ total, assigned, available, damaged }: AssetStatsProps) => {
  const stats = [
    { value: String(total), label: "Total", emoji: "\u{1F4E6}", bg: "#EBE8E0", color: "#0E0F0C" },
    { value: String(assigned), label: "Assigned", emoji: "\u{1F4BB}", bg: "#FF5A1F", color: "#FFFFFF" },
    { value: String(available), label: "Available", emoji: "\u{1F4E6}", bg: "#EBE8E0", color: "#0E0F0C" },
    { value: String(damaged), label: "Damaged", emoji: "\u{26A0}\uFE0F", bg: "#FEE2E2", color: "#DC2626" },
  ];
  return (
    <View style={{ flexDirection: "row", gap: 10, paddingHorizontal: 20 }}>
      {stats.map((stat, idx) => (
        <View
          key={idx}
          style={{
            flex: 1,
            height: 88,
            backgroundColor: stat.bg,
            borderRadius: 20,
            alignItems: "center",
            justifyContent: "center",
            gap: 4,
          }}
        >
          <Text style={{ fontSize: 18 }}>{stat.emoji}</Text>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 22,
              lineHeight: 26,
              color: stat.color,
            }}
          >
            {stat.value}
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 10,
              color: stat.bg === "#FF5A1F" ? "#FFFFFF" : "#8A8A82",
            }}
          >
            {stat.label}
          </Text>
        </View>
      ))}
    </View>
  );
};

export default AssetStats;
