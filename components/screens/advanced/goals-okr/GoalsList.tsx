import React from "react";
import { View, Text, Pressable } from "react-native";
import GoalCard from "./GoalCard";
import { goalTabs, type Goal, type GoalTabId } from "./data";
import { useThemeColor } from "heroui-native";

type GoalsListProps = {
  goals: Goal[];
  activeTab: GoalTabId;
  isManagerView: boolean;
  onRateChange: (goalId: number, krIndex: number, rating: number) => void;
  onViewAll?: () => void;
};

const getSectionTitle = (tab: GoalTabId): string => {
  if (tab === "my-goals") return "My Active Goals";
  if (tab === "team-goals") return "Team Objectives";
  return "Company OKRs";
};

const GoalsList = ({
  goals,
  activeTab,
  isManagerView,
  onRateChange,
  onViewAll,
}: GoalsListProps) => {
  const foreground = useThemeColor("foreground");
  const accent = useThemeColor("accent");
  return (
    <View style={{ paddingHorizontal: 24, marginTop: 20, gap: 14 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 18,
            color: foreground,
          }}
        >
          {getSectionTitle(activeTab)}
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

      {goals.map((goal) => (
        <GoalCard
          key={goal.id}
          goal={goal}
          isManagerView={isManagerView}
          onRateChange={(krIndex, rating) => onRateChange(goal.id, krIndex, rating)}
        />
      ))}
    </View>
  );
};

export default GoalsList;

export { goalTabs };
