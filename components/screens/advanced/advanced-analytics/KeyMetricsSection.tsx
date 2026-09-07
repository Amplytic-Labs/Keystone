import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { MetricCardData } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type KeyMetricCardProps = {
  metric: MetricCardData;
};

const KeyMetricCard = ({ metric }: KeyMetricCardProps) => {
  const foreground = useThemeColor("foreground");
  return (
    <View
      className="bg-surface rounded-[20px] p-4"
      style={{ gap: 12, flex: 1 }}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 12,
          backgroundColor: metric.iconBg,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <StyledFeather name={metric.iconName} size={20} color={metric.iconColor} />
      </View>

      <Text className="text-[13px] text-muted-foreground" style={{ fontFamily: "Inter-Medium", fontWeight: 500 }}>
        {metric.label}
      </Text>

      <Text
        style={{
          fontFamily: "SpaceGrotesk-Bold",
          fontSize: 28,
          fontWeight: 700,
          lineHeight: 32,
          color: foreground,
          letterSpacing: -1,
        }}
      >
        {metric.value}
      </Text>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
        <StyledFeather
          name={metric.isPositive ? "arrow-down-right" : "arrow-up-right"}
          size={14}
          color={metric.isPositive ? "#22C55E" : "#FF5A1F"}
        />
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 12,
            fontWeight: 600,
            color: metric.isPositive ? "#22C55E" : "#FF5A1F",
          }}
        >
          {metric.change}
        </Text>
      </View>
    </View>
  );
};

type KeyMetricsSectionProps = {
  metrics: MetricCardData[];
};

const KeyMetricsSection = ({ metrics }: KeyMetricsSectionProps) => {
  const rows: MetricCardData[][] = [];
  for (let i = 0; i < metrics.length; i += 2) {
    rows.push(metrics.slice(i, i + 2));
  }
  return (
    <View style={{ paddingHorizontal: 24, marginTop: 16, gap: 12 }}>
      {rows.map((row, rowIndex) => (
        <View key={rowIndex} style={{ flexDirection: "row", gap: 12 }}>
          {row.map((metric) => (
            <KeyMetricCard key={metric.id} metric={metric} />
          ))}
          {row.length === 1 && <View style={{ flex: 1 }} />}
        </View>
      ))}
    </View>
  );
};

export default KeyMetricsSection;
