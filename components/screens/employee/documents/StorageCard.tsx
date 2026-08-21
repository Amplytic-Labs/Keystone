import React from "react";
import { View, Text } from "react-native";
import { STORAGE_USAGE } from "./data";

const StorageCard = () => {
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
            color: "#FF5A1F",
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

      <View
        style={{
          width: "100%",
          height: 6,
          backgroundColor: "rgba(255, 255, 255, 0.15)",
          borderRadius: 3,
          overflow: "hidden",
          marginBottom: 16,
        }}
      >
        <View
          style={{
            width: `${STORAGE_USAGE.progressPercent}%`,
            height: "100%",
            backgroundColor: "#FF5A1F",
            borderRadius: 3,
          }}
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
