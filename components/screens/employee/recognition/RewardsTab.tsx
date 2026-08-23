import React from "react";
import { View, Text, Pressable } from "react-native";
import RewardCard from "./RewardCard";
import { useThemeColor } from "heroui-native";
import {
  REWARDS,
  REWARD_CATEGORIES,
  MY_STATS,
} from "./data";

type RewardsTabProps = {
  activeCategory?: string;
  onCategoryPress?: (category: string) => void;
};

const RewardsTab = ({
  activeCategory = "All",
  onCategoryPress,
}: RewardsTabProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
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
          Redeem Points
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 13,
            color: mutedForeground,
            marginTop: 2,
          }}
        >
          {MY_STATS.pointsThisMonth} points available
        </Text>
      </View>

      <View
        style={{
          flexDirection: "row",
          gap: 8,
          marginBottom: 16,
          flexWrap: "wrap",
        }}
      >
        {REWARD_CATEGORIES.map((cat) => {
          const active = activeCategory === cat;
          return (
            <Pressable
              key={cat}
              onPress={() => onCategoryPress?.(cat)}
              hitSlop={4}
              style={({ pressed }) => ({
                paddingVertical: 8,
                paddingHorizontal: 14,
                borderRadius: 9999,
                backgroundColor: active ? "#0E0F0C" : "#FFFFFF",
                opacity: pressed ? 0.9 : 1,
              })}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 12,
                  color: active ? "#FFFFFF" : "#8A8A82",
                }}
              >
                {cat}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={{ gap: 12 }}>
        {REWARDS.map((reward) => (
          <RewardCard key={reward.id} reward={reward} />
        ))}
      </View>
    </View>
  );
};

export default RewardsTab;
