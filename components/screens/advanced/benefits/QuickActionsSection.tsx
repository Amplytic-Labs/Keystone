import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type QuickActionsSectionProps = {
  onViewGuide?: () => void;
  onDownloadCards?: () => void;
  onContactAdmin?: () => void;
};

const QuickActionsSection = ({
  onViewGuide,
  onDownloadCards,
  onContactAdmin,
}: QuickActionsSectionProps) => {
  const foreground = useThemeColor("foreground");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  return (
    <View style={{ paddingHorizontal: 24, paddingBottom: 24 }}>
      <Text
        style={{
          fontFamily: "SpaceGrotesk-SemiBold",
          fontWeight: 600,
          fontSize: 18,
          lineHeight: 24,
          color: foreground,
          marginBottom: 16,
        }}
      >
        Quick Actions
      </Text>

      <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap" }}>
        {onViewGuide ? (
          <Pressable
            onPress={onViewGuide}
            hitSlop={4}
            style={({ pressed }) => ({
              opacity: pressed ? 0.85 : 1,
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              paddingHorizontal: 16,
              paddingVertical: 12,
              backgroundColor: surface,
              borderRadius: 14,
            })}
          >
            <StyledFeather name="file-text" size={16} color="#0E0F0C" />
            <Text
              className="text-[13px] font-medium text-foreground"
              style={{ fontFamily: "Inter-Medium" }}
            >
              View Benefits Guide
            </Text>
          </Pressable>
        ) : null}

        {onDownloadCards ? (
          <Pressable
            onPress={onDownloadCards}
            hitSlop={4}
            style={({ pressed }) => ({
              opacity: pressed ? 0.9 : 1,
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              paddingHorizontal: 16,
              paddingVertical: 12,
              backgroundColor: "#0E0F0C",
              borderRadius: 14,
            })}
          >
            <StyledFeather name="download" size={16} color="#FFFFFF" />
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 13,
                fontWeight: 600,
                color: "#FFFFFF",
              }}
            >
              Download ID Cards
            </Text>
          </Pressable>
        ) : null}

        {onContactAdmin ? (
          <Pressable
            onPress={onContactAdmin}
            hitSlop={4}
            style={({ pressed }) => ({
              opacity: pressed ? 0.85 : 1,
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              paddingHorizontal: 16,
              paddingVertical: 12,
              backgroundColor: surface,
              borderWidth: 1,
              borderColor: border,
              borderRadius: 14,
            })}
          >
            <StyledFeather name="message-square" size={16} color="#0E0F0C" />
            <Text
              className="text-[13px] font-medium text-foreground"
              style={{ fontFamily: "Inter-Medium" }}
            >
              Contact Benefits Admin
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
};

export default QuickActionsSection;
