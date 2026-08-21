import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import {
  WellnessHeader,
  MoodCheckInCard,
  WellnessScoreCard,
  StreakCard,
  ActiveChallenges,
  MoodTrendChartCard,
  AchievementsSection,
  ResourcesSection,
  EncouragingFooter,
} from "@/components/screens/employee/wellness";

const WellnessScreen = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [checkedInToday, setCheckedInToday] = useState(false);
  const [activeChallengeId, setActiveChallengeId] = useState<number | null>(
    null
  );

  const handleMoodSelect = (value: number) => {
    setSelectedMood(value);
    setCheckedInToday(true);
  };

  const handleToggleChallenge = (id: number) => {
    setActiveChallengeId((current) => (current === id ? null : id));
  };

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View
        style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 32 }}
        >
          <WellnessHeader onBackPress={() => router.back()} />
          <MoodCheckInCard
            selectedMood={selectedMood}
            checkedInToday={checkedInToday}
            onSelectMood={handleMoodSelect}
          />
          <View
            style={{
              flexDirection: "row",
              gap: 16,
              paddingHorizontal: 20,
              marginTop: 20,
            }}
          >
            <View style={{ flex: 1 }}>
              <WellnessScoreCard />
            </View>
            <View style={{ flex: 1 }}>
              <StreakCard />
            </View>
          </View>
          <ActiveChallenges
            activeChallengeId={activeChallengeId}
            onToggleChallenge={handleToggleChallenge}
          />
          <MoodTrendChartCard />
          <AchievementsSection />
          <ResourcesSection />
          <EncouragingFooter />
        </ScrollView>
      </View>
    </View>
  );
};

export default WellnessScreen;
