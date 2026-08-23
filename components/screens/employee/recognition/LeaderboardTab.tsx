import React from "react";
import { View, Text } from "react-native";
import LeaderboardPodium from "./LeaderboardPodium";
import LeaderboardRow from "./LeaderboardRow";
import { LEADERBOARD } from "./data";
import { useThemeColor } from "heroui-native";

const LeaderboardTab = () => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
      <View style={{ marginBottom: 16 }}>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 18,
            color: foreground,
          }}
        >
          Monthly Champions
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 13,
            color: mutedForeground,
            marginTop: 2,
          }}
        >
          Top recognizers this month
        </Text>
      </View>

      <LeaderboardPodium />

      <View style={{ gap: 8 }}>
        {LEADERBOARD.slice(3).map((entry) => (
          <LeaderboardRow key={entry.rank} entry={entry} />
        ))}
      </View>
    </View>
  );
};

export default LeaderboardTab;
