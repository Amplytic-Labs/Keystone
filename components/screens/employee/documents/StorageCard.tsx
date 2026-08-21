import React from "react";
import { View, Text, useWindowDimensions } from "react-native";
import { ProgressBar } from "@/components/common/charts";
import { STORAGE_USAGE } from "./data";
import { useThemeColor } from "heroui-native";

const StorageCard = () => {
  const accent = useThemeColor("accent");
  const { width: screenWidth } = useWindowDimensions();
  const barWidth = screenWidth - 80;

  return (
    <View
      className="rounded-3xl p-5"
      style={{
        marginHorizontal: 20,
        marginTop: 16,
        backgroundColor: "#0E0F0C",
      }}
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
            fontFamily: "Inter-Medium",
            fontSize: 13,
            color: "rgba(244, 242, 236, 0.6)",
          }}
        >
          Storage Used
        </Text>
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 13,
            color: accent,
          }}
        >
          Manage
        </Text>
      </View>

      <View style={{ marginBottom: 16 }}>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 28,
            lineHeight: 34,
            color: "#FFFFFF",
          }}
        >
          {STORAGE_USAGE.usedLabel}
        </Text>
      </View>

      <View style={{ marginBottom: 16 }}>
        <ProgressBar
          progress={STORAGE_USAGE.progressPercent}
          width={barWidth}
          height={6}
          color="#FF5A1F"
          trackColor="rgba(255, 255, 255, 0.15)"
          radius={3}
        />
      </View>

      <View style={{ flexDirection: "row", gap: 16, flexWrap: "wrap" }}>
        {STORAGE_USAGE.breakdown.map((item) => (
          <Text
            key={item.id}
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 12,
              color: "rgba(244, 242, 236, 0.7)",
            }}
          >
            {item.label}: {item.value}
          </Text>
        ))}
      </View>
    </View>
  );
};

export default StorageCard;
