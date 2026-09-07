import React, { useState } from "react";
import { View, Text } from "react-native";
import { LineAreaChart, type LineDataPoint } from "@/components/common/charts";
import type { TrendPoint } from "./types";
import { useThemeColor } from "heroui-native";

const CHART_HEIGHT = 130;
const ATTRITION_HEIGHT = 100;
const SECTION_HORIZONTAL_PADDING = 20;

const toLineData = (points: TrendPoint[]): LineDataPoint[] =>
  points.map((p) => ({ label: p.month, value: p.value }));

const toSecondaryLineData = (points: TrendPoint[]): LineDataPoint[] =>
  points
    .filter((p) => p.secondary !== undefined)
    .map((p) => ({ label: p.month, value: p.secondary as number }));

type DualLineChartProps = {
  primary: TrendPoint[];
  width: number;
};

const DualLineChart = ({ primary, width }: DualLineChartProps) => {
  const maxValue = Math.max(20, ...primary.map((p) => Math.max(p.value, p.secondary || 0)));
  return (
    <View style={{ width, height: CHART_HEIGHT, position: "relative" }}>
      <LineAreaChart
        data={toLineData(primary)}
        width={width}
        height={CHART_HEIGHT}
        strokeColor="#FF5A1F"
        gradientFrom="rgba(255, 90, 31, 0.25)"
        gradientTo="rgba(255, 90, 31, 0.02)"
        strokeWidth={2.5}
        smoothCurve={false}
        showDots={true}
        dotColor="#FF5A1F"
        showLabels={true}
        labelColor="#8A8A82"
        maxValue={maxValue}
      />
      <View style={{ position: "absolute", top: 0, left: 0 }}>
        <LineAreaChart
          data={toSecondaryLineData(primary)}
          width={width}
          height={CHART_HEIGHT}
          strokeColor="rgb(1, 1, 1)"
          gradientFrom="rgba(0,0,0,0)"
          gradientTo="rgba(0,0,0,0)"
          strokeWidth={2}
          dashed={true}
          showDots={false}
          showLabels={false}
          maxValue={maxValue}
        />
      </View>
    </View>
  );
};

type TrendChartsSectionProps = {
  trend: TrendPoint[];
};

const TrendChartsSection = ({ trend }: TrendChartsSectionProps) => {
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");
  const [chartWidth, setChartWidth] = useState(0);

  const totalLeave = trend.reduce((sum, p) => sum + p.value, 0);
  const totalHires = trend.reduce((sum, p) => sum + (p.secondary || 0), 0);

  return (
    <View
      className="bg-surface rounded-[24px] p-5"
      style={{ marginHorizontal: 24, marginTop: 16 }}
      onLayout={({ nativeEvent }) =>
        setChartWidth(Math.max(0, nativeEvent.layout.width - SECTION_HORIZONTAL_PADDING))
      }
    >
      <Text
        style={{
          fontFamily: "SpaceGrotesk-SemiBold",
          fontSize: 17,
          fontWeight: 600,
          lineHeight: 22,
          color: foreground,
          marginBottom: 4,
        }}
      >
        Leave & Hiring Trends
      </Text>
      <Text className="text-[12px] text-muted-foreground" style={{ marginBottom: 16 }}>
        12-month overview
      </Text>

      <View style={{ marginBottom: 24 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 16,
            marginBottom: 12,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <View
              style={{
                width: 12,
                height: 3,
                backgroundColor: "#FF5A1F",
                borderRadius: 2,
              }}
            />
            <Text className="text-[11px] text-muted-foreground">Leave events</Text>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <View
              style={{
                width: 12,
                height: 3,
                backgroundColor: "#000000",
                borderRadius: 2,
                opacity: 0.5,
              }}
            />
            <Text className="text-[11px] text-muted-foreground">New hires</Text>
          </View>
        </View>

        {chartWidth > 0 && trend.length > 0 ? (
          <DualLineChart primary={trend} width={chartWidth} />
        ) : (
          <View style={{ height: CHART_HEIGHT, justifyContent: "center", alignItems: "center" }}>
            <Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: muted }}>
              No trend data available yet.
            </Text>
          </View>
        )}
      </View>

      <View>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <Text
            className="text-[13px] text-foreground"
            style={{ fontFamily: "Inter-SemiBold", fontWeight: 600 }}
          >
            Monthly Leave Count
          </Text>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 14,
              fontWeight: 700,
              color: "#22C55E",
            }}
          >
            {totalLeave} leave · {totalHires} hires
          </Text>
        </View>

        {chartWidth > 0 && trend.length > 0 ? (
          <LineAreaChart
            data={toLineData(trend)}
            width={chartWidth}
            height={ATTRITION_HEIGHT}
            strokeColor="#0E0F0C"
            gradientFrom="rgba(14, 15, 12, 0.25)"
            gradientTo="rgba(14, 15, 12, 0.02)"
            strokeWidth={2.5}
            smoothCurve={false}
            showDots={true}
            dotColor="#0E0F0C"
            showLabels={true}
            labelColor="#8A8A82"
          />
        ) : null}
      </View>
    </View>
  );
};

export default TrendChartsSection;
