import React from "react";
import { View, Text } from "react-native";
import { CHALLENGES, type Challenge } from "./data";
import ChallengeCard from "./ChallengeCard";

type ActiveChallengesProps = {
  activeChallengeId: number | null;
  onToggleChallenge: (id: number) => void;
};

const ActiveChallenges = ({
  activeChallengeId,
  onToggleChallenge,
}: ActiveChallengesProps) => {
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
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Text style={{ fontSize: 18 }}>🎯</Text>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 16,
              color: "#1F2937",
            }}
          >
            Active Challenges
          </Text>
        </View>
        <Text
          style={{
            fontFamily: "Inter-Medium",
            fontSize: 12,
            color: "#7C3AED",
          }}
        >
          View All ›
        </Text>
      </View>
      <View style={{ gap: 12 }}>
        {CHALLENGES.map((challenge: Challenge) => (
          <ChallengeCard
            key={challenge.id}
            challenge={challenge}
            isActive={activeChallengeId === challenge.id}
            onToggle={() => onToggleChallenge(challenge.id)}
          />
        ))}
      </View>
    </View>
  );
};

export default ActiveChallenges;
