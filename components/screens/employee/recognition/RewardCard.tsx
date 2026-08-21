import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { MY_STATS, type Reward } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type RewardCardProps = {
  reward: Reward;
};

const RewardCard = ({ reward }: RewardCardProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const isPremium = reward.category === "Premium";
  const canRedeem =
    reward.available && MY_STATS.pointsThisMonth >= reward.pointsCost;

  return (
    <View
      className="bg-surface rounded-2xl p-4"
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        opacity: reward.available ? 1 : 0.6,
      }}
    >
      <View
        style={{
          width: 48,
          height: 48,
          borderRadius: 12,
          backgroundColor: isPremium ? "#FCD34D" : "#F4F2EC",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <StyledFeather
          name={reward.iconName}
          size={22}
          color={isPremium ? "#FFFFFF" : "#0E0F0C"}
        />
      </View>

      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 14,
            color: foreground,
            marginBottom: 2,
          }}
        >
          {reward.name}
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 12,
            color: mutedForeground,
          }}
        >
          {reward.description}
        </Text>
      </View>

      <View style={{ alignItems: "flex-end" }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
          }}
        >
          <StyledFeather
            name="star"
            size={14}
            color={canRedeem ? "#FF5A1F" : "#C4C4BE"}
          />
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 16,
              color: canRedeem ? "#FF5A1F" : "#C4C4BE",
            }}
          >
            {reward.pointsCost}
          </Text>
        </View>
        <View
          style={{
            marginTop: 6,
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 8,
            backgroundColor: canRedeem ? "#0E0F0C" : "#F4F2EC",
          }}
        >
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 11,
              color: canRedeem ? "#FFFFFF" : "#C4C4BE",
            }}
          >
            {reward.available ? "Redeem" : "Sold Out"}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default RewardCard;
