import React from "react";
import { View, Text, Pressable } from "react-native";
import OrgAvatar from "./OrgAvatar";
import type { OrgPerson } from "./data";
import { useThemeColor } from "heroui-native";

type MemberNodeProps = {
  member: OrgPerson;
  onPress?: (member: OrgPerson) => void;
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
        <OrgAvatar initials={member.initials} bgColor={member.bgColor} size={26} />
        <View>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Medium",
              fontSize: 11,
              color: foreground,
              lineHeight: 14,
            }}
          >
            {member.name}
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 9,
              color: mutedForeground,
            }}
          >
            {member.title}
          </Text>
        </View>
      </View>
    </Pressable>
  );
};

export default MemberNode;
