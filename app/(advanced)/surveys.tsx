import React from "react";
import { View, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import {
  Header,
  EngagementScoreCard,
  ActiveSurveysSection,
  RecentResultsSection,
  QuickPollSection,
  ACTIVE_SURVEYS,
  RECENT_RESULTS,
  QUICK_POLL,
  NPS_SCORE,
  NPS_TREND,
  NPS_PARTICIPATION,
} from "@/components/screens/advanced/surveys";

const SurveysScreen = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
          <Header onBellPress={() => {}} />

          <EngagementScoreCard
            score={NPS_SCORE}
            trend={NPS_TREND}
            participation={NPS_PARTICIPATION}
          />

          <ActiveSurveysSection
            surveys={ACTIVE_SURVEYS}
            onCreateNew={() => {}}
            onTakeSurvey={() => {}}
          />

          <RecentResultsSection results={RECENT_RESULTS} onViewReport={() => {}} />

          <QuickPollSection poll={QUICK_POLL} />
        </ScrollView>
      </View>
    </View>
  );
};

export default SurveysScreen;
