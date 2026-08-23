import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { TEAM_MEMBERS, TEAM_DATA } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type TeamMembersListProps = {
  onViewAll?: () => void;
};

const TeamMembersList = ({ onViewAll }: TeamMembersListProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const accent = useThemeColor("accent");
  const visibleMembers = TEAM_MEMBERS.slice(0, 4);
  const hasMore = TEAM_DATA.memberCount > 4;

  return (
    <View style={{ paddingHorizontal: 24, paddingBottom: 16 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 10,
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 16,
            fontWeight: "600",
            color: foreground,
          }}
        >
          Members
        </Text>
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 13,
            fontWeight: "600",
            color: accent,
          }}
        >
          {TEAM_DATA.memberCount} members
        </Text>
      </View>

      <View style={{ gap: 8 }}>
        {visibleMembers.map((member) => (
          <View
            key={member.id}
            className="bg-surface"
            style={{
              borderRadius: 14,
              paddingVertical: 10,
              paddingHorizontal: 12,
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
            }}
          >
            <View
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                backgroundColor: member.avatarColor + "20",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-Bold",
                  fontSize: 12,
                  fontWeight: "700",
                  color: member.avatarColor,
                }}
              >
                {member.initials}
              </Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-SemiBold",
                  fontSize: 13,
                  fontWeight: "600",
                  color: foreground,
                  marginBottom: 1,
                }}
              >
                {member.name}
              </Text>
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 11,
                  color: mutedForeground,
                }}
              >
                {member.role}
              </Text>
            </View>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 5,
              }}
            >
              <View
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: member.statusDotColor,
                }}
              />
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 10,
                  color: mutedForeground,
                }}
              >
                {member.statusText}
              </Text>
            </View>
          </View>
        ))}

        {hasMore && (
          <Pressable
            onPress={onViewAll}
            hitSlop={4}
            style={({ pressed }) => ({
              opacity: pressed ? 0.85 : 1,
              width: "100%",
              paddingVertical: 10,
              paddingHorizontal: 12,
              backgroundColor: "transparent",
              borderWidth: 1,
              borderColor: "#D4D4CC",
              borderStyle: "dashed",
              borderRadius: 12,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
            })}
          >
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 13,
                fontWeight: "500",
                color: mutedForeground,
              }}
            >
              View all {TEAM_DATA.memberCount} members
            </Text>
            <StyledFeather name="chevron-right" size={14} color="#8A8A82" />
          </Pressable>
        )}
      </View>
    </View>
  );
};

export default TeamMembersList;
