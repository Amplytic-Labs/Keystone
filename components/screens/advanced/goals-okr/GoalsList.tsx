import React from "react";
import { View, Text } from "react-native";
import GoalCard from "./GoalCard";
import type { Goal, KeyResult, GoalTabId } from "./data";

type GoalsListProps = {
  goals: Goal[];
  keyResultsByGoal: (goalId: string) => KeyResult[];
  activeTab: GoalTabId;
  isManagerView: boolean;
  onRateKr?: (krId: string, rating: number) => void;
};

const GoalsList = ({ goals, keyResultsByGoal, activeTab, isManagerView, onRateKr }: GoalsListProps) => {
  const title = activeTab === "personal" ? "Personal Goals" : activeTab === "team" ? "Team Objectives" : "Company OKRs";
  return (
    <View style={{ paddingHorizontal: 24, marginTop: 20, gap: 14 }}>
      <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 18, color: "#0E0F0C" }}>{title}</Text>
      {goals.length === 0 ? <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: "#8A8A82", paddingVertical: 24, textAlign: "center" }}>No goals in this category yet.</Text> : goals.map((goal) => <GoalCard key={goal.$id} goal={goal} keyResults={keyResultsByGoal(goal.$id)} isManagerView={isManagerView} onRateKr={onRateKr} />)}
    </View>
  );
};
export default GoalsList;
