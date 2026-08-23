import React from "react";
import { View, Text } from "react-native";
import { useThemeColor } from "heroui-native";

type NewHireCardProps = {
  completedTasks: number;
  totalTasks: number;
};

const NewHireCard = ({ completedTasks, totalTasks }: NewHireCardProps) => {
  const accent = useThemeColor("accent");
  return (
    <View
      style={{
        backgroundColor: "#0E0F0C",
        borderRadius: 24,
        padding: 24,
        flexDirection: "row",
        alignItems: "center",
        gap: 16,
      }}
    >
      <View
        style={{
          width: 72,
          height: 72,
          borderRadius: 24,
          backgroundColor: "#FF5A1F",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 24,
            color: "#FFFFFF",
          }}
        >
          SK
        </Text>
      </View>

      <View style={{ flex: 1, gap: 4 }}>
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 18,
            color: "#FFFFFF",
          }}
        >
          Sarah Kim
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 14,
            color: accent,
          }}
        >
          Senior Engineer
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 12,
            color: "rgba(255,255,255,0.6)",
          }}
        >
          Start date: March 20, 2026
        </Text>
      </View>

      <View
        style={{
          backgroundColor: "#FF5A1F",
          borderRadius: 20,
          paddingVertical: 6,
          paddingHorizontal: 12,
        }}
      >
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 12,
            color: "#FFFFFF",
          }}
        >
          Day 3 of 5
        </Text>
      </View>
    </View>
  );
};

export default NewHireCard;
