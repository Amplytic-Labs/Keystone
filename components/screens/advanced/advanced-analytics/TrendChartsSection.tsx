import React, { useState } from "react";
import { View, Text } from "react-native";
import { LineAreaChart, type LineDataPoint } from "@/components/common/charts";
import { HIRING_TREND, ATTRITION_TREND } from "./data";
import type { TrendPoint } from "./types";
import { useThemeColor } from "heroui-native";

const CHART_HEIGHT = 130;
const ATTRITION_HEIGHT = 100;
const HIRING_MAX = 45;
const SECTION_HORIZONTAL_PADDING = 20;

const toLineData = (points: TrendPoint[]): LineDataPoint[] =>
  points.map((p) => ({ label: p.month, value: p.value }));

const toSecondaryLineData = (points: TrendPoint[]): LineDataPoint[] =>
  points
    .filter((p) => p.secondary !== undefined)
    .map((p) => ({ label: p.month, value: p.secondary as number }));

type DualLineChartProps = {
  primary: TrendPoint[];
  secondary: TrendPoint[];
  width: number;
};

const DualLineChart = ({ primary, secondary, width }: DualLineChartProps) => {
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
        maxValue={HIRING_MAX}
      />
      <View style={{ position: "absolute", top: 0, left: 0 }}>
        <LineAreaChart
          data={toSecondaryLineData(secondary)}
          width={width}
          height={CHART_HEIGHT}
          strokeColor="rgb(1, 1, 1)"
          gradientFrom="rgba(0,0,0,0)"
          gradientTo="rgba(0,0,0,0)"
          strokeWidth={2}
          dashed={true}
          showDots={false}
          showLabels={false}
          maxValue={HIRING_MAX}
        />
      </View>
    </View>
  );
};

const TrendChartsSection = () => {
  const foreground = useThemeColor("foreground");
  const [chartWidth, setChartWidth] = useState(0);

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
        Hiring & Attrition Trends
      </Text>
      <Text
        className="text-[12px] text-muted-foreground"
        style={{ marginBottom: 16 }}
      >
        12-month overview with projections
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
            <Text className="text-[11px] text-muted-foreground">Hires</Text>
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
            <Text className="text-[11px] text-muted-foreground">Departures</Text>
          </View>
        </View>

        {chartWidth > 0 && (
          <DualLineChart
            primary={HIRING_TREND}
            secondary={HIRING_TREND}
            width={chartWidth}
          />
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
            Monthly Attrition Count
          </Text>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 14,
              fontWeight: 700,
              color: "#22C55E",
            }}
          >
            -15% vs LY
          </Text>
        </View>

        {chartWidth > 0 && (
          <LineAreaChart
            data={toLineData(ATTRITION_TREND)}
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
        )}
      </View>
    </View>
  );
};

export default TrendChartsSection;
