import React from "react";
import { View, Text, FlatList, ActivityIndicator, Alert, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { AdvancedHeader, AddFab } from "@/components/screens/advanced/_shared";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { Query } from "react-native-appwrite";
import {
  ProgressOverviewCard, ManagerModeToggle, ManagerInfoBanner,
  GoalsTabBar, GoalsList, categoryForTab,
  type Goal, type KeyResult, type GoalTabId,
} from "@/components/screens/advanced/goals-okr";

export default function GoalsOKRScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, profile, isManager, isHR, isAdministrator, isOwner, enabledFeatures } = useSession();
  const [foreground, muted, surface, background] = useThemeColor(["foreground", "muted", "surface", "background"]);
  const companyId = profile?.company_id || "";
  const goalsEnabled = enabledFeatures.includes("goals_okr");
  const canManageTeam = isManager || isHR || isAdministrator || isOwner;
  const [activeTab, setActiveTab] = React.useState<GoalTabId>("personal");
  const [isManagerView, setIsManagerView] = React.useState(false);
  const [busyKrId, setBusyKrId] = React.useState<string | null>(null);

  const category = categoryForTab(activeTab);
  const queries = activeTab === "personal"
    ? [Query.equal("company_id", companyId), Query.equal("category", category), Query.equal("user_id", user?.$id || "_none"), Query.orderDesc("updated_at"), Query.limit(25)]
    : [Query.equal("company_id", companyId), Query.equal("category", category), Query.orderDesc("updated_at"), Query.limit(25)];
  const { data: goalsRaw, isLoading, hasMore, loadMore, refetch } = useCachedQuery("goals", queries, { ttlMs: 30_000, limit: 25 });
  const goals = (goalsRaw || []) as Goal[];

  const { data: krRaw } = useCachedQuery("key_results", [Query.equal("company_id", companyId), Query.orderAsc("sort_order"), Query.limit(25)], { ttlMs: 30_000, limit: 25 });
  const keyResults = (krRaw || []) as KeyResult[];
  const keyResultsByGoal = (goalId: string) => keyResults.filter((kr) => kr.goal_id === goalId);

  const avgProgress = goals.length > 0 ? Math.round(goals.reduce((s, g) => s + (g.progress || 0), 0) / goals.length) : 0;
  const onTrack = goals.filter((g) => g.status === "goals_set").length;

  const handleRateKr = async (krId: string, rating: number) => {
    setBusyKrId(krId);
    try {
      const kr = keyResults.find((k) => k.$id === krId);
      if (!kr || !kr.goal_id) return;
      await tablesDB.updateRow({ databaseId: DATABASE_ID, tableId: "key_results", rowId: krId, data: { rating, rated_at: new Date().toISOString(), rated_by: user?.$id || "" } });
      await invalidateCacheForTable("key_results");
      const goalKrs = keyResults.filter((k) => k.goal_id === kr.goal_id);
      if (goalKrs.length > 0 && goalKrs.every((k) => k.$id === krId ? true : k.rating != null)) {
        const weighted = goalKrs.reduce((s, k) => s + ((k.$id === krId ? rating : (k.rating || 0)) * k.weight), 0) / 100;
        await tablesDB.updateRow({ databaseId: DATABASE_ID, tableId: "goals", rowId: kr.goal_id, data: { final_rating: Math.round(weighted * 10) / 10, status: "rated" } });
        await invalidateCacheForTable("goals");
      }
    } catch (err: any) { Alert.alert("Error", err.message); }
    setBusyKrId(null);
  };

  if (!goalsEnabled) { return (<View className="flex-1 bg-background"><StatusBar /><View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom, alignItems: "center", justifyContent: "center", paddingHorizontal: 32 }}><Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 20, color: foreground, marginBottom: 8 }}>Goals & OKR is disabled</Text><Text style={{ fontFamily: "Inter-Regular", fontSize: 14, color: muted, textAlign: "center" }}>Enable from Company Settings.</Text></View></View>); }

  const Header = (
    <View>
      <AdvancedHeader title="Goals & OKR" subtitle="Track objectives" onBack={() => router.back()} />
      <View style={{ marginTop: 8 }}>
        <ProgressOverviewCard progress={avgProgress} onTrackCount={`${onTrack} of ${goals.length}`} onTrackLabel="goals on track" quarterLabel={`Q${Math.floor(new Date().getMonth() / 3) + 1} ${new Date().getFullYear()}`} />
        {/* Partial-data disclaimer: avgProgress + onTrack count reflect
            the first 25 goals (the loaded page). For users/teams with
            more, tap Load More to bring in the rest. */}
        {hasMore && goals.length > 0 && (
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted, textAlign: "center", marginTop: 6 }}>
            Showing first {goals.length} goals — tap Load More for the rest.
          </Text>
        )}
      </View>
      <View style={{ marginTop: 16 }}><GoalsTabBar value={activeTab} onChange={setActiveTab} /></View>
      {canManageTeam && activeTab !== "personal" && (<View><ManagerModeToggle enabled={isManagerView} onToggle={() => setIsManagerView((v) => !v)} /><ManagerInfoBanner visible={isManagerView} /></View>)}
      {isLoading && goals.length === 0 ? <View style={{ paddingVertical: 40, alignItems: "center" }}><ActivityIndicator color="#FF5A1F" size="large" /></View> : null}
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList data={[1]} keyExtractor={() => "body"} renderItem={() => <GoalsList goals={goals} keyResultsByGoal={keyResultsByGoal} activeTab={activeTab} isManagerView={isManagerView && canManageTeam} onRateKr={handleRateKr} />} ListHeaderComponent={Header} ListFooterComponent={hasMore ? <Pressable onPress={loadMore} style={{ alignItems: "center", paddingVertical: 16 }}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FF5A1F" }}>Load More</Text></Pressable> : null} onRefresh={refetch} refreshing={isLoading} contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false} />
      </View>
    </View>
  );
}
