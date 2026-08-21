import React from "react";
import { View, Text } from "react-native";
import MetricCard, { type MetricCardProps } from "./MetricCard";

type MetricsRowProps = {
  title: string;
  subtitle: string;
  cards: MetricCardProps[];
};

const MetricsRow = ({ title, subtitle, cards }: MetricsRowProps) => {
  return (
    <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 20 }}>
      <View style={{ marginBottom: 14 }}>
        <Text
          className="text-foreground"
          style={{
            fontSize: 16,
            fontFamily: "Inter-SemiBold",
            fontWeight: "600",
            lineHeight: 22,
            marginBottom: 2,
          }}
        >
          {title}
        </Text>
        <Text className="text-muted-foreground" style={{ fontSize: 11 }}>
          {subtitle}
        </Text>
      </View>

      <View className="flex-row justify-between" style={{ gap: 10 }}>
        {cards.map((card, index) => (
          <MetricCard
            key={index}
            title={card.title}
            value={card.value}
            subtitle={card.subtitle}
            progress={card.progress}
            color={card.color}
            showPercentage={card.showPercentage}
            onPress={card.onPress}
          />
        ))}
      </View>
    </View>
  );
};

export default MetricsRow;
