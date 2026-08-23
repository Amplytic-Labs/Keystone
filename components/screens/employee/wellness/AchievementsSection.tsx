import React from "react";
import { View, Text } from "react-native";
import { WELLNESS_BADGES } from "./data";
import BadgeItem from "./BadgeItem";

const AchievementsSection = () => {
  const earnedCount = WELLNESS_BADGES.filter((b) => b.earned).length;
  return (
    <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 12,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Text style={{ fontSize: 18 }}>🏆</Text>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 16,
              color: "#1F2937",
            }}
          >
            Achievements
          </Text>
        </View>
        <Text
          style={{
            fontFamily: "Inter-Medium",
            fontSize: 12,
            color: "#D97706",
          }}
        >
          {earnedCount}/{WELLNESS_BADGES.length} Earned
        </Text>
      </View>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          marginHorizontal: -6,
        }}
      >
        {WELLNESS_BADGES.map((badge) => (
          <View
            key={badge.id}
            style={{
              width: "33.3333%",
              paddingHorizontal: 6,
              marginBottom: 12,
            }}
          >
            <BadgeItem badge={badge} />
          </View>
        ))}
      </View>
    </View>
  );
};

export default AchievementsSection;
