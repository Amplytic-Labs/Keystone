import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { DonutChart, type DonutSegment } from "@/components/common/charts";
import type { DiversityData, DiversitySegment } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

const toSegments = (segments: DiversitySegment[]): DonutSegment[] =>
  segments.map((seg) => ({
    value: seg.percentage,
    color: seg.color,
    label: seg.label,
  }));

type DiversityDonutProps = {
  data: DiversitySegment[];
  size?: number;
  strokeWidth?: number;
  centerLabel?: string;
  centerSubLabel?: string;
};

const DiversityDonut = ({
  data,
  size = 110,
  strokeWidth = 20,
  centerLabel,
  centerSubLabel,
}: DiversityDonutProps) => {
  return (
    <DonutChart
      segments={toSegments(data)}
      size={size}
      strokeWidth={strokeWidth}
      centerLabel={centerLabel}
      centerSubLabel={centerSubLabel}
      centerLabelColor="#0E0F0C"
      centerSubLabelColor="#8A8A82"
    />
  );
};

type DiversitySectionProps = {
  data: DiversityData[];
};

const DiversitySection = ({ data }: DiversitySectionProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");

  if (data.length === 0) {
    return (
      <View
        className="bg-surface rounded-[24px] p-5"
        style={{ marginHorizontal: 24, marginTop: 16 }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 17,
            color: foreground,
            marginBottom: 4,
          }}
        >
          Diversity Metrics
        </Text>
        <Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: "#8A8A82" }}>
          No employee data available yet.
        </Text>
      </View>
    );
  }

  const mainData = data[0];
  const miniData = data.slice(1);
  const total = mainData.segments.reduce((sum, s) => sum + s.value, 0);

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
            color: foreground,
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
            backgroundColor: background,
            borderRadius: 9999,
          }}
        >
          <StyledFeather name="zap" size={14} color="#FF5A1F" />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 11,
              fontWeight: 600,
              color: foreground,
            }}
          >
            Live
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
        <DiversityDonut
          data={mainData.segments}
          size={110}
          strokeWidth={20}
          centerLabel={total.toLocaleString()}
          centerSubLabel="Total"
        />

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
                numberOfLines={1}
              >
                {seg.label}
              </Text>
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-SemiBold",
                  fontSize: 13,
                  fontWeight: 600,
                  color: foreground,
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
              backgroundColor: background,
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
            <DiversityDonut data={metric.segments} size={64} strokeWidth={14} />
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
