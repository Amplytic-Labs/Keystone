import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { STREAK_DAYS, PERSONAL_BEST_STREAK } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type StreakCardProps = {
  streakDays?: number;
  personalBest?: number;
};

const StreakCard = ({
  streakDays = STREAK_DAYS,
  personalBest = PERSONAL_BEST_STREAK,
}: StreakCardProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <View
      style={{
        borderRadius: 24,
        padding: 16,
        overflow: "hidden",
        backgroundColor: "#FFF7ED",
      }}
    >
      <View
        style={{
          position: "absolute",
          top: -8,
          right: -8,
          opacity: 0.1,
        }}
      >
        <StyledFeather name="thermometer" size={80} color="#F97316" />
      </View>
      <View style={{ alignItems: "center" }}>
        <View
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: "#F97316",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 8,
          }}
        >
          <StyledFeather name="thermometer" size={28} color="#FFFFFF" />
        </View>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 28,
            color: foreground,
          }}
        >
          {streakDays}
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Medium",
            fontSize: 12,
            color: mutedForeground,
            marginTop: 2,
          }}
        >
          Day Streak 🔥
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Medium",
            fontSize: 10,
            color: "#C2410C",
            marginTop: 4,
          }}
        >
          Personal best: {personalBest} days
        </Text>
      </View>
    </View>
  );
};

export default StreakCard;
