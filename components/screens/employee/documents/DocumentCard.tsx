import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { Card, useThemeColor } from "heroui-native";
import type { DocumentItem } from "./data";

const StyledFeather = withUniwind(Feather);

type DocumentCardProps = {
  document: DocumentItem;
  onDownloadPress?: (document: DocumentItem) => void;
  onMorePress?: (document: DocumentItem) => void;
};

const DocumentCard = ({
  document,
  onDownloadPress,
  onMorePress,
}: DocumentCardProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <Card
      variant="default"
      className="rounded-[20px] p-4 flex-row items-center"
      style={{ gap: 14 }}
    >
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          backgroundColor: document.iconBg,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <StyledFeather
          name={document.iconName}
          size={22}
          color={document.iconColor}
        />
      </View>

      <View style={{ flex: 1, gap: 4 }}>
        <Text
          numberOfLines={1}
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 14,
            color: foreground,
          }}
        >
          {document.title}
        </Text>
        <Text
          numberOfLines={1}
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 12,
            color: mutedForeground,
          }}
        >
          {document.meta}
        </Text>
      </View>

      <View style={{ alignItems: "flex-end", gap: 8 }}>
        <View
          style={{
            backgroundColor: document.badgeColor,
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: 9999,
          }}
        >
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 11,
              color: document.badgeTextColor,
            }}
          >
            {document.badge}
          </Text>
        </View>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Pressable
            onPress={() => onDownloadPress?.(document)}
            hitSlop={4}
            style={({ pressed }) => ({
              width: 32,
              height: 32,
              borderRadius: 10,
              backgroundColor: background,
              alignItems: "center",
              justifyContent: "center",
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <StyledFeather name="download" size={14} color="#0E0F0C" />
          </Pressable>
          <Pressable
            onPress={() => onMorePress?.(document)}
            hitSlop={4}
            style={({ pressed }) => ({
              width: 32,
              height: 32,
              borderRadius: 10,
              backgroundColor: background,
              alignItems: "center",
              justifyContent: "center",
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <StyledFeather name="more-vertical" size={14} color="#0E0F0C" />
          </Pressable>
        </View>
      </View>
    </Card>
  );
};

export default DocumentCard;
