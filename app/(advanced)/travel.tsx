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
  const { user, profile, isHR, isAdministrator, isOwner, isManager, enabledFeatures } = useSession();
  const [foreground, muted, surface, background] = useThemeColor(["foreground", "muted", "surface", "background"]);
  const companyId = profile?.company_id || "";
  const userId = user?.$id || "";
  const travelEnabled = enabledFeatures.includes("travel");
  const canApprove = isHR || isAdministrator || isOwner || isManager;
  const [activeTab, setActiveTab] = React.useState<TravelTabId>("my-trips");
  const [showNew, setShowNew] = React.useState(false);

  const queries = activeTab === "my-trips"
    ? [Query.equal("company_id", companyId), Query.equal("user_id", userId), Query.orderDesc("created_at"), Query.limit(100)]
    : activeTab === "pending"
    ? [Query.equal("company_id", companyId), Query.equal("status", "pending"), Query.orderDesc("created_at"), Query.limit(100)]
    : [Query.equal("company_id", companyId), Query.orderDesc("created_at"), Query.limit(200)];
  const { data: tripsRaw, isLoading } = useCachedQuery("travel_trips", queries, { ttlMs: 30_000, limit: activeTab === "all" ? 200 : 100 });
  const trips = (tripsRaw || []) as TravelTripRow[];

  const totalEst = trips.reduce((s, t) => s + (t.estimated_cost || 0), 0);
  const totalAct = trips.filter((t) => t.actual_cost).reduce((s, t) => s + (t.actual_cost || 0), 0);
  const curr = trips[0]?.currency || "USD";

  const handleApprove = async (trip: TravelTripRow) => {
    try { await tablesDB.updateRow({ databaseId: DATABASE_ID, tableId: "travel_trips", rowId: trip.$id, data: { status: "approved", approved_at: new Date().toISOString(), approved_by: userId } }); await invalidateCacheForTable("travel_trips"); } catch (err: any) { Alert.alert("Error", err.message); }
  };
  const handleReject = async (trip: TravelTripRow) => {
    try { await tablesDB.updateRow({ databaseId: DATABASE_ID, tableId: "travel_trips", rowId: trip.$id, data: { status: "rejected", approved_by: userId } }); await invalidateCacheForTable("travel_trips"); } catch (err: any) { Alert.alert("Error", err.message); }
  };

  if (!travelEnabled) {
    return (<View className="flex-1 bg-background"><StatusBar /><View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom, alignItems: "center", justifyContent: "center", paddingHorizontal: 32 }}><Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 20, color: foreground, marginBottom: 8 }}>Travel is disabled</Text><Text style={{ fontFamily: "Inter-Regular", fontSize: 14, color: muted, textAlign: "center" }}>An owner can enable Travel from Company Settings.</Text></View></View>);
  }

  const Header = (
    <View>
      <AdvancedHeader title="Travel" subtitle="Business trips" onBack={() => router.back()} />
      <View style={{ marginTop: 8 }}><BudgetOverviewCard budgetLabel="Travel Total" budgetAmount={formatAmount(totalEst, curr)} spentLabel={`Actual: ${formatAmount(totalAct, curr)}`} progressPercent={totalEst > 0 ? Math.round((totalAct / totalEst) * 100) : 0} remainingAmount={formatAmount(totalEst - totalAct, curr)} tripsThisQuarter={`${trips.length} trips`} /></View>
      <TravelTabs value={activeTab} onChange={setActiveTab} />
      {isLoading && trips.length === 0 ? <View style={{ paddingVertical: 40, alignItems: "center" }}><ActivityIndicator color="#FF5A1F" size="large" /></View> : null}
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList data={[1]} keyExtractor={() => "body"} renderItem={() => (<View><TripsList trips={trips} />{canApprove && activeTab === "pending" && trips.length > 0 && (<View style={{ paddingHorizontal: 24, gap: 10, paddingBottom: 20 }}>{trips.map((t) => (<View key={t.$id} style={{ flexDirection: "row", gap: 8 }}><Pressable onPress={() => handleApprove(t)} style={({ pressed }) => ({ flex: 1, paddingVertical: 10, borderRadius: 12, backgroundColor: "#22C55E", alignItems: "center", opacity: pressed ? 0.9 : 1 })}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: "#FFFFFF" }}>Approve</Text></Pressable><Pressable onPress={() => handleReject(t)} style={({ pressed }) => ({ flex: 1, paddingVertical: 10, borderRadius: 12, backgroundColor: "rgba(239,68,68,0.1)", borderWidth: 1, borderColor: "rgba(239,68,68,0.3)", alignItems: "center", opacity: pressed ? 0.9 : 1 })}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: "#DC2626" }}>Reject</Text></Pressable></View>))}</View>)}<QuickActions onNewRequest={() => setShowNew(true)} /></View>)} ListHeaderComponent={Header} contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false} />
      </View>
      <NewTripSheet isOpen={showNew} onOpenChange={setShowNew} />
    </View>
  );
}
