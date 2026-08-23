import React from "react";
import { View, Text } from "react-native";
import { ASSET_STATS } from "./data";

const AssetStats = () => {
  return (
    <View style={{ flexDirection: "row", gap: 12, paddingHorizontal: 20 }}>
      {ASSET_STATS.map((stat, idx) => (
        <View
          key={idx}
          style={{
            flex: 1,
            height: 96,
            backgroundColor: stat.bg,
            borderRadius: 24,
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          <Text style={{ fontSize: 22 }}>{stat.emoji}</Text>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 26,
              lineHeight: 30,
              color: stat.color,
            }}
          >
            {stat.value}
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 11,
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
