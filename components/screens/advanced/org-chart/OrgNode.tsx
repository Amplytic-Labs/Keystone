import React from "react";
import { View, Text, Pressable } from "react-native";
import OrgAvatar from "./OrgAvatar";
import type { OrgPerson } from "./data";
import { useThemeColor } from "heroui-native";

type OrgNodeProps = {
  person: OrgPerson;
  isCEO?: boolean;
  isCompact?: boolean;
  onPress?: (person: OrgPerson) => void;
};

const OrgNode = ({ person, isCEO = false, isCompact = false, onPress }: OrgNodeProps) => {
  const background = useThemeColor("background");

  const mutedForeground = useThemeColor("muted");
  const nodePaddingHorizontal = isCompact ? 10 : isCEO ? 14 : 14;
  const nodePaddingVertical = isCompact ? 8 : isCEO ? 12 : 12;
  const avatarSize = isCompact ? 28 : isCEO ? 44 : 36;
  const nameSize = isCompact ? 11 : isCEO ? 13 : 12;
  const titleSize = isCompact ? 9 : 10;

  return (
    <Pressable
      onPress={() => onPress?.(person)}
      style={({ pressed }) => ({ opacity: pressed ? 0.92 : 1 })}
    >
      <View
        style={{
          backgroundColor: isCEO ? "#0E0F0C" : "#FFFFFF",
          borderRadius: isCEO ? 20 : 16,
          paddingHorizontal: nodePaddingHorizontal,
          paddingVertical: nodePaddingVertical,
          alignItems: "center",
          gap: isCompact ? 4 : 6,
        }}
      >
        <OrgAvatar
          initials={person.initials}
          bgColor={isCEO ? "#FF5A1F" : person.bgColor}
          size={avatarSize}
        />
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: nameSize,
            color: isCEO ? "#FFFFFF" : "#0E0F0C",
            textAlign: "center",
            lineHeight: nameSize + 4,
          }}
        >
          {person.name}
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: titleSize,
            color: isCEO ? "rgba(255, 255, 255, 0.7)" : "#8A8A82",
            textAlign: "center",
          }}
        >
          {person.title}
        </Text>
        {person.teamSize ? (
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
              {person.teamSize} members
            </Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
};

export default OrgNode;
