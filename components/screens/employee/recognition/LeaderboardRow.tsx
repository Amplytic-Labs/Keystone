import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import RecognitionAvatar from "./RecognitionAvatar";
import type { LeaderboardEntry } from "./data";

const StyledFeather = withUniwind(Feather);

type LeaderboardRowProps = {
  entry: LeaderboardEntry;
};

const LeaderboardRow = ({ entry }: LeaderboardRowProps) => {
  return (
    <View
      className="bg-surface rounded-2xl"
      style={{
        paddingVertical: 12,
        paddingHorizontal: 16,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
      }}
    >
      <Text
        style={{
          fontFamily: "SpaceGrotesk-Bold",
          fontSize: 16,
          color: "#C4C4BE",
          width: 28,
          textAlign: "center",
        }}
      >
        #{entry.rank}
      </Text>
      <RecognitionAvatar initials={entry.initials} size={36} />
      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 14,
            color: "#0E0F0C",
          }}
        >
          {entry.name}
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 11,
            color: "#8A8A82",
            marginTop: 2,
          }}
        >
          {entry.recognitionsGiven} given · {entry.recognitionsReceived}{" "}
          received
        </Text>
      </View>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 4,
        }}
      >
        <StyledFeather name="star" size={14} color="#FF5A1F" />
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 14,
            color: "#FF5A1F",
          }}
        >
          {entry.points.toLocaleString()}
        </Text>
      </View>
    </View>
  );
};

export default LeaderboardRow;
