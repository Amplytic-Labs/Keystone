import React from "react";
import { View, Text, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { BackButton } from "@/components/common/BackButton";
import CycleCard from "./CycleCard";
import ManagerToggle from "./ManagerToggle";
import GoalTabs, { type PerfTab } from "./GoalTabs";
import QuickStats from "./QuickStats";
import GoalList from "./GoalList";
import AddGoalButton from "./AddGoalButton";
import FeedbackSummary from "./FeedbackSummary";
import ReviewList from "./ReviewList";
import NewReviewButton from "./NewReviewButton";
import { GOALS, type Goal, type KeyResult } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

const PerformanceScreen = () => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const accent = useThemeColor("accent");
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [activeTab, setActiveTab] = React.useState<PerfTab>("goals");
  const [isManagerView, setIsManagerView] = React.useState(false);
  const [goals, setGoals] = React.useState<Goal[]>(GOALS);

  const handleRateChange = (
    goalId: number,
    krIndex: number,
    rating: number,
  ) => {
    setGoals((prev) =>
      prev.map((goal) => {
        if (goal.id !== goalId) return goal;
        const updatedKeyResults = [...goal.keyResults];
        updatedKeyResults[krIndex] = {
          ...updatedKeyResults[krIndex],
          rating,
        } as KeyResult;
        const ratingsWithWeights = updatedKeyResults.filter(
          (kr) => kr.rating !== undefined,
        );
        let finalRating: number | undefined = undefined;
        if (ratingsWithWeights.length === updatedKeyResults.length) {
          finalRating =
            updatedKeyResults.reduce(
              (sum, kr) => sum + ((kr.rating || 0) * kr.weight),
              0,
            ) / 100;
        }
        return {
          ...goal,
          keyResults: updatedKeyResults,
          finalRating,
        };
      }),
    );
  };

  const onTrackCount = goals.filter((g) => g.status === "goals_set").length;
  const atRiskCount = goals.filter((g) => g.status === "goals_pending").length;
  const completeCount = goals.filter(
    (g) => g.status === "rated" || g.status === "closed",
  ).length;
  const avgProgress = Math.round(
    goals.reduce((sum, g) => sum + g.progress, 0) / goals.length,
  );

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
          <View
            style={{
              paddingHorizontal: 20,
              paddingTop: 12,
              paddingBottom: 16,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <BackButton onPress={() => router.back()} />
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-Bold",
                  fontSize: 24,
                  color: foreground,
                  lineHeight: 30,
                  letterSpacing: -0.5,
                }}
              >
                Performance
              </Text>
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 13,
                  color: mutedForeground,
                  marginTop: 2,
                }}
              >
                Track goals & reviews
              </Text>
            </View>
          </View>

          <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
            <CycleCard avgProgress={avgProgress} />
          </View>

          <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
            <ManagerToggle
              isManagerView={isManagerView}
              onChange={setIsManagerView}
            />
          </View>

          {isManagerView && activeTab === "goals" && (
            <View style={{ paddingHorizontal: 20, marginTop: 12 }}>
              <View
                style={{
                  backgroundColor: "rgba(255, 90, 31, 0.08)",
                  borderRadius: 12,
                  paddingVertical: 12,
                  paddingHorizontal: 14,
                  flexDirection: "row",
                  alignItems: "flex-start",
                  gap: 10,
                }}
              >
                <View style={{ marginTop: 1 }}>
                  <StyledFeather name="star" size={18} color="#FF5A1F" />
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text
                    style={{
                      fontFamily: "Inter-SemiBold",
                      fontSize: 12,
                      color: foreground,
                    }}
                  >
                    Manager Rating Mode Active
                  </Text>
                  <Text
                    style={{
                      fontFamily: "Inter-Regular",
                      fontSize: 11,
                      color: mutedForeground,
                      lineHeight: 15,
                    }}
                  >
                    Expand goals to rate each Key Result from 1-5 stars. Final
                    ratings are calculated as weighted averages.
                  </Text>
                </View>
              </View>
            </View>
          )}

          <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
            <GoalTabs activeTab={activeTab} onChange={setActiveTab} />
          </View>

          {activeTab === "goals" && (
            <>
              <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
                <QuickStats
                  stats={[
                    { label: "On Track", value: onTrackCount, color: "#22C55E" },
                    { label: "At Risk", value: atRiskCount, color: accent },
                    { label: "Complete", value: completeCount, color: foreground },
                  ]}
                />
              </View>

              <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
                <GoalList
                  isManagerView={isManagerView}
                  onRateChange={handleRateChange}
                  goals={goals}
                />
              </View>

              <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
                <AddGoalButton />
              </View>
            </>
          )}

          {activeTab === "reviews" && (
            <>
              <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
                <FeedbackSummary />
              </View>

              <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
                <ReviewList isManagerView={isManagerView} />
              </View>

              <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
                <NewReviewButton />
              </View>
            </>
          )}
        </ScrollView>
      </View>
    </View>
  );
};

export default PerformanceScreen;
