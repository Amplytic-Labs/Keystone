import React from "react";
import { View, Text, Pressable } from "react-native";
import { ProgressRing } from "@/components/common/charts";

export type MetricCardProps = {
  title: string;
  value: string | number;
  subtitle?: string;
  progress: number;
  color: string;
  showPercentage?: boolean;
  onPress?: () => void;
};

const MetricCard = ({
  title,
  value,
  subtitle,
  progress,
  color,
  showPercentage = false,
  onPress,
}: MetricCardProps) => {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => ({
        opacity: pressed ? 0.92 : 1,
        transform: [{ translateY: pressed ? -2 : 0 }],
      })}
    >
      <View
        className="bg-surface"
        style={{
          borderRadius: 20,
          padding: 14,
          alignItems: "center",
          gap: 10,
          width: 105,
        }}
      >
        <ProgressRing
          size={72}
          strokeWidth={7}
          progress={progress}
          color={color}
          centerLabel={showPercentage ? `${progress}%` : String(value)}
        />

        <View style={{ alignItems: "center" }}>
          <Text
            className="text-foreground"
            style={{
              fontSize: 10,
              fontFamily: "Inter-SemiBold",
              fontWeight: "600",
              letterSpacing: 0.5,
              marginBottom: 2,
            }}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              className="text-muted-foreground"
              style={{ fontSize: 9 }}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
};

export default MetricCard;
