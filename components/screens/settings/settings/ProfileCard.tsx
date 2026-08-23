import React from "react";
import { View, Text } from "react-native";
import { Avatar, useThemeColor } from "heroui-native";

type ProfileCardProps = {
  initials: string;
  name: string;
  email: string;
  roleLabel: string;
  roleColor: string;
};

export function ProfileCard({
  initials,
  name,
  email,
  roleLabel,
  roleColor,
}: ProfileCardProps) {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const badgeBg = `${roleColor}20`;

  return (
    <View
      style={{
        backgroundColor: surface,
        borderRadius: 24,
        padding: 20,
        flexDirection: "row",
        alignItems: "center",
        gap: 16,
      }}
    >
      <Avatar
        size="lg"
        variant="default"
        color="default"
        style={{ backgroundColor: "#0E0F0C", borderRadius: 20 }}
      >
        <Avatar.Fallback>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 20,
              fontWeight: "700",
              color: "#FFFFFF",
              letterSpacing: -0.5,
            }}
          >
            {initials}
          </Text>
        </Avatar.Fallback>
      </Avatar>

      <View style={{ flex: 1, gap: 4 }}>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 18,
            fontWeight: "700",
            lineHeight: 24,
            color: foreground,
          }}
        >
          {name}
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 13,
            color: mutedForeground,
            lineHeight: 18,
          }}
        >
          {email}
        </Text>
      </View>

      <View
        style={{
          backgroundColor: badgeBg,
          borderRadius: 9999,
          paddingVertical: 6,
          paddingHorizontal: 12,
        }}
      >
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 11,
            fontWeight: "600",
            color: roleColor,
            letterSpacing: 0.3,
          }}
        >
          {roleLabel}
        </Text>
      </View>
    </View>
  );
}

export default ProfileCard;
