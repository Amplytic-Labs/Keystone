import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { AdvancedHeader, AddFab } from "@/components/screens/advanced/_shared";
import { useThemeColor } from "heroui-native";
import {
  ProgressOverviewCard,
  ManagerModeToggle,
  ManagerInfoBanner,
  GoalsTabBar,
  GoalsList,
  goalsData,
  type Goal,
  type GoalTabId,
} from "@/components/screens/advanced/goals-okr";

const GoalsOKRScreen = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<GoalTabId>("my-goals");
  const [isManagerView, setIsManagerView] = useState(false);
  const [goals, setGoals] = useState<Goal[]>(goalsData);

  const handleRateChange = (goalId: number, krIndex: number, rating: number) => {
    setGoals((prev) =>
      prev.map((goal) => {
        if (goal.id !== goalId) return goal;
        const updatedKeyResults = [...goal.keyResults];
        updatedKeyResults[krIndex] = { ...updatedKeyResults[krIndex], rating };
        const allRated = updatedKeyResults.every((kr) => kr.rating !== undefined);
        let finalRating: number | undefined = undefined;
        if (allRated) {
          finalRating = updatedKeyResults.reduce(
            (sum, kr) => sum + ((kr.rating || 0) * kr.weight),
            0,
          ) / 100;
        }
        return { ...goal, keyResults: updatedKeyResults, finalRating };
      }),
    );
  };

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 96 }}>
          <AdvancedHeader
            title="Goals & OKRs"
            subtitle="Q1 2025 Progress"
            titleSize={20}
            onBack={() => router.back()}
          />

          <ProgressOverviewCard
            progress={72}
            onTrackCount="8 of 11"
            onTrackLabel="goals on track"
            quarterLabel="Q1 2025"
          />

          <ManagerModeToggle
            enabled={isManagerView}
            onToggle={() => setIsManagerView(!isManagerView)}
          />

          <ManagerInfoBanner visible={isManagerView} />

          <View style={{ marginTop: isManagerView ? 16 : 20 }}>
            <GoalsTabBar value={activeTab} onChange={setActiveTab} />
          </View>

          <GoalsList
            goals={goals}
            activeTab={activeTab}
            isManagerView={isManagerView}
            onRateChange={handleRateChange}
          />
        </ScrollView>

        <AddFab onPress={() => {}} color="#FF5A1F" iconColor="#FFFFFF" />
      </View>
    </View>
  );
};

export default GoalsOKRScreen;
