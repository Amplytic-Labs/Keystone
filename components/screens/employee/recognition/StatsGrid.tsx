import React from "react";
import { View } from "react-native";
import StatCard from "./StatCard";
import { MY_STATS } from "./data";

const StatsGrid = () => {
  return (
    <View
      style={{
        paddingHorizontal: 20,
        marginTop: 8,
        flexDirection: "row",
        flexWrap: "wrap",
        marginHorizontal: -5,
      }}
    >
      <View style={{ width: "50%", paddingHorizontal: 5, marginBottom: 10 }}>
        <StatCard
          iconName="trending-up"
          iconBg="#FEF3C7"
          iconColor="#F59E0B"
          label="Points This Month"
          value={`${MY_STATS.pointsThisMonth}`}
          variant="light"
        />
      </View>
      <View style={{ width: "50%", paddingHorizontal: 5, marginBottom: 10 }}>
        <StatCard
          iconName="heart"
          iconBg="#DBEAFE"
          iconColor="#3B82F6"
          label="Received"
          value={`${MY_STATS.recognitionsReceived}`}
          variant="light"
        />
      </View>
      <View style={{ width: "50%", paddingHorizontal: 5, marginBottom: 10 }}>
        <StatCard
          iconName="send"
          iconBg="#D1FAE5"
          iconColor="#10B981"
          label="Given"
          value={`${MY_STATS.recognitionsGiven}`}
          variant="light"
        />
      </View>
      <View style={{ width: "50%", paddingHorizontal: 5, marginBottom: 10 }}>
        <StatCard
          iconName="award"
          iconBg="#FCD34D"
          iconColor="#FFFFFF"
          label="Rank"
          value={`#${MY_STATS.leaderboardRank}`}
          variant="dark"
        />
      </View>
    </View>
  );
};

export default StatsGrid;
