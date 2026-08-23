import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { WellnessBadge } from "./data";

const StyledFeather = withUniwind(Feather);

type BadgeItemProps = {
  badge: WellnessBadge;
};

const BadgeItem = ({ badge }: BadgeItemProps) => {
  return (
    <View
      className="bg-surface rounded-2xl p-3 items-center"
      style={{
        opacity: badge.earned ? 1 : 0.5,
      }}
    >
      <View
        style={{
          width: 48,
          height: 48,
          borderRadius: 24,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 8,
          backgroundColor: badge.earned ? `${badge.color}1A` : "#F3F4F6",
        }}
      >
        <StyledFeather
          name={badge.iconName}
          size={24}
          color={badge.earned ? badge.color : "#D1D5DB"}
        />
      </View>
      <Text
        style={{
          fontFamily: "Inter-SemiBold",
          fontSize: 11,
          color: "#374151",
          textAlign: "center",
          lineHeight: 14,
        }}
      >
        {badge.name}
      </Text>
      {badge.earned && badge.date ? (
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 9,
            color: "#9CA3AF",
            marginTop: 4,
          }}
        >
          {badge.date}
        </Text>
      ) : (
        <StyledFeather name="lock" size={12} color="#D1D5DB" />
      )}
    </View>
  );
};

export default BadgeItem;
