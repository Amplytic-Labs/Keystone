import React, { useMemo, useState } from "react";
import { View, Text, ScrollView, ActivityIndicator, Alert, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { Query, ID, Permission, Role } from "react-native-appwrite";
import { teamPermission, teamAllRoles, teamAdminRoles, selfPermission } from "@/lib/appwrite-helpers";
import { useMembershipCache } from "@/lib/membership-cache";

import {
  PerformanceHeader,
  CycleCard,
  ManagerToggle,
  GoalTabs,
  QuickStats,
  GoalList,
  AddGoalButton,
  FeedbackSummary,
  ReviewList,
  NewReviewButton,
  CreateCycleSheet,
  AssignReviewSheet,
  AddGoalSheet,
  EmptyPerformanceState,
  type PerformanceCycleRow,
  type GoalRow,
  type KeyResultRow,
  type ReviewRow,
  type UserProfileRow,
  type PerfTab,
  computeWeightedFinalRating,
} from "@/components/screens/hr/performance";

const FEATURE_KEY = "performance";

export default function PerformanceScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, profile, isHR, isAdministrator, isOwner, isManager, enabledFeatures } = useSession();
  const [foreground, muted, surface, accent] = useThemeColor(["foreground", "muted", "surface", "accent"]);

  const companyId = profile?.company_id || "";
  const { lookupMembership } = useMembershipCache(companyId);
  const canManage = isHR || isAdministrator || isOwner;
  const featureEnabled = enabledFeatures.includes(FEATURE_KEY);

  const [activeTab, setActiveTab] = useState<PerfTab>("goals");
  const [isManagerView, setIsManagerView] = useState(false);
  const [cycleId, setCycleId] = useState<string>("");
  const [createCycleOpen, setCreateCycleOpen] = useState(false);
  const [assignReviewOpen, setAssignReviewOpen] = useState(false);
  const [addGoalOpen, setAddGoalOpen] = useState(false);

  const { data: cycles, isLoading: cyclesLoading } = useCachedQuery<PerformanceCycleRow>(
    "performance_cycles",
    [Query.equal("company_id", companyId), Query.orderDesc("created_at"), Query.limit(50)],
    { ttlMs: 24 * 60 * 60_000, limit: 50 }
  );

  const activeCycle = useMemo(() => {
    if (cycleId) return (cycles || []).find((c) => c.$id === cycleId) || null;
    if (!cycles || cycles.length === 0) return null;
    return (
      cycles.find((c) => c.status === "active") ||
      cycles[0]
    );
  }, [cycles, cycleId]);

  const cycleIdFilter = activeCycle?.$id || "";

  const { data: goals, isLoading: goalsLoading, hasMore, loadMore, refetch } = useCachedQuery<GoalRow>(
    "goals",
    [
      Query.equal("company_id", companyId),
      ...(cycleIdFilter ? [Query.equal("cycle_id", cycleIdFilter)] : []),
      Query.orderDesc("created_at"),
      Query.limit(25),
    ],
    { ttlMs: 30_000, limit: 25 }
  );

  const { data: keyResults } = useCachedQuery<KeyResultRow>(
    "key_results",
    [
      Query.equal("company_id", companyId),
      Query.orderAsc("sort_order"),
      Query.limit(25),
    ],
    { ttlMs: 30_000, limit: 25 }
  );

  const { data: reviews, isLoading: reviewsLoading } = useCachedQuery<ReviewRow>(
    "reviews",
    [
      Query.equal("company_id", companyId),
      ...(cycleIdFilter ? [Query.equal("cycle_id", cycleIdFilter)] : []),
      Query.orderDesc("created_at"),
      Query.limit(25),
    ],
    { ttlMs: 30_000, limit: 25 }
  );

  const { data: users, isLoading: usersLoading } = useCachedQuery<UserProfileRow>(
    "users",
    [
      Query.equal("company_id", companyId),
      Query.equal("employment_status", "active"),
      Query.orderAsc("full_name"),
      Query.limit(100),
    ],
    { limit: 100 }
  );

  const userMap = useMemo(() => {
    const m: Record<string, UserProfileRow> = {};
    (users || []).forEach((u) => {
      m[u.$id] = u;
    });
    return m;
  }, [users]);

  const keyResultsByGoal = useMemo(() => {
    const m: Record<string, KeyResultRow[]> = {};
    (keyResults || []).forEach((kr) => {
      if (!m[kr.goal_id]) m[kr.goal_id] = [];
      m[kr.goal_id].push(kr);
    });
    Object.keys(m).forEach((goalId) => {
      m[goalId].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
    });
    return m;
  }, [keyResults]);

  const visibleGoals = useMemo(() => {
    return goals || [];
  }, [goals]);

  const stats = useMemo(() => {
    const onTrackCount = visibleGoals.filter((g) => g.status === "goals_set").length;
    const atRiskCount = visibleGoals.filter((g) => g.status === "goals_pending").length;
    const completeCount = visibleGoals.filter(
      (g) => g.status === "rated" || g.status === "closed"
    ).length;
    const avgProgress = visibleGoals.length === 0
      ? 0
      : Math.round(
          visibleGoals.reduce((sum, g) => sum + (g.progress || 0), 0) /
            visibleGoals.length
        );
    return { onTrackCount, atRiskCount, completeCount, avgProgress };
  }, [visibleGoals]);

  const feedbackSummary = useMemo(() => {
    const completed = (reviews || []).filter((r) => r.status === "completed");
    const total = completed.length;
    if (total === 0) return [];
    const high = completed.filter((r) => (r.rating || 0) >= 4).length;
    const mid = completed.filter((r) => (r.rating || 0) >= 3 && (r.rating || 0) < 4).length;
    const low = completed.filter((r) => (r.rating || 0) > 0 && (r.rating || 0) < 3).length;
    return [
      { type: "Positive", count: high, percentage: total === 0 ? 0 : Math.round((high / total) * 100), color: "#22C55E" },
      { type: "Constructive", count: mid, percentage: total === 0 ? 0 : Math.round((mid / total) * 100), color: "#FF5A1F" },
      { type: "Needs Attention", count: low, percentage: total === 0 ? 0 : Math.round((low / total) * 100), color: "#EF4444" },
    ];
  }, [reviews]);

  const handleRateKR = async (goal: GoalRow, kr: KeyResultRow, rating: number) => {
    if (!canManage) {
      Alert.alert("Permission denied", "Only HR+ can rate key results.");
      return;
    }
    try {
      await tablesDB.updateRow({
        databaseId: DATABASE_ID,
        tableId: "key_results",
        rowId: kr.$id,
        data: {
          rating,
          rated_at: new Date().toISOString(),
          rated_by: user?.$id || "",
        },
      });
      await invalidateCacheForTable("key_results");
      const allKrs = keyResultsByGoal[goal.$id] || [];
      const updatedKrs = allKrs.map((k) =>
        k.$id === kr.$id ? { ...k, rating } : k
      );
      const finalRating = computeWeightedFinalRating(updatedKrs);
      if (finalRating !== null) {
        await tablesDB.updateRow({
          databaseId: DATABASE_ID,
          tableId: "goals",
          rowId: goal.$id,
          data: {
            final_rating: finalRating,
            status: "rated",
            updated_at: new Date().toISOString(),
          },
        });
        await invalidateCacheForTable("goals");
      }
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to rate KR.");
    }
  };

  const handleCreateCycle = async (payload: {
    name: string;
    startDate: string;
    endDate: string;
  }) => {
    if (!canManage) {
      Alert.alert("Permission denied", "Only HR+ can create cycles.");
      return;
    }
    try {
      const newCycle = await tablesDB.createRow({
        databaseId: DATABASE_ID,
        tableId: "performance_cycles",
        rowId: ID.unique(),
        data: {
          company_id: companyId,
          name: payload.name,
          start_date: payload.startDate,
          end_date: payload.endDate,
          status: "active",
          avg_progress: 0,
          created_at: new Date().toISOString(),
        },
        permissions: [
          ...teamPermission("read", companyId, ["employee", "manager", "hr", "administrator", "owner"]),
          ...teamPermission("update", companyId, teamAllRoles()),
          ...teamPermission("delete", companyId, teamAdminRoles()),
        ],
      });
      setCycleId(newCycle.$id);
      await invalidateCacheForTable("performance_cycles");
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to create cycle.");
      throw err;
    }
  };

  const handleAssignReview = async (payload: {
    revieweeId: string;
    reviewerId: string;
    type: string;
  }) => {
    if (!canManage) {
      Alert.alert("Permission denied", "Only HR+ can assign reviews.");
      return;
    }
    try {
      const reviewerIdForCreate = payload.type === "self" ? payload.revieweeId : payload.reviewerId;
      await tablesDB.createRow({
        databaseId: DATABASE_ID,
        tableId: "reviews",
        rowId: ID.unique(),
        data: {
          company_id: companyId,
          cycle_id: activeCycle?.$id || null,
          user_id: payload.revieweeId,
          reviewer_id: reviewerIdForCreate,
          type: payload.type,
          status: "pending",
          rating: 0,
          feedback: "",
          last_review_date: null,
          next_review_date: null,
          created_at: new Date().toISOString(),
        },
        permissions: [
          ...selfPermission("read", lookupMembership(payload.revieweeId), payload.revieweeId),
          ...selfPermission("read", lookupMembership(reviewerIdForCreate), reviewerIdForCreate),
          ...teamPermission("read", companyId, teamAllRoles()),
          ...selfPermission("update", lookupMembership(reviewerIdForCreate), reviewerIdForCreate),
          ...teamPermission("update", companyId, teamAllRoles()),
        ],
      });
      await invalidateCacheForTable("reviews");
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to assign review.");
      throw err;
    }
  };

  const handleAddGoal = async (payload: {
    userId: string;
    title: string;
    description: string;
    category: string;
    dueDate: string;
    keyResults: { title: string; description: string; weight: number }[];
  }) => {
    if (!canManage) {
      Alert.alert("Permission denied", "Only HR+ can add goals.");
      return;
    }
    try {
      const goalRow = await tablesDB.createRow({
        databaseId: DATABASE_ID,
        tableId: "goals",
        rowId: ID.unique(),
        data: {
          company_id: companyId,
          user_id: payload.userId,
          cycle_id: activeCycle?.$id || null,
          title: payload.title,
          description: payload.description || null,
          category: payload.category,
          progress: 0,
          status: "goals_set",
          due_date: payload.dueDate,
          final_rating: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        permissions: [
          ...selfPermission("read", lookupMembership(payload.userId), payload.userId),
          ...teamPermission("read", companyId, teamAllRoles()),
          ...selfPermission("update", lookupMembership(payload.userId), payload.userId),
          ...teamPermission("update", companyId, teamAllRoles()),
          ...teamPermission("delete", companyId, teamAdminRoles()),
        ],
      });
      // Create key results in PARALLEL (not sequential loop)
      await Promise.all(payload.keyResults.map((kr: any, i: number) =>
        tablesDB.createRow({
          databaseId: DATABASE_ID,
          tableId: "key_results",
          rowId: ID.unique(),
          data: {
            company_id: companyId,
            goal_id: goalRow.$id,
            user_id: payload.userId,
            title: kr.title,
            description: kr.description || null,
            weight: kr.weight,
            progress: 0,
            rating: 0,
            rated_at: null,
            rated_by: null,
            sort_order: i + 1,
            created_at: new Date().toISOString(),
          },
          permissions: [
            ...selfPermission("read", lookupMembership(payload.userId), payload.userId),
            ...teamPermission("read", companyId, teamAllRoles()),
            ...selfPermission("update", lookupMembership(payload.userId), payload.userId),
            ...teamPermission("update", companyId, teamAllRoles()),
            ...teamPermission("delete", companyId, teamAdminRoles()),
          ],
        })
      ));
      await invalidateCacheForTable("goals");
      await invalidateCacheForTable("key_results");
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to add goal.");
      throw err;
    }
  };

  if (!featureEnabled) {
    return (
      <View className="flex-1 bg-background">
        <StatusBar />
        <View style={{ flex: 1, paddingTop: insets.top }}>
          <PerformanceHeader onBack={() => router.back()} canManage={false} />
          <EmptyPerformanceState featureDisabled tab={activeTab} />
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
          <PerformanceHeader
            onBack={() => router.back()}
            onAddCycle={() => setCreateCycleOpen(true)}
            canManage={canManage}
          />

          <View style={{ paddingHorizontal: 20, marginTop: 8 }}>
            {cyclesLoading ? (
              <View style={{ alignItems: "center", paddingVertical: 24 }}>
                <ActivityIndicator color="#FF5A1F" size="large" />
              </View>
            ) : (
              <CycleCard
                cycle={activeCycle}
                cycles={cycles || []}
                avgProgress={stats.avgProgress}
                onSelectCycle={() => {
                  const buttons: any[] = (cycles || []).map((c) => ({
                    text: c.name,
                    onPress: () => setCycleId(c.$id),
                  }));
                  buttons.push({ text: "Cancel", style: "cancel" });
                  Alert.alert("Switch Cycle", "Pick a cycle:", buttons);
                }}
              />
            )}
          </View>

          {isManager && !isHR && !isAdministrator && !isOwner && (
            <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
              <ManagerToggle
                isManagerView={isManagerView}
                onChange={setIsManagerView}
              />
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
                    { label: "On Track", value: stats.onTrackCount, color: "#22C55E" },
                    { label: "At Risk", value: stats.atRiskCount, color: accent },
                    { label: "Complete", value: stats.completeCount, color: foreground },
                  ]}
                />
                {/* Disclaimer: stats are computed from the loaded page of goals
                    (Query.limit(25)). If the company has more goals than the
                    page size, the numbers above reflect only the first 25 —
                    tap "Load More" to bring in the rest, which updates the
                    counts incrementally. */}
                {hasMore && (goals?.length || 0) > 0 && (
                  <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted, marginTop: 6, textAlign: "center" }}>
                    Showing stats for first {goals?.length || 0} loaded goals — tap Load More for the rest.
                  </Text>
                )}
              </View>

              <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
                {goalsLoading ? (
                  <View style={{ alignItems: "center", paddingVertical: 24 }}>
                    <ActivityIndicator color="#FF5A1F" size="large" />
                  </View>
                ) : visibleGoals.length === 0 ? (
                  <EmptyPerformanceState tab="goals" />
                ) : (
                  <GoalList
                    goals={visibleGoals}
                    keyResultsByGoal={keyResultsByGoal}
                    ownerMap={Object.keys(userMap).reduce(
                      (acc, id) => ({ ...acc, [id]: userMap[id].full_name }),
                      {} as Record<string, string>
                    )}
                    isManagerView={isManagerView}
                    canManage={canManage}
                    onRateKR={handleRateKR}
                  />
                )}
              </View>

              {canManage && (
                <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
                  <AddGoalButton onPress={() => setAddGoalOpen(true)} />
                </View>
              )}
            </>
          )}

          {activeTab === "reviews" && (
            <>
              <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
                <FeedbackSummary items={feedbackSummary} />
              </View>

              <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
                {reviewsLoading ? (
                  <View style={{ alignItems: "center", paddingVertical: 24 }}>
                    <ActivityIndicator color="#FF5A1F" size="large" />
                  </View>
                ) : (
                  <ReviewList
                    reviews={reviews || []}
                    userMap={Object.keys(userMap).reduce(
                      (acc, id) => ({
                        ...acc,
                        [id]: { full_name: userMap[id].full_name, job_title: userMap[id].job_title },
                      }),
                      {} as Record<string, { full_name: string; job_title: string | null }>
                    )}
                    reviewerMap={Object.keys(userMap).reduce(
                      (acc, id) => ({ ...acc, [id]: userMap[id].full_name }),
                      {} as Record<string, string>
                    )}
                    isManagerView={isManagerView}
                  />
                )}
              </View>

              {canManage && (
                <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
                  <NewReviewButton onPress={() => setAssignReviewOpen(true)} />
                </View>
              )}
            </>
          )}
          {hasMore ? (
            <Pressable onPress={loadMore} style={{ alignItems: "center", paddingVertical: 16 }}>
              <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FF5A1F" }}>Load More</Text>
            </Pressable>
          ) : null}
        </ScrollView>
      </View>

      <CreateCycleSheet
        isOpen={createCycleOpen}
        onOpenChange={setCreateCycleOpen}
        onSubmit={handleCreateCycle}
      />

      <AssignReviewSheet
        isOpen={assignReviewOpen}
        onOpenChange={setAssignReviewOpen}
        users={users || []}
        cycle={activeCycle}
        usersLoading={usersLoading}
        onSubmit={handleAssignReview}
      />

      <AddGoalSheet
        isOpen={addGoalOpen}
        onOpenChange={setAddGoalOpen}
        users={users || []}
        cycle={activeCycle}
        onSubmit={handleAddGoal}
      />
    </View>
  );
}
