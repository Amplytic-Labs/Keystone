import React from "react";
import { View, Text, FlatList, ActivityIndicator, Pressable, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useSession, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { Query, ID, Permission, Role } from "react-native-appwrite";
import { teamPermission, teamAllRoles, teamAdminRoles } from "@/lib/appwrite-helpers";
import {
  AssetHeader,
  AssetStats,
  CategoryFilter,
  AssetCard,
  AssetDetailSheet,
  AddAssetSheet,
  AssignAssetSheet,
  type AssetRow,
  type UserProfileRow,
} from "@/components/screens/hr/assets";

const StyledFeather = withUniwind(Feather);

export default function AssetsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, profile, isHR, isAdministrator, isOwner, enabledFeatures } = useSession();
  const [foreground, muted, surface, background] = useThemeColor(["foreground", "muted", "surface", "background"]);

  const companyId = profile?.company_id || "";
  const canManage = isHR || isAdministrator || isOwner;
  const canDelete = isAdministrator || isOwner;
  const assetsEnabled = enabledFeatures.includes("assets");

  const [activeCategory, setActiveCategory] = React.useState("all");
  const [selectedAsset, setSelectedAsset] = React.useState<AssetRow | null>(null);
  const [showAdd, setShowAdd] = React.useState(false);
  const [showAssign, setShowAssign] = React.useState(false);
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const { data: assetsRaw, isLoading, hasMore, loadMore, refetch } = useCachedQuery("assets", [Query.equal("company_id", companyId), Query.orderDesc("created_at"), Query.limit(25)], { ttlMs: 5 * 60_000, limit: 25 });
  const assets = ((assetsRaw || []) as AssetRow[]).filter((a) => activeCategory === "all" || a.category === activeCategory);

  // Picker list: active employees for AssignAssetSheet.
  // Raised from limit 25 -> 100 so HR can assign assets to employees
  // whose last name falls alphabetically beyond row 25. Matches the
  // pattern used in offboarding.tsx for InitiateOffboardingSheet.
  // (Since `users` is now in REFERENCE_TABLES, ttlMs defaults to 24h.)
  const { data: usersRaw } = useCachedQuery("users", [Query.equal("company_id", companyId), Query.equal("employment_status", "active"), Query.orderAsc("full_name"), Query.limit(100)], { limit: 100 });
  const users = (usersRaw || []) as UserProfileRow[];
  const userById = (id: string) => users.find((u) => u.$id === id) || null;

  const handleReturn = async (asset: AssetRow) => {
    setBusyId(asset.$id);
    try {
      await tablesDB.updateRow({ databaseId: DATABASE_ID, tableId: "assets", rowId: asset.$id, data: { status: "available", assignee_user_id: null, assigned_at: null } });
      await invalidateCacheForTable("assets");
      setSelectedAsset(null);
    } catch (err: any) { Alert.alert("Error", err.message); }
    setBusyId(null);
  };

  const handleAssign = async (userId: string) => {
    if (!selectedAsset) return;
    try {
      await tablesDB.updateRow({ databaseId: DATABASE_ID, tableId: "assets", rowId: selectedAsset.$id, data: { status: "assigned", assignee_user_id: userId, assigned_at: new Date().toISOString() } });
      await invalidateCacheForTable("assets");
      setShowAssign(false);
      setSelectedAsset(null);
    } catch (err: any) { Alert.alert("Error", err.message); }
  };

  const handleDelete = async (asset: AssetRow) => {
    Alert.alert("Delete Asset", `Permanently delete "${asset.name}"?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: async () => {
        try {
          await tablesDB.deleteRow({ databaseId: DATABASE_ID, tableId: "assets", rowId: asset.$id });
          await invalidateCacheForTable("assets");
          setSelectedAsset(null);
        } catch (err: any) { Alert.alert("Error", err.message); }
      } },
    ]);
  };

  if (!assetsEnabled) {
    return (
      <View className="flex-1 bg-background">
        <StatusBar />
        <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom, alignItems: "center", justifyContent: "center", paddingHorizontal: 32 }}>
          <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 20, color: foreground, marginBottom: 8 }}>Assets is disabled</Text>
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 14, color: muted, textAlign: "center" }}>An owner can enable Assets from Company Settings → Features.</Text>
        </View>
      </View>
    );
  }

  const stats = { total: (assetsRaw || []).length, assigned: (assetsRaw || []).filter((a: any) => a.status === "assigned").length, available: (assetsRaw || []).filter((a: any) => a.status === "available").length, damaged: (assetsRaw || []).filter((a: any) => a.status === "damaged").length };

  const Header = (
    <View>
      <AssetHeader onBack={() => router.back()} onAddAsset={() => setShowAdd(true)} showAddButton={canManage} />
      <View style={{ marginTop: 8, paddingBottom: 24 }}>
        <AssetStats {...stats} />
        {/* Partial-data disclaimer: asset stats (total/assigned/available/
            damaged) reflect the first 25 assets (the loaded page). For
            companies with more, tap Load More. */}
        {hasMore && (assets?.length || 0) > 0 && (
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted, textAlign: "center", marginTop: 6 }}>
            Showing first {assets?.length || 0} assets — tap Load More for the rest.
          </Text>
        )}
      </View>
      <CategoryFilter activeCategory={activeCategory} onChange={setActiveCategory} />
      {isLoading && assets.length === 0 ? <View style={{ paddingVertical: 40, alignItems: "center" }}><ActivityIndicator color="#FF5A1F" size="large" /></View> : null}
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList
          data={assets}
          keyExtractor={(item) => item.$id}
          renderItem={({ item }) => (
            <View style={{ paddingHorizontal: 20 }}>
              <AssetCard asset={item} assignee={item.assignee_user_id ? userById(item.assignee_user_id) : null} canManage={canManage} onPress={() => setSelectedAsset(item)} onReturn={() => handleReturn(item)} />
            </View>
          )}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          ListHeaderComponent={Header}
          ListEmptyComponent={isLoading ? null : <View style={{ paddingVertical: 40, paddingHorizontal: 32, alignItems: "center" }}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 15, color: foreground, marginBottom: 6 }}>No assets</Text><Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, textAlign: "center" }}>{canManage ? "Tap Add to register your first asset." : "Ask HR to register assets."}</Text></View>}
          ListFooterComponent={hasMore ? <Pressable onPress={loadMore} style={{ alignItems: "center", paddingVertical: 16 }}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FF5A1F" }}>Load More</Text></Pressable> : null}
          onRefresh={refetch}
          refreshing={isLoading}
          contentContainerStyle={{ paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
        />
      </View>
      <AssetDetailSheet asset={selectedAsset} assignee={selectedAsset?.assignee_user_id ? userById(selectedAsset.assignee_user_id) : null} isOpen={!!selectedAsset} onOpenChange={(o) => { if (!o) setSelectedAsset(null); }} canManage={canManage} canDelete={canDelete} onAssign={() => setShowAssign(true)} onReturn={() => selectedAsset && handleReturn(selectedAsset)} />
      <AddAssetSheet isOpen={showAdd} onOpenChange={setShowAdd} onSubmit={async (payload) => {
        try {
          await tablesDB.createRow({
            databaseId: DATABASE_ID,
            tableId: "assets",
            rowId: ID.unique(),
            data: {
              company_id: companyId,
              name: payload.name,
              category: payload.category,
              serial_number: payload.serialNumber || null,
              purchase_date: payload.purchaseDate ? new Date(payload.purchaseDate).toISOString() : null,
              purchase_value: payload.purchaseValue || null,
              status: "available",
              assignee_user_id: null,
              assigned_at: null,
              notes: payload.notes || null,
              created_at: new Date().toISOString(),
            },
            permissions: [
              Permission.read(Role.team(companyId)),
              ...teamPermission("update", companyId, teamAllRoles()),
              ...teamPermission("delete", companyId, teamAdminRoles()),
            ],
          });
          await invalidateCacheForTable("assets");
          setShowAdd(false);
        } catch (err: any) { Alert.alert("Error", err.message); }
      }} />
      <AssignAssetSheet isOpen={showAssign} onOpenChange={setShowAssign} users={users} onSubmit={handleAssign} />
    </View>
  );
}
