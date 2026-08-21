import React from "react";
import { View, Text } from "react-native";
import Svg, { Path, Circle, Defs, LinearGradient, Stop, Text as SvgText, Line } from "react-native-svg";
import { HIRING_TREND, ATTRITION_TREND } from "./data";
import type { TrendPoint } from "./types";

type LineChartProps = {
  data: TrendPoint[];
  width?: number;
  height?: number;
  color?: string;
  secondaryColor?: string;
  showSecondary?: boolean;
};

const LineChart = ({
  data,
  width = 332,
  height = 130,
  color = "#FF5A1F",
  secondaryColor,
  showSecondary = false,
}: LineChartProps) => {
  const padding = { top: 20, right: 10, bottom: 30, left: 30 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  let maxVal = 0;
  let minVal = 999;
  for (let i = 0; i < data.length; i++) {
    if (data[i].value > maxVal) maxVal = data[i].value;
    if (data[i].value < minVal) minVal = data[i].value;
    if (data[i].secondary !== undefined) {
      if (data[i].secondary! > maxVal) maxVal = data[i].secondary!;
      if (data[i].secondary! < minVal) minVal = data[i].secondary!;
    }
  }
  const maxValue = maxVal;
  const minValue = minVal;
  const valueRange = maxValue - minValue || 1;

  const getX = (index: number): number =>
    padding.left + (index / (data.length - 1)) * chartWidth;
  const getY = (value: number): number =>
    padding.top + chartHeight - ((value - minValue) / valueRange) * chartHeight;

  let primaryPath = `M ${getX(0)} ${getY(data[0].value)}`;
  for (let i = 1; i < data.length; i++) {
    primaryPath += ` L ${getX(i)} ${getY(data[i].value)}`;
  }

  const areaPath = `${primaryPath} L ${getX(data.length - 1)} ${height - padding.bottom} L ${getX(0)} ${height - padding.bottom} Z`;

  let secondaryPath = "";
  if (showSecondary && data[0].secondary !== undefined) {
    secondaryPath = `M ${getX(0)} ${getY(data[0].secondary!)}`;
    for (let i = 1; i < data.length; i++) {
      secondaryPath += ` L ${getX(i)} ${getY(data[i].secondary!)}`;
    }
  }

  const gradientId = `areaGradient-${color.replace("#", "")}`;

  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <Defs>
        <LinearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <Stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </LinearGradient>
      </Defs>

      {[0, 0.25, 0.5, 0.75, 1].map((frac, i) => (
        <Line
          key={`grid-${i}`}
          x1={padding.left}
          y1={padding.top + frac * chartHeight}
          x2={width - padding.right}
          y2={padding.top + frac * chartHeight}
          stroke="#E3E0D7"
          strokeWidth={1}
          strokeDasharray="4 4"
          opacity={0.5}
        />
      ))}

      <Path d={areaPath} fill={`url(#${gradientId})`} />

      <Path
        d={primaryPath}
        fill="none"
        stroke={color}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {showSecondary && secondaryPath && (
        <Path
          d={secondaryPath}
          fill="none"
          stroke={secondaryColor || "#8A8A82"}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="6 4"
        />
      )}

      {data.map((point, index) => {
        const cx = getX(index);
        const cy = getY(point.value);
        const showLabel =
          index === 0 ||
          index === Math.floor(data.length / 2) ||
          index === data.length - 1;
        return (
          <React.Fragment key={point.month}>
            <Circle
              cx={cx}
              cy={cy}
              r={4.5}
              fill="#FFFFFF"
              stroke={color}
              strokeWidth={2.5}
            />
            <Circle cx={cx} cy={cy} r={2} fill={color} />
            <SvgText
              x={cx}
              y={height - 8}
              textAnchor="middle"
              fontFamily="Inter-Regular"
              fontSize={10}
              fill="#8A8A82"
              fontWeight={500}
            >
              {point.month}
            </SvgText>
            {showLabel && (
              <SvgText
                x={cx}
                y={cy - 10}
                textAnchor="middle"
                fontFamily="SpaceGrotesk-Bold"
                fontSize={10}
                fill="#0E0F0C"
                fontWeight={600}
              >
                {`${point.value}`}
              </SvgText>
            )}
          </React.Fragment>
        );
      })}

      {[0, 0.5, 1].map((frac, i) => {
        const val = Math.round(minValue + frac * valueRange);
        return (
          <SvgText
            key={`y-${i}`}
            x={padding.left - 8}
            y={padding.top + (1 - frac) * chartHeight + 4}
            textAnchor="end"
            fontFamily="Inter-Regular"
            fontSize={10}
            fill="#8A8A82"
            fontWeight={500}
          >
            {`${val}`}
          </SvgText>
        );
      })}
    </Svg>
  );
};

const TrendChartsSection = () => {
  return (
    <View
      className="bg-surface rounded-[24px] p-5"
      style={{ marginHorizontal: 24, marginTop: 16 }}
    >
      <Text
        style={{
          fontFamily: "SpaceGrotesk-SemiBold",
          fontSize: 17,
          fontWeight: 600,
          lineHeight: 22,
          color: "#0E0F0C",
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
                backgroundColor: "#0E0F0C",
                borderRadius: 2,
                opacity: 0.5,
              }}
            />
            <Text className="text-[11px] text-muted-foreground">Departures</Text>
          </View>
        </View>

        <LineChart
          data={HIRING_TREND}
          width={332}
          height={130}
          color="#FF5A1F"
          secondaryColor="#0E0F0C"
          showSecondary
        />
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

        <LineChart
          data={ATTRITION_TREND}
          width={332}
          height={100}
          color="#0E0F0C"
        />
      </View>
    </View>
  );
};

export default TrendChartsSection;
