import React from "react";
import { View, Text, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { ProgressRing } from "@/components/common/charts";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type ProgressOverviewCardProps = {
  progress: number;
  onTrackCount: string;
  onTrackLabel: string;
  quarterLabel: string;
  onQuarterPress?: () => void;
};

const ProgressOverviewCard = ({
  progress = 72,
  onTrackCount = "8 of 11",
  onTrackLabel = "goals on track",
  quarterLabel = "Q1 2025",
  onQuarterPress,
}: ProgressOverviewCardProps) => {
  const accent = useThemeColor("accent");
  return (
    <View style={{ paddingHorizontal: 24, marginTop: 8 }}>
      <LinearGradient
        colors={["#0E0F0C", "#2a2b28"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          borderRadius: 24,
          padding: 24,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <ProgressRing
          size={120}
          strokeWidth={10}
          progress={progress}
          color="#FF5A1F"
          trackColor="rgba(255, 255, 255, 0.12)"
          centerLabel={`${progress}%`}
          centerLabelColor="#FFFFFF"
        />

        <View style={{ alignItems: "flex-end", gap: 12 }}>
          <View style={{ alignItems: "flex-end" }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                justifyContent: "flex-end",
                marginBottom: 4,
              }}
            >
              <StyledFeather name="trending-up" size={16} color="#FF5A1F" />
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-Bold",
                  fontSize: 22,
                  color: "#FFFFFF",
                }}
              >
                {onTrackCount}
              </Text>
            </View>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 13,
                color: "rgba(244, 242, 236, 0.7)",
              }}
            >
              {onTrackLabel}
            </Text>
          </View>

          <Pressable
            onPress={onQuarterPress}
            hitSlop={8}
            style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                backgroundColor: "rgba(255, 90, 31, 0.15)",
                borderRadius: 10,
                paddingHorizontal: 14,
                paddingVertical: 8,
              }}
            >
              <StyledFeather name="align-center" size={14} color="#FF5A1F" />
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 13,
                  color: accent,
                }}
              >
                {quarterLabel}
              </Text>
              <StyledFeather name="chevron-down" size={14} color="#FF5A1F" />
            </View>
          </Pressable>
        </View>
      </LinearGradient>
    </View>
  );
};

export default ProgressOverviewCard;
