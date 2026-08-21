import React from "react";
import { View, Text } from "react-native";
import BadgeCard from "./BadgeCard";
import { BADGES } from "./data";

const BadgesTab = () => {
  const earnedCount = BADGES.filter((b) => b.earned).length;
  return (
    <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
      <View style={{ marginBottom: 16 }}>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 18,
            color: "#0E0F0C",
          }}
        >
          My Badges
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 13,
            color: "#8A8A82",
            marginTop: 2,
          }}
        >
          {earnedCount} of {BADGES.length} earned
        </Text>
      </View>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          marginHorizontal: -6,
        }}
      >
        {BADGES.map((badge) => (
          <View
            key={badge.id}
            style={{
              width: "50%",
              paddingHorizontal: 6,
              marginBottom: 12,
            }}
          >
            <BadgeCard badge={badge} />
          </View>
        ))}
      </View>
    </View>
  );
};

export default BadgesTab;
