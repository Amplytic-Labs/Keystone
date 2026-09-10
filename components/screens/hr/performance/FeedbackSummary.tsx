import React from "react";
import { View, Text, useWindowDimensions } from "react-native";
import { ProgressBar } from "@/components/common/charts";
import { useThemeColor } from "heroui-native";

type FeedbackItem = {
  type: string;
  count: number;
  percentage: number;
  color: string;
};

type FeedbackSummaryProps = {
  items: FeedbackItem[];
};

const FeedbackSummary = ({ items }: FeedbackSummaryProps) => {
  const foreground = useThemeColor("foreground");
  const surface = useThemeColor("surface");
  const { width: screenWidth } = useWindowDimensions();
  const barWidth = Math.max(screenWidth - 157, 80);

  return (
    <View
      style={{
        backgroundColor: surface,
        borderRadius: 18,
        padding: 16,
      }}
    >
      <Text
        style={{
          fontFamily: "SpaceGrotesk-SemiBold",
          fontSize: 15,
          color: foreground,
          marginBottom: 14,
        }}
      >
        Review Summary (This Cycle)
      </Text>

      {items.length === 0 ? (
        <Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: "#8A8A82" }}>
          No reviews yet for this cycle.
        </Text>
      ) : (
        <View style={{ gap: 10 }}>
          {items.map((item) => (
            <View
              key={item.type}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
              }}
            >
              <ProgressBar
                progress={item.percentage}
                width={barWidth}
                height={8}
                color={item.color}
                trackColor="#F4F2EC"
                radius={9999}
              />
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 12,
                  color: foreground,
                  minWidth: 75,
                  textAlign: "right",
                }}
              >
                {item.type} ({item.count})
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

export default FeedbackSummary;
