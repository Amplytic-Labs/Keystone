import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { Badge } from "./data";

const StyledFeather = withUniwind(Feather);

type BadgeCardProps = {
  badge: Badge;
};

const BadgeCard = ({ badge }: BadgeCardProps) => {
  return (
    <View
      style={{
        backgroundColor: badge.earned ? "#FFFFFF" : "rgba(255, 255, 255, 0.5)",
        borderRadius: 16,
        padding: 16,
        alignItems: "center",
        opacity: badge.earned ? 1 : 0.7,
        borderWidth: badge.earned ? 0 : 1,
        borderColor: "#D4D4CC",
        borderStyle: "dashed",
      }}
    >
      {!badge.earned && (
        <View style={{ position: "absolute", top: 8, right: 8 }}>
          <StyledFeather name="lock" size={14} color="#C4C4BE" />
        </View>
      )}
      <Text
        style={{
          fontSize: 40,
          marginBottom: 8,
        }}
      >
        {badge.icon}
      </Text>
      <Text
        style={{
          fontFamily: "SpaceGrotesk-SemiBold",
          fontSize: 13,
          color: badge.earned ? "#0E0F0C" : "#8A8A82",
          marginBottom: 4,
          textAlign: "center",
        }}
      >
        {badge.name}
      </Text>
      <Text
        style={{
          fontFamily: "Inter-Regular",
          fontSize: 11,
          color: "#A8A8A2",
          marginBottom: 8,
          lineHeight: 14,
          textAlign: "center",
        }}
      >
        {badge.description}
      </Text>
      {badge.earned && badge.earnedDate && (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
            backgroundColor: "rgba(16, 185, 129, 0.1)",
            paddingHorizontal: 8,
            paddingVertical: 3,
            borderRadius: 9999,
          }}
        >
          <StyledFeather name="check-circle" size={10} color="#10B981" />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 10,
              color: "#10B981",
            }}
          >
            {badge.earnedDate}
          </Text>
        </View>
      )}
    </View>
  );
};

export default BadgeCard;
