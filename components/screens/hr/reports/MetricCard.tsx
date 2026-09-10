import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";
import type { Metric } from "./data";

const StyledFeather = withUniwind(Feather);

type MetricCardProps = {
  metric: Metric;
};

const CARD_WIDTH = 156;

const MetricCard = ({ metric }: MetricCardProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  return (
    <View
      style={{
        width: CARD_WIDTH,
        backgroundColor: surface,
        borderRadius: 20,
        padding: 16,
        gap: 12,
      }}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: metric.iconBg,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <StyledFeather
          name={metric.iconName}
          size={20}
          color={metric.iconColor}
        />
      </View>

      <Text
        style={{
          fontFamily: "Inter-Medium",
          fontSize: 13,
          color: mutedForeground,
        }}
      >
        {metric.label}
      </Text>

      <Text
        style={{
          fontFamily: "SpaceGrotesk-Bold",
          fontSize: 28,
          color: foreground,
          lineHeight: 32,
          letterSpacing: -1,
        }}
        numberOfLines={1}
      >
        {metric.value}
      </Text>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
        <StyledFeather
          name={metric.isPositive ? "arrow-up" : "arrow-down"}
          size={14}
          color={metric.isPositive ? "#22C55E" : "#FF5A1F"}
        />
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 11,
            color: metric.isPositive ? "#22C55E" : "#FF5A1F",
            flexShrink: 1,
          }}
          numberOfLines={2}
        >
          {metric.change}
        </Text>
      </View>
    </View>
  );
};

export default MetricCard;
