import React from "react";
import { View, Text } from "react-native";
import BadgeCard from "./BadgeCard";
import { BADGES } from "./data";
import { useThemeColor } from "heroui-native";

const BadgesTab = () => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const earnedCount = BADGES.filter((b) => b.earned).length;
  return (
    <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
      <View style={{ marginBottom: 16 }}>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 18,
            color: foreground,
          }}
        >
          My Badges
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 13,
            color: mutedForeground,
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
