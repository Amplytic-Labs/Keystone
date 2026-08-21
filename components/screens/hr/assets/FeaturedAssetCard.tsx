import React from "react";
import { View, Text } from "react-native";
import { FEATURED_ASSET } from "./data";

const FeaturedAssetCard = () => {
  return (
    <View
      style={{
        marginHorizontal: 20,
        marginBottom: 24,
        height: 140,
        backgroundColor: "#FF5A1F",
        borderRadius: 32,
        padding: 24,
        overflow: "hidden",
        justifyContent: "space-between",
      }}
    >
      <Text
        style={{
          fontFamily: "Inter-SemiBold",
          fontSize: 11,
          letterSpacing: 1.65,
          textTransform: "uppercase",
          color: "#FFFFFF",
          opacity: 0.85,
        }}
      >
        Newly Added
      </Text>

      <View>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 20,
            lineHeight: 26,
            color: "#FFFFFF",
            marginBottom: 6,
          }}
        >
          {FEATURED_ASSET.title}
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 13,
            color: "#FFFFFF",
            opacity: 0.9,
            marginBottom: 4,
          }}
        >
          {FEATURED_ASSET.id} • {FEATURED_ASSET.price}
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Medium",
            fontSize: 12,
            color: "#FFFFFF",
          }}
        >
          Assigned to: {FEATURED_ASSET.assignee}
        </Text>
      </View>
    </View>
  );
};

export default FeaturedAssetCard;
