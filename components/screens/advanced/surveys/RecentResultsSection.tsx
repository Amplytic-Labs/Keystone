import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { BarChart, type BarDataPoint } from "@/components/common/charts";
import type { SurveyResult } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

const BAR_WIDTH = 24;
const BAR_GAP = 4;
const CHART_HEIGHT = 32;

const toBarData = (data: number[]): BarDataPoint[] =>
  data.map((value, index) => ({
    label: String(index + 1),
    value,
    color: index === data.length - 1 ? "#22C55E" : "#E3E0D7",
  }));

const MiniBarChart = ({ data }: { data: number[] }) => {
  const chartWidth = (BAR_WIDTH + BAR_GAP) * data.length - BAR_GAP;
  return (
    <BarChart
      data={toBarData(data)}
      width={chartWidth}
      height={CHART_HEIGHT}
      barWidth={BAR_WIDTH}
      gap={BAR_GAP}
      barRadius={3}
      showLabels={false}
      showValues={false}
    />
  );
};

type StarRatingProps = {
  rating: number;
  maxRating?: number;
};

const StarRating = ({ rating, maxRating = 5 }: StarRatingProps) => {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
      {Array.from({ length: maxRating }).map((_, i) => (
        <StyledFeather
          key={i}
          name="star"
          size={14}
          color={i < Math.floor(rating) ? "#FF5A1F" : "#E3E0D7"}
        />
      ))}
    </View>
  );
};

type RecentResultsSectionProps = {
  results: SurveyResult[];
  onViewReport: (result: SurveyResult) => void;
};

const RecentResultsSection = ({ results, onViewReport }: RecentResultsSectionProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  return (
    <View style={{ paddingHorizontal: 24, marginTop: 24 }}>
      <Text
        style={{
          fontFamily: "SpaceGrotesk-SemiBold",
          fontSize: 17,
          fontWeight: 600,
          color: foreground,
          marginBottom: 14,
        }}
      >
        Recent Results
      </Text>

      <View style={{ gap: 12 }}>
        {results.map((result) => {
          const isBar = result.chartData !== undefined;
          return (
            <View
              key={result.id}
              className="bg-surface rounded-[18px] p-4"
              style={{ gap: 12 }}
            >
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                }}
              >
                <View style={{ flex: 1 }}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                      marginBottom: 4,
                    }}
                  >
                    <StyledFeather name="check-circle" size={14} color="#22C55E" />
                    <Text
                      className="text-[11px] text-success"
                      style={{ color: "#22C55E", fontFamily: "Inter-Medium", fontWeight: 500 }}
                    >
                      Completed
                    </Text>
                  </View>
                  <Text
                    style={{
                      fontFamily: "SpaceGrotesk-SemiBold",
                      fontSize: 15,
                      fontWeight: 600,
                      color: foreground,
                      marginTop: 4,
                      marginBottom: 2,
                      lineHeight: 20,
                    }}
                  >
                    {result.title}
                  </Text>
                  <Text className="text-[12px] text-muted-foreground">
                    Completed {result.completedDate}
                  </Text>
                </View>
              </View>

              {isBar ? (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
                  <View style={{ flex: 1 }}>
                    <MiniBarChart data={result.chartData!} />
                  </View>
                  <View style={{ alignItems: "flex-end" }}>
                    <Text
                      style={{
                        fontFamily: "SpaceGrotesk-Bold",
                        fontSize: 24,
                        fontWeight: 700,
                        color: "#22C55E",
                      }}
                    >
                      {result.satisfaction}%
                    </Text>
                    <Text
                      className="text-[11px] text-muted-foreground"
                      style={{ marginTop: 2 }}
                    >
                      Satisfaction
                    </Text>
                  </View>
                </View>
              ) : (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    backgroundColor: background,
                    borderRadius: 12,
                  }}
                >
                  <StarRating rating={result.rating!} maxRating={result.maxRating} />
                  <View style={{ alignItems: "flex-end" }}>
                    <Text
                      style={{
                        fontFamily: "SpaceGrotesk-Bold",
                        fontSize: 20,
                        fontWeight: 700,
                        color: foreground,
                      }}
                    >
                      {result.rating}/{result.maxRating}
                    </Text>
                    <Text
                      className="text-[11px] text-muted-foreground"
                      style={{ marginTop: 2 }}
                    >
                      {`Average Rating \u00B7 ${result.participants} participants`}
                    </Text>
                  </View>
                </View>
              )}

              <Pressable
                onPress={() => onViewReport(result)}
                hitSlop={4}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.85 : 1,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                  paddingVertical: 8,
                })}
              >
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 13,
                    fontWeight: 600,
                    color: foreground,
                  }}
                >
                  {isBar ? "View Report" : "View Results"}
                </Text>
                <StyledFeather name="chevron-right" size={16} color="#0E0F0C" />
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default RecentResultsSection;
