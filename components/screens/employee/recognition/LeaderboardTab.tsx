import React from "react";
import { View, Text } from "react-native";
import LeaderboardPodium from "./LeaderboardPodium";
import LeaderboardRow from "./LeaderboardRow";
import { LEADERBOARD } from "./data";

const LeaderboardTab = () => {
  return (
    <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
      <View style={{ marginBottom: 16 }}>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 18,
            color: "#0E0F0C",
          }}
        >
          Monthly Champions
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 13,
            color: "#8A8A82",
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
