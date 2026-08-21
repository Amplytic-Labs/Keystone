import React from "react";
import { View, Text } from "react-native";
import Svg, { Path, Defs, LinearGradient, Stop, Circle, G, Text as SvgText } from "react-native-svg";
import {
  ATTENDANCE_TREND,
  CHART_WIDTH,
  CHART_HEIGHT,
  CHART_PADDING,
  scaleY,
  scaleStepX,
} from "./data";

const AttendanceTrendChart = () => {
  const stepX = scaleStepX();
  const trendPath = ATTENDANCE_TREND.map((point, i) => {
    const x = CHART_PADDING + i * stepX;
    const y = scaleY(point.rate);
    return `${i === 0 ? "M" : "L"} ${x} ${y}`;
  }).join(" ");

  const areaPath =
    `M ${CHART_PADDING} ${CHART_HEIGHT} ` +
    `L ${CHART_PADDING} ${scaleY(ATTENDANCE_TREND[0].rate)} ` +
    ATTENDANCE_TREND.map((point, i) => {
      const x = CHART_PADDING + i * stepX;
      const y = scaleY(point.rate);
      return `L ${x} ${y}`;
    }).join(" ") +
    ` L ${CHART_PADDING + (ATTENDANCE_TREND.length - 1) * stepX} ${CHART_HEIGHT} Z`;

  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 24,
        padding: 20,
      }}
    >
      <Text
        style={{
          fontFamily: "SpaceGrotesk-SemiBold",
          fontSize: 17,
          color: "#0E0F0C",
          lineHeight: 22,
          marginBottom: 16,
        }}
      >
        Monthly Attendance Trend
      </Text>

      <View style={{ alignItems: "center" }}>
        <Svg width={CHART_WIDTH} height={100} viewBox={`0 0 ${CHART_WIDTH} 100`}>
          <Defs>
            <LinearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <Stop offset="0%" stopColor="#FF5A1F" stopOpacity={0.3} />
              <Stop offset="100%" stopColor="#FF5A1F" stopOpacity={0.02} />
            </LinearGradient>
          </Defs>

          <Path d={areaPath} fill="url(#areaGradient)" />

          <Path
            d={trendPath}
            fill="none"
            stroke="#FF5A1F"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {ATTENDANCE_TREND.map((point, i) => {
            const cx = CHART_PADDING + i * stepX;
            const cy = scaleY(point.rate);
            return (
              <G key={point.month}>
                <Circle cx={cx} cy={cy} r={5} fill="#FFFFFF" stroke="#FF5A1F" strokeWidth={2.5} />
                <Circle cx={cx} cy={cy} r={2.5} fill="#FF5A1F" />
                <SvgText
                  x={cx}
                  y={cy - 12}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={600}
                  fontFamily="SpaceGrotesk-SemiBold"
                  fill="#0E0F0C"
                >
                  {point.rate}%
                </SvgText>
                <SvgText
                  x={cx}
                  y={95}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={500}
                  fontFamily="Inter-Medium"
                  fill="#8A8A82"
                >
                  {point.month}
                </SvgText>
              </G>
            );
          })}
        </Svg>
      </View>
    </View>
  );
};

export default AttendanceTrendChart;
