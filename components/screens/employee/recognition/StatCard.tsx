import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { IconName } from "./data";

const StyledFeather = withUniwind(Feather);

export type StatCardProps = {
  iconName: IconName;
  iconBg: string;
  iconColor: string;
  label: string;
  value: string;
  variant?: "light" | "dark";
};

const StatCard = ({
  iconName,
  iconBg,
  iconColor,
  label,
  value,
  variant = "light",
}: StatCardProps) => {
  const isDark = variant === "dark";
  return (
    <View
      style={{
        backgroundColor: isDark ? "#0E0F0C" : "#FFFFFF",
        borderRadius: 16,
        padding: 14,
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          backgroundColor: iconBg,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 10,
        }}
      >
        <StyledFeather name={iconName} size={18} color={iconColor} />
      </View>
      <Text
        style={{
          fontFamily: "Inter-Medium",
          fontSize: 11,
          color: isDark ? "rgba(244, 242, 236, 0.6)" : "#8A8A82",
          textTransform: "uppercase",
          letterSpacing: 0.5,
          marginBottom: 4,
        }}
      >
        {label}
      </Text>
      <Text
        style={{
          fontFamily: "SpaceGrotesk-Bold",
          fontSize: 22,
          color: isDark ? "#FFFFFF" : "#0E0F0C",
          lineHeight: 22,
        }}
      >
        {value}
      </Text>
    </View>
  );
};

export default StatCard;
