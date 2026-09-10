import React from "react";
import { View, Text } from "react-native";
import { useThemeColor } from "heroui-native";
import { AppAvatar } from "@/components/common/AppAvatar";

type ProfileCardProps = {
  /** Appwrite user $id for the avatar photo source. */
  userId?: string;
  /** Full name — used both for the initials fallback and for Avatars.getPhotoURL. */
  name: string;
  initials: string;
  email: string;
  roleLabel: string;
  roleColor: string;
};

export function ProfileCard({
  userId,
  name,
  initials,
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
      {/* Avatars.getPhotoURL — resolves the user's best-available photo
          (OAuth2 identity → Gravatar → Libravatar → Appwrite Initials).
          Falls back to initials on network failure or if no photo exists. */}
      <AppAvatar
        userId={userId}
        name={name}
        initials={initials}
        bgColor="#0E0F0C"
        textColor="#FFFFFF"
        size={64}
      />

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
