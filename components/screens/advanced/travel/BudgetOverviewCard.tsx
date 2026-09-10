import React from "react";
import { View, Text, useWindowDimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { ProgressBar } from "@/components/common/charts";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type BudgetOverviewCardProps = {
  budgetLabel?: string;
  budgetAmount?: string;
  spentLabel?: string;
  spentAmount?: string;
  progressPercent?: number;
  remainingAmount?: string;
  tripsThisQuarter?: string;
};

const BudgetOverviewCard = ({
  budgetLabel = "Q1 2025 Travel Budget",
  budgetAmount = "$45,000",
  spentLabel = "Spent: $28,450",
  progressPercent = 63,
  remainingAmount = "$16,550",
  tripsThisQuarter = "6 trips",
}: BudgetOverviewCardProps) => {
  const mutedForeground = useThemeColor("muted");
  const accent = useThemeColor("accent");
  const { width: screenWidth } = useWindowDimensions();
  const barWidth = Math.max(screenWidth - 88, 80);
  return (
    <View style={{ paddingHorizontal: 24, paddingTop: 8, paddingBottom: 20 }}>
      <LinearGradient
        colors={["#0E0F0C", "#1a1b18"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ borderRadius: 24, padding: 20, gap: 16 }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <View>
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 11,
                color: mutedForeground,
                textTransform: "uppercase",
                letterSpacing: 0.5,
              }}
            >
              {budgetLabel}
            </Text>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 28,
                color: "#FFFFFF",
                marginTop: 4,
                lineHeight: 28,
              }}
            >
              {budgetAmount}
            </Text>
          </View>
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              backgroundColor: "rgba(255, 90, 31, 0.15)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name="send" size={20} color="#FF5A1F" />
          </View>
        </View>

        <View>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginBottom: 8,
            }}
          >
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 11,
                color: "#B8B5AC",
              }}
            >
              {spentLabel}
            </Text>
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 11,
                color: accent,
              }}
            >
              {progressPercent}%
            </Text>
          </View>
          <ProgressBar
            progress={progressPercent}
            width={barWidth}
            height={8}
            color="#FF5A1F"
            trackColor="rgba(255, 255, 255, 0.1)"
            radius={4}
          />
        </View>

        <View
          style={{
            flexDirection: "row",
            gap: 16,
            paddingTop: 12,
            borderTopWidth: 1,
            borderTopColor: "rgba(255, 255, 255, 0.08)",
          }}
        >
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 10,
                color: mutedForeground,
                marginBottom: 2,
              }}
            >
              Remaining
            </Text>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-SemiBold",
                fontSize: 15,
                color: "#FFFFFF",
              }}
            >
              {remainingAmount}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 10,
                color: mutedForeground,
                marginBottom: 2,
              }}
            >
              Trips This Quarter
            </Text>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-SemiBold",
                fontSize: 15,
                color: "#FFFFFF",
              }}
            >
              {tripsThisQuarter}
            </Text>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
};

export default BudgetOverviewCard;
