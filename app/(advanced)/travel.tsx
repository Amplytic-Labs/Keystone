import React from "react";
import { View, Text, FlatList, ActivityIndicator, Pressable, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { AdvancedHeader } from "@/components/screens/advanced/_shared";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { Query } from "react-native-appwrite";
import {
  BudgetOverviewCard, TravelTabs, TripsList, NewTripSheet, QuickActions,
  formatAmount, type TravelTripRow, type TravelTabId,
} from "@/components/screens/advanced/travel";

export default function TravelManagementScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, profile, isHR, isAdministrator, isOwner, isManager, enabledFeatures, directReports } = useSession();
  const [foreground, muted, surface, background] = useThemeColor(["foreground", "muted", "surface", "background"]);
  const companyId = profile?.company_id || "";
  const userId = user?.$id || "";
  const travelEnabled = enabledFeatures.includes("travel");
  const canApprove = isHR || isAdministrator || isOwner || isManager;
  const [activeTab, setActiveTab] = React.useState<TravelTabId>("my-trips");
  const [showNew, setShowNew] = React.useState(false);

  // For the pending tab, managers should only see their direct reports'
  // trips. HR/admin/owner see all pending trips.
  const queries = activeTab === "my-trips"
    ? [Query.equal("company_id", companyId), Query.equal("user_id", userId), Query.orderDesc("created_at"), Query.limit(25)]
    : activeTab === "pending"
    ? (isManager && !isHR && !isAdministrator && !isOwner
      ? [Query.equal("company_id", companyId), Query.equal("status", "pending"), Query.orderDesc("created_at"), Query.limit(25)]
      : [Query.equal("company_id", companyId), Query.equal("status", "pending"), Query.orderDesc("created_at"), Query.limit(25)])
    : [Query.equal("company_id", companyId), Query.orderDesc("created_at"), Query.limit(25)];
  const { data: tripsRaw, isLoading, hasMore, loadMore, refetch } = useCachedQuery("travel_trips", queries, { ttlMs: 30_000, limit: 25 });
  const allTrips = (tripsRaw || []) as TravelTripRow[];
  // Client-side filter: for managers on pending tab, only show direct reports' trips
  const trips = (activeTab === "pending" && isManager && !isHR && !isAdministrator && !isOwner)
    ? allTrips.filter((t) => directReports.includes(t.user_id))
    : allTrips;

  const totalEst = trips.reduce((s, t) => s + (t.estimated_cost || 0), 0);
  const totalAct = trips.filter((t) => t.actual_cost).reduce((s, t) => s + (t.actual_cost || 0), 0);
  const curr = trips[0]?.currency || "USD";

  const handleApprove = async (trip: TravelTripRow) => {
    Alert.alert("Approve Trip", `Approve "${trip.title}"?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Approve", style: "default", onPress: async () => {
        try { await tablesDB.updateRow({ databaseId: DATABASE_ID, tableId: "travel_trips", rowId: trip.$id, data: { status: "approved", approved_at: new Date().toISOString(), approved_by: userId } }); await refetch(); } catch (err: any) { Alert.alert("Error", err.message); }
      }},
    ]);
  };
  const handleReject = async (trip: TravelTripRow) => {
    Alert.alert("Reject Trip", `Reject "${trip.title}"?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Reject", style: "destructive", onPress: async () => {
        try { await tablesDB.updateRow({ databaseId: DATABASE_ID, tableId: "travel_trips", rowId: trip.$id, data: { status: "rejected", approved_by: userId } }); await refetch(); } catch (err: any) { Alert.alert("Error", err.message); }
      }},
    ]);
  };

  if (!travelEnabled) {
    return (<View className="flex-1 bg-background"><StatusBar /><View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom, alignItems: "center", justifyContent: "center", paddingHorizontal: 32 }}><Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 20, color: foreground, marginBottom: 8 }}>Travel is disabled</Text><Text style={{ fontFamily: "Inter-Regular", fontSize: 14, color: muted, textAlign: "center" }}>An owner can enable Travel from Company Settings.</Text></View></View>);
  }

  const Header = (
    <View>
      <AdvancedHeader title="Travel" subtitle="Business trips" onBack={() => router.back()} />
      <View style={{ marginTop: 8 }}>
        <BudgetOverviewCard budgetLabel="Travel Total" budgetAmount={formatAmount(totalEst, curr)} spentLabel={`Actual: ${formatAmount(totalAct, curr)}`} progressPercent={totalEst > 0 ? Math.round((totalAct / totalEst) * 100) : 0} remainingAmount={formatAmount(totalEst - totalAct, curr)} tripsThisQuarter={`${trips.length} trips`} />
        {/* Partial-data disclaimer: budget totals + trips count reflect
            the first 25 trips (the loaded page). For users with more,
            tap Load More to bring in the rest. */}
        {hasMore && trips.length > 0 && (
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted, textAlign: "center", marginTop: 6 }}>
            Showing first {trips.length} trips — tap Load More for the rest.
          </Text>
        )}
      </View>
      <TravelTabs value={activeTab} onChange={setActiveTab} />
      {isLoading && trips.length === 0 ? <View style={{ paddingVertical: 40, alignItems: "center" }}><ActivityIndicator color="#FF5A1F" size="large" /></View> : null}
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList data={[1]} keyExtractor={() => "body"} renderItem={() => (<View><TripsList trips={trips} />{canApprove && activeTab === "pending" && trips.length > 0 && (<View style={{ paddingHorizontal: 24, gap: 10, paddingBottom: 20 }}>{trips.map((t) => (<View key={t.$id} style={{ flexDirection: "row", gap: 8 }}><Pressable onPress={() => handleApprove(t)} style={({ pressed }) => ({ flex: 1, paddingVertical: 10, borderRadius: 12, backgroundColor: "#22C55E", alignItems: "center", opacity: pressed ? 0.9 : 1 })}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: "#FFFFFF" }}>Approve</Text></Pressable><Pressable onPress={() => handleReject(t)} style={({ pressed }) => ({ flex: 1, paddingVertical: 10, borderRadius: 12, backgroundColor: "rgba(239,68,68,0.1)", borderWidth: 1, borderColor: "rgba(239,68,68,0.3)", alignItems: "center", opacity: pressed ? 0.9 : 1 })}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: "#DC2626" }}>Reject</Text></Pressable></View>))}</View>)}<QuickActions onNewRequest={() => setShowNew(true)} /></View>)} ListHeaderComponent={Header} ListFooterComponent={hasMore ? <Pressable onPress={loadMore} style={{ alignItems: "center", paddingVertical: 16 }}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FF5A1F" }}>Load More</Text></Pressable> : null} contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false} />
      </View>
      <NewTripSheet isOpen={showNew} onOpenChange={setShowNew} />
    </View>
  );
}
