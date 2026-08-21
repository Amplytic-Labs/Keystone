import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import Svg, { Circle, Text as SvgText } from "react-native-svg";
import { DIVERSITY_METRICS } from "./data";
import type { DiversitySegment } from "./types";

const StyledFeather = withUniwind(Feather);

type DonutChartProps = {
  data: DiversitySegment[];
  size?: number;
  strokeWidth?: number;
};

const DonutChart = ({ data, size = 110, strokeWidth = 20 }: DonutChartProps) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  let cumulativeOffset = 0;
  const arcData: Array<{
    color: string;
    arcLength: number;
    offset: number;
  }> = [];

  for (let i = 0; i < data.length; i++) {
    const seg = data[i];
    const offset = cumulativeOffset;
    const arcLength = (seg.percentage / 100) * circumference;
    cumulativeOffset += arcLength;
    arcData.push({ color: seg.color, arcLength, offset });
  }

  const total = data.reduce((sum, s) => sum + s.value, 0);

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Circle
        cx={center}
        cy={center}
        r={radius}
        fill="none"
        stroke="#F4F2EC"
        strokeWidth={strokeWidth}
      />
      {arcData.map((item, index) => (
        <Circle
          key={index}
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={item.color}
          strokeWidth={strokeWidth}
          strokeDasharray={`${item.arcLength} ${circumference}`}
          strokeDashoffset={-item.offset}
          strokeLinecap="round"
          originX={center}
          originY={center}
          rotation={-90}
        />
      ))}
      <SvgText
        x={center}
        y={center - 4}
        textAnchor="middle"
        fontFamily="SpaceGrotesk-Bold"
        fontSize={22}
        fontWeight={700}
        fill="#0E0F0C"
      >
        {total.toLocaleString()}
      </SvgText>
      <SvgText
        x={center}
        y={center + 14}
        textAnchor="middle"
        fontFamily="Inter-Regular"
        fontSize={11}
        fontWeight={500}
        fill="#8A8A82"
      >
        Total
      </SvgText>
    </Svg>
  );
};

type MiniDonutProps = {
  segments: DiversitySegment[];
  size?: number;
};

const MiniDonut = ({ segments, size = 64 }: MiniDonutProps) => {
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  let offset = 0;
  const arcs: Array<{
    dash: string;
    dashOffset: number;
    color: string;
  }> = [];

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    const dashLength = (seg.percentage / 100) * circumference;
    const currentOffset = offset;
    offset += dashLength;
    arcs.push({
      dash: `${dashLength} ${circumference}`,
      dashOffset: -currentOffset,
      color: seg.color,
    });
  }

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Circle
        cx={center}
        cy={center}
        r={radius}
        fill="none"
        stroke="#F4F2EC"
        strokeWidth={strokeWidth}
      />
      {arcs.map((arc, i) => (
        <Circle
          key={i}
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={arc.color}
          strokeWidth={strokeWidth}
          strokeDasharray={arc.dash}
          strokeDashoffset={arc.dashOffset}
          originX={center}
          originY={center}
          rotation={-90}
          strokeLinecap="round"
        />
      ))}
    </Svg>
  );
};

const DiversitySection = () => {
  const mainData = DIVERSITY_METRICS[0];
  const miniData = DIVERSITY_METRICS.slice(1);

  return (
    <View
      className="bg-surface rounded-[24px] p-5"
      style={{ marginHorizontal: 24, marginTop: 16 }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 17,
            fontWeight: 600,
            lineHeight: 22,
            color: "#0E0F0C",
          }}
        >
          Diversity Metrics
        </Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            paddingHorizontal: 12,
            paddingVertical: 6,
            backgroundColor: "#F4F2EC",
            borderRadius: 9999,
          }}
        >
          <StyledFeather name="zap" size={14} color="#FF5A1F" />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 11,
              fontWeight: 600,
              color: "#0E0F0C",
            }}
          >
            DEI Score: A-
          </Text>
        </View>
      </View>

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 20,
          marginBottom: 20,
        }}
      >
        <DonutChart data={mainData.segments} size={110} strokeWidth={20} />

        <View style={{ flex: 1, gap: 8 }}>
          {mainData.segments.map((seg) => (
            <View
              key={seg.label}
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              <View
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 5,
                  backgroundColor: seg.color,
                }}
              />
              <Text
                className="text-[12px] text-foreground"
                style={{ flex: 1, fontFamily: "Inter-Regular" }}
              >
                {seg.label}
              </Text>
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-SemiBold",
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#0E0F0C",
                }}
              >
                {`${seg.percentage}%`}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <View style={{ flexDirection: "row", gap: 12 }}>
        {miniData.map((metric) => (
          <View
            key={metric.category}
            style={{
              flex: 1,
              backgroundColor: "#F4F2EC",
              borderRadius: 14,
              padding: 14,
              alignItems: "center",
              gap: 10,
            }}
          >
            <Text
              className="text-[11px] text-muted-foreground"
              style={{
                fontFamily: "Inter-SemiBold",
                fontWeight: 600,
                textAlign: "center",
              }}
            >
              {metric.category}
            </Text>
            <MiniDonut segments={metric.segments} size={64} />
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 4,
                justifyContent: "center",
              }}
            >
              {metric.segments.slice(0, 3).map((seg) => (
                <Text
                  key={seg.label}
                  className="text-[9px] text-muted-foreground"
                  style={{ fontFamily: "Inter-Regular" }}
                >
                  {`\u25CF ${seg.percentage}%`}
                </Text>
              ))}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

export default DiversitySection;
