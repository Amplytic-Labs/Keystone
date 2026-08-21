import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { TeamTimeOff } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type TeamAwayCardProps = {
  member: TeamTimeOff;
};

const TeamAwayCard = ({ member }: TeamAwayCardProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  return (
    <View
      style={{
        backgroundColor: surface,
        borderRadius: 14,
        paddingTop: 12,
        paddingBottom: 12,
        paddingLeft: 14,
        paddingRight: 14,
        flexDirection: "row",
        alignItems: "center",
      }}
    >
      <View
        style={{
          width: 38,
          height: 38,
          borderRadius: 12,
          backgroundColor: `${member.color}20`,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 12,
            color: member.color,
          }}
        >
          {member.avatar}
        </Text>
      </View>
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 14,
            color: foreground,
            marginBottom: 2,
          }}
        >
          {member.name}
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <StyledFeather name="calendar" size={11} color="#8A8A82" />
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 12,
              color: mutedForeground,
              marginLeft: 4,
            }}
          >
            {member.dates}
          </Text>
        </View>
      </View>
      <View
        style={{
          backgroundColor: `${member.color}1F`,
          paddingHorizontal: 10,
          paddingVertical: 5,
          borderRadius: 9999,
        }}
      >
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 11,
            color: member.color,
          }}
        >
          {member.type}
        </Text>
      </View>
    </View>
  );
};

export default TeamAwayCard;
