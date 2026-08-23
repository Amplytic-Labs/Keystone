import React from "react";
import { View, Text } from "react-native";
import { LineAreaChart } from "@/components/common/charts";
import { MOOD_HISTORY } from "./data";
import { useThemeColor } from "heroui-native";

const CHART_WIDTH = 280;
const CHART_HEIGHT = 120;

const MoodTrendChart = () => {
  const validPoints = MOOD_HISTORY.filter((d) => d.mood !== null);
  const data = validPoints.map((d) => ({ label: d.day, value: d.mood as number }));

  return (
    <View
      style={{
        width: "100%",
        borderRadius: 12,
        padding: 8,
        backgroundColor: "rgba(34, 197, 94, 0.05)",
        alignItems: "center",
      }}
    >
      <LineAreaChart
        data={data}
        width={CHART_WIDTH}
        height={CHART_HEIGHT}
        strokeColor="#22C55E"
        gradientFrom="rgba(34, 197, 94, 0.3)"
        gradientTo="rgba(34, 197, 94, 0)"
        showLabels
        labelColor="#9CA3AF"
        strokeWidth={2.5}
        showDots
        dotColor="#22C55E"
        maxValue={5}
      />
    </View>
  );
};

type MoodTrendChartCardProps = {
  averageLabel?: string;
};

const MoodTrendChartCard = ({ averageLabel = "Average: Good 😊" }: MoodTrendChartCardProps) => {
  const mutedForeground = useThemeColor("muted");
  return (
    <View
      className="bg-surface rounded-3xl p-5"
      style={{ marginHorizontal: 20, marginTop: 20 }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Text style={{ fontSize: 18 }}>📈</Text>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 16,
              color: "#1F2937",
            }}
          >
            Your Mood Journey
          </Text>
        </View>
        <View
          style={{
            paddingHorizontal: 8,
            paddingVertical: 4,
            borderRadius: 9999,
            backgroundColor: "#ECFDF5",
          }}
        >
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 11,
              color: "#16A34A",
            }}
          >
            This Week
          </Text>
        </View>
      </View>
      <MoodTrendChart />
      <View
        style={{
          marginTop: 12,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <View
            style={{
              width: 10,
              height: 10,
              borderRadius: 5,
              backgroundColor: "#22C55E",
            }}
          />
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 12,
              color: mutedForeground,
            }}
          >
            {averageLabel}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default MoodTrendChartCard;
