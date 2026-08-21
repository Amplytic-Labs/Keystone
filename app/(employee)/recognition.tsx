import React, { useState } from "react";
import { View, ScrollView, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import {
  RecognitionHeader,
  StatsGrid,
  RecognitionTabs,
  FeedTab,
  BadgesTab,
  RewardsTab,
  LeaderboardTab,
  GiveRecognitionFab,
  type RecognitionTabId,
} from "@/components/screens/employee/recognition";

const RecognitionScreen = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<RecognitionTabId>("feed");
  const [likedIds, setLikedIds] = useState<Set<number>>(new Set([2, 4]));
  const [rewardsCategory, setRewardsCategory] = useState("All");

  const handleLikeToggle = (id: number) => {
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View
        style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 96 }}
        >
          <RecognitionHeader onBackPress={() => router.back()} />
          <StatsGrid />
          <RecognitionTabs activeTab={activeTab} onChange={setActiveTab} />

          {activeTab === "feed" && (
            <FeedTab likedIds={likedIds} onLikeToggle={handleLikeToggle} />
          )}
          {activeTab === "badges" && <BadgesTab />}
          {activeTab === "rewards" && (
            <RewardsTab
              activeCategory={rewardsCategory}
              onCategoryPress={setRewardsCategory}
            />
          )}
          {activeTab === "leaderboard" && <LeaderboardTab />}
        </ScrollView>

        <View
          pointerEvents="box-none"
          style={{
            position: "absolute",
            bottom: 24,
            right: 24,
          }}
        >
          <GiveRecognitionFab onPress={() => {}} />
        </View>
      </View>
    </View>
  );
};

export default RecognitionScreen;
