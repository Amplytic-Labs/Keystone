import React from "react";
import { View, Text } from "react-native";
import Svg, { Path, Circle, Defs, LinearGradient, Stop } from "react-native-svg";
import { MOOD_HISTORY } from "./data";

const CHART_WIDTH = 280;
const CHART_HEIGHT = 120;
const PADDING = 20;
const MAX_MOOD = 5;
const MIN_MOOD = 1;

const MoodTrendChart = () => {
  const validPoints = MOOD_HISTORY.filter((d) => d.mood !== null);
  const points = validPoints.map((d, i) => {
    const x =
      PADDING + (i * (CHART_WIDTH - 2 * PADDING)) / (MOOD_HISTORY.length - 1);
    const y =
      CHART_HEIGHT -
      PADDING -
      ((d.mood! - MIN_MOOD) / (MAX_MOOD - MIN_MOOD)) *
        (CHART_HEIGHT - 2 * PADDING);
    return { x, y, day: d.day };
  });

  const pathD = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");
  const areaD =
    pathD +
    ` L ${points[points.length - 1].x} ${CHART_HEIGHT - PADDING} L ${
      points[0].x
    } ${CHART_HEIGHT - PADDING} Z`;

  return (
    <View
      style={{
        width: "100%",
        borderRadius: 12,
        padding: 8,
        backgroundColor: "rgba(34, 197, 94, 0.05)",
      }}
    >
      <Svg width="100%" height={CHART_HEIGHT} viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}>
        <Defs>
          <LinearGradient id="moodGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor="#22C55E" stopOpacity={0.3} />
            <Stop offset="100%" stopColor="#22C55E" stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Path d={areaD} fill="url(#moodGradient)" />
        <Path
          d={pathD}
          fill="none"
          stroke="#22C55E"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {points.map((p, i) => (
          <Circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={5}
            fill="white"
            stroke="#22C55E"
            strokeWidth={2}
          />
        ))}
        {MOOD_HISTORY[6].mood === null && (
          <Circle
            cx={PADDING + (6 * (CHART_WIDTH - 2 * PADDING)) / 6}
            cy={CHART_HEIGHT - PADDING - 30}
            r={5}
            fill="white"
            stroke="#D1D5DB"
            strokeWidth={2}
            strokeDasharray="3 2"
          />
        )}
      </Svg>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-around",
          marginTop: 4,
          paddingHorizontal: 16,
        }}
      >
        {MOOD_HISTORY.map((entry) => (
          <Text
            key={entry.day}
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 10,
              color: entry.mood === null ? "#9CA3AF" : "#9CA3AF",
            }}
          >
            {entry.day}
          </Text>
        ))}
      </View>
    </View>
  );
};

type MoodTrendChartCardProps = {
  averageLabel?: string;
};

const MoodTrendChartCard = ({ averageLabel = "Average: Good 😊" }: MoodTrendChartCardProps) => {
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
              color: "#8A8A82",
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
