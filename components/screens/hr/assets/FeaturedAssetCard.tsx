import React from "react";
import { View, Text } from "react-native";
import { useThemeColor } from "heroui-native";
import type { AssetRow, UserProfileRow } from "./data";
import { categoryEmoji, formatDate, formatCurrency, initialsFromName, statusLabel } from "./data";

type FeaturedAssetCardProps = {
  asset: AssetRow | null;
  assignee?: UserProfileRow | null;
};

const FeaturedAssetCard = ({ asset, assignee }: FeaturedAssetCardProps) => {
  if (!asset) return null;
  return (
    <View
      style={{
        marginHorizontal: 20,
        marginBottom: 24,
        minHeight: 140,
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
        Newest Asset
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
          numberOfLines={1}
        >
          {categoryEmoji(asset.category)} {asset.name}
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
          {asset.serial_number || "—"} · {formatCurrency(asset.purchase_value)}
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Medium",
            fontSize: 12,
            color: "#FFFFFF",
          }}
        >
          {asset.status === "assigned" && assignee
            ? `Assigned to: ${assignee.full_name}`
            : `Status: ${statusLabel(asset.status)}`}
        </Text>
      </View>
    </View>
  );
};

export default FeaturedAssetCard;
