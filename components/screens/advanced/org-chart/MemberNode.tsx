import React from "react";
import { View, Text, Pressable } from "react-native";
import OrgAvatar from "./OrgAvatar";
import type { OrgUserRow } from "./data";
import { initialsFromName, colorForUser } from "./data";
import { useThemeColor } from "heroui-native";

type MemberNodeProps = {
  member: OrgUserRow;
  onPress?: (member: OrgUserRow) => void;
};

const MemberNode = ({ member, onPress }: MemberNodeProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <Pressable
      onPress={() => onPress?.(member)}
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingHorizontal: 10,
          paddingVertical: 6,
          backgroundColor: "#FAFAF8",
          borderRadius: 10,
        }}
      >
        <OrgAvatar
          userId={member.$id ?? undefined}
          name={member.full_name ?? undefined}
          initials={initialsFromName(member.full_name)}
          bgColor={colorForUser(member.$id)}
          size={26}
        />
        <View>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Medium",
              fontSize: 11,
              color: foreground,
              lineHeight: 14,
            }}
            numberOfLines={1}
          >
            {member.full_name || "Unknown"}
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 9,
              color: mutedForeground,
            }}
            numberOfLines={1}
          >
            {member.job_title || "—"}
          </Text>
        </View>
      </View>
    </Pressable>
  );
};

export default MemberNode;
