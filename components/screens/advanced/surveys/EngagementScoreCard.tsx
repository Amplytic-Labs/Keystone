import React from "react";
import { View, Text } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path, Text as SvgText } from "react-native-svg";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type EngagementScoreCardProps = {
  score: number;
  trend: string;
  participation: string;
};

const getScoreColor = (s: number) => {
  if (s >= 50) return "#22C55E";
  if (s >= 20) return "#FF5A1F";
  if (s >= 0) return "#FFB800";
  return "#FF5A1F";
};

const NPSGauge = ({ score }: { score: number }) => {
  const scoreColor = getScoreColor(score);
  const gaugePercentage = Math.min(Math.max((score + 100) / 200 * 100, 0), 100);

  return (
    <View style={{ width: 140, height: 80 }}>
      <Svg width={140} height={80} viewBox="0 0 140 80">
        <Path
          d="M 10 70 A 60 60 0 0 1 130 70"
          fill="none"
          stroke="rgba(255,255,255,0.15)"
          strokeWidth={12}
          strokeLinecap="round"
        />
        <Path
          d="M 10 70 A 60 60 0 0 1 130 70"
          fill="none"
          stroke={scoreColor}
          strokeWidth={12}
          strokeLinecap="round"
          strokeDasharray={`${gaugePercentage * 1.884} 188.4`}
        />
        <SvgText x={25} y={62} fill="rgba(255,255,255,0.4)" fontSize={9} fontFamily="Inter-Regular">
          {"-100"}
        </SvgText>
        <SvgText x={110} y={62} fill="rgba(255,255,255,0.4)" fontSize={9} fontFamily="Inter-Regular">
          {"+100"}
        </SvgText>
      </Svg>
    </View>
  );
};

const EngagementScoreCard = ({ score, trend, participation }: EngagementScoreCardProps) => {
  return (
    <View style={{ marginHorizontal: 24, marginTop: 16 }}>
      <LinearGradient
        colors={["#0E0F0C", "#1a1b18"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          borderRadius: 20,
          padding: 20,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <View
          style={{
            position: "absolute",
            top: -30,
            right: -30,
            width: 120,
            height: 120,
            backgroundColor: "rgba(255, 90, 31, 0.15)",
            borderRadius: 60,
          }}
        />

        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 12,
                color: "rgba(244, 242, 236, 0.5)",
                fontWeight: 500,
                textTransform: "uppercase",
                letterSpacing: 0.5,
              }}
            >
              Employee Net Promoter Score
            </Text>

            <View
              style={{
                flexDirection: "row",
                alignItems: "baseline",
                gap: 6,
                marginTop: 8,
                marginBottom: 12,
              }}
            >
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-Bold",
                  fontSize: 48,
                  fontWeight: 700,
                  color: "#FFFFFF",
                  lineHeight: 48,
                  letterSpacing: -2,
                }}
              >
                +{score}
              </Text>
            </View>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                marginBottom: 8,
              }}
            >
              <StyledFeather name="trending-up" size={14} color="#22C55E" />
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 13,
                  color: "#22C55E",
                  fontWeight: 600,
                }}
              >
                {trend}
              </Text>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <StyledFeather name="users" size={12} color="rgba(244, 242, 236, 0.5)" />
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 12,
                  color: "rgba(244, 242, 236, 0.6)",
                }}
              >
                {participation}
              </Text>
            </View>
          </View>

          <NPSGauge score={score} />
        </View>
      </LinearGradient>
    </View>
  );
};

export default EngagementScoreCard;
