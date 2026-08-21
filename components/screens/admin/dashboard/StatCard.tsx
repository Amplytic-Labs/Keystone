import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { StatCard as StatCardType, StatChangeType } from "./types";

const StyledFeather = withUniwind(Feather);

const CHANGE_COLORS: Record<StatChangeType, string> = {
  positive: "#22C55E",
  negative: "#EF4444",
  neutral: "#8A8A82",
};

type StatCardProps = {
  stat: StatCardType;
};

const StatCard = ({ stat }: StatCardProps) => {
  const isHighlighted = stat.isHighlighted;
  const changeColor = stat.change ? CHANGE_COLORS[stat.changeType ?? "neutral"] : "#8A8A82";

  return (
    <View>
      <View
        style={{
          flexDirection: "row",
          alignItems: "flex-start",
          justifyContent: "space-between",
          marginBottom: 8,
        }}
      >
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            backgroundColor: isHighlighted ? "#FF5A1F" : "#F4F2EC",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <StyledFeather
            name={stat.iconName}
            size={16}
            color={isHighlighted ? "#FFFFFF" : "#0E0F0C"}
          />
        </View>
        {isHighlighted && (
          <StyledFeather name="alert-triangle" size={16} color="#FF5A1F" />
        )}
      </View>

      <Text
        style={{
          fontFamily: "Inter-Medium",
          fontSize: 10,
          color: "#8A8A82",
          letterSpacing: 0.8,
          textTransform: "uppercase",
          marginBottom: 4,
        }}
      >
        {stat.label}
      </Text>
      <Text
        style={{
          fontFamily: "SpaceGrotesk-Bold",
          fontSize: 20,
          color: "#0E0F0C",
          marginBottom: 2,
        }}
      >
        {stat.value}
      </Text>

      {(stat.subtext || stat.change) && (
        <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
          {stat.change && (
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 12,
                color: changeColor,
              }}
            >
              {stat.change}
            </Text>
          )}
          {stat.subtext && (
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 12,
                color: "#8A8A82",
              }}
            >
              {stat.subtext}
            </Text>
          )}
        </View>
      )}
    </View>
  );
};

export default StatCard;
