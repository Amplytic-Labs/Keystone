import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type SectionHeaderProps = {
  title: string;
  badgeText?: string;
  badgeColor?: string;
  actionText?: string;
  onAction?: () => void;
};

const SectionHeader = ({
  title,
  badgeText,
  badgeColor = "#FF5A1F",
  actionText,
  onAction,
}: SectionHeaderProps) => {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 12,
      }}
    >
      <Text
        style={{
          fontFamily: "SpaceGrotesk-Bold",
          fontSize: 16,
          color: "#0E0F0C",
        }}
      >
        {title}
      </Text>
      {badgeText && (
        <View
          style={{
            backgroundColor: "rgba(255, 90, 31, 0.10)",
            borderRadius: 999,
            paddingVertical: 2,
            paddingHorizontal: 8,
          }}
        >
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 12,
              color: badgeColor,
            }}
          >
            {badgeText}
          </Text>
        </View>
      )}
      {actionText && (
        <Pressable
          onPress={onAction}
          hitSlop={6}
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        >
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 12,
              color: "#FF5A1F",
            }}
          >
            {actionText}
          </Text>
        </Pressable>
      )}
    </View>
  );
};

export default SectionHeader;
