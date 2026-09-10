import React from "react";
import { View, Text, Pressable } from "react-native";
import OrgAvatar from "./OrgAvatar";
import type { OrgUserRow } from "./data";
import { initialsFromName, colorForUser } from "./data";
import { useThemeColor } from "heroui-native";

type OrgNodeProps = {
  user: OrgUserRow;
  teamSize?: number;
  isCEO?: boolean;
  isCompact?: boolean;
  onPress?: (user: OrgUserRow) => void;
};

const OrgNode = ({ user, teamSize, isCEO = false, isCompact = false, onPress }: OrgNodeProps) => {
  const background = useThemeColor("background");
  const surface = useThemeColor("surface");
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const nodePaddingHorizontal = isCompact ? 10 : 14;
  const nodePaddingVertical = isCompact ? 8 : 12;
  const avatarSize = isCompact ? 28 : isCEO ? 44 : 36;
  const nameSize = isCompact ? 11 : isCEO ? 13 : 12;
  const titleSize = isCompact ? 9 : 10;
  const initials = initialsFromName(user.full_name);
  const avatarColor = isCEO ? "#FF5A1F" : colorForUser(user.$id);

  return (
    <Pressable
      onPress={() => onPress?.(user)}
      style={({ pressed }) => ({ opacity: pressed ? 0.92 : 1 })}
    >
      <View
        style={{
          backgroundColor: isCEO ? "#0E0F0C" : surface,
          borderRadius: isCEO ? 20 : 16,
          paddingHorizontal: nodePaddingHorizontal,
          paddingVertical: nodePaddingVertical,
          alignItems: "center",
          gap: isCompact ? 4 : 6,
        }}
      >
        <OrgAvatar
          userId={user.$id ?? undefined}
          name={user.full_name ?? undefined}
          initials={initials}
          bgColor={avatarColor}
          size={avatarSize}
        />
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: nameSize,
            color: isCEO ? "#FFFFFF" : foreground,
            textAlign: "center",
            lineHeight: nameSize + 4,
          }}
          numberOfLines={1}
        >
          {user.full_name || "Unknown"}
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: titleSize,
            color: isCEO ? "rgba(255, 255, 255, 0.7)" : "#8A8A82",
            textAlign: "center",
          }}
          numberOfLines={1}
        >
          {user.job_title || "—"}
        </Text>
        {teamSize !== undefined && teamSize > 0 ? (
          <View
            style={{
              backgroundColor: background,
              borderRadius: 9999,
              paddingHorizontal: 6,
              paddingVertical: 2,
              marginTop: 2,
            }}
          >
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 9,
                color: mutedForeground,
              }}
            >
              {teamSize} members
            </Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
};

export default OrgNode;
