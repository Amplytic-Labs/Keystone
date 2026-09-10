import React from "react";
import { View, Text } from "react-native";
import { Card, useThemeColor } from "heroui-native";

type SummaryCardProps = {
  title: string;
  value: string;
  subtitle?: string;
  accentColor: string;
};

const SummaryCard = ({ title, value, subtitle, accentColor }: SummaryCardProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <Card
      className="bg-surface"
      style={{
        flex: 1,
        borderRadius: 20,
        padding: 16,
      }}
    >
      <View style={{ gap: 8 }}>
        <View
          style={{
            width: 32,
            height: 4,
            borderRadius: 2,
            backgroundColor: accentColor,
          }}
        />
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 18,
            lineHeight: 24,
            color: foreground,
          }}
        >
          {value}
        </Text>
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 11,
            letterSpacing: 0.3,
            color: foreground,
            marginBottom: 2,
          }}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 9,
              color: mutedForeground,
            }}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>
    </Card>
  );
};

export default SummaryCard;
