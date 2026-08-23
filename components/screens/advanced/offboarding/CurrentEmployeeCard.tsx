import React from "react";
import { View, Text } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import type { CurrentEmployee } from "./types";
import { useThemeColor } from "heroui-native";

type CurrentEmployeeCardProps = {
  employee: CurrentEmployee;
};

const CurrentEmployeeCard = ({ employee }: CurrentEmployeeCardProps) => {
  const accent = useThemeColor("accent");
  return (
    <View style={{ marginHorizontal: 24, marginTop: 16 }}>
      <LinearGradient
        colors={["#0E0F0C", "#1a1b18"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          borderRadius: 20,
          padding: 20,
          flexDirection: "row",
          alignItems: "center",
          gap: 16,
        }}
      >
        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: 20,
            backgroundColor: "#FF5A1F",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 22,
              fontWeight: 700,
              color: "#FFFFFF",
            }}
          >
            {employee.initials}
          </Text>
        </View>

        <View style={{ flex: 1, gap: 4 }}>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 17,
              fontWeight: 600,
              color: "#FFFFFF",
            }}
          >
            {employee.name}
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 13,
              color: accent,
            }}
          >
            {employee.title}
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 11,
              color: "rgba(255,255,255,0.5)",
            }}
          >
            {`Last Day: ${employee.lastDay} \u00B7 Reason: ${employee.reason}`}
          </Text>
        </View>

        <View
          style={{
            backgroundColor: "#FF5A1F",
            borderRadius: 16,
            paddingHorizontal: 12,
            paddingVertical: 8,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 16,
              fontWeight: 700,
              color: "#FFFFFF",
              lineHeight: 16,
            }}
          >
            {employee.daysLeft}
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 9,
              color: "rgba(255,255,255,0.8)",
              textTransform: "uppercase",
              letterSpacing: 0.5,
              marginTop: 2,
            }}
          >
            days left
          </Text>
        </View>
      </LinearGradient>
    </View>
  );
};

export default CurrentEmployeeCard;
