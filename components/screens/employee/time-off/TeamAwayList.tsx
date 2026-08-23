import React from "react";
import { View, Text, Pressable } from "react-native";
import { TEAM_TIME_OFF } from "./data";
import TeamAwayCard from "./TeamAwayCard";
import { useThemeColor } from "heroui-native";

type TeamAwayListProps = {
  onViewAll?: () => void;
};

const TeamAwayList = ({ onViewAll }: TeamAwayListProps) => {
  const foreground = useThemeColor("foreground");
  const accent = useThemeColor("accent");
  return (
    <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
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
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 17,
            color: foreground,
          }}
        >
          Team Away
        </Text>
        <Pressable onPress={onViewAll} hitSlop={8}>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 13,
              color: accent,
            }}
          >
            View all
          </Text>
        </Pressable>
      </View>
      <View style={{ gap: 10 }}>
        {TEAM_TIME_OFF.map((member) => (
          <TeamAwayCard key={member.id} member={member} />
        ))}
      </View>
    </View>
  );
};

export default TeamAwayList;
