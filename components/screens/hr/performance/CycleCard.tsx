import React from "react";
import { View, Text } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type CycleCardProps = {
  avgProgress: number;
};

const CycleCard = ({ avgProgress }: CycleCardProps) => {
  const accent = useThemeColor("accent");
  return (
    <View>
      <LinearGradient
        colors={["#0E0F0C", "#2a2b28"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          borderRadius: 20,
          padding: 18,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View style={{ gap: 4 }}>
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 11,
              color: "rgba(244, 242, 236, 0.5)",
            }}
          >
            Current Cycle
          </Text>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 20,
              color: "#FFFFFF",
            }}
          >
            Q1 2026
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 12,
              color: accent,
            }}
          >
            {avgProgress}% avg progress
          </Text>
        </View>

        <View
          style={{
            width: 52,
            height: 52,
            borderRadius: 16,
            backgroundColor: "rgba(255, 90, 31, 0.15)",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <StyledFeather name="award" size={26} color="#FF5A1F" />
        </View>
      </LinearGradient>
    </View>
  );
};

export default CycleCard;
