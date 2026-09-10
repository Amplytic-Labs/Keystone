import React, { useState } from "react";
import { View, Text, Pressable, FlatList, TextInput, ActivityIndicator, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { BackButton } from "@/components/common/BackButton";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { LoadMoreFooter } from "@/components/common/LoadMoreFooter";
import { Query, ID, Permission, Role } from "react-native-appwrite";
import { teamAllRoles, teamAdminRoles, teamOwnerOnly, teamPermission } from "@/lib/appwrite-helpers";

const StyledFeather = withUniwind(Feather);

type Tab = "general" | "departments" | "locations" | "policies" | "features" | "approval";

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "general", label: "General", icon: "settings" },
  { id: "departments", label: "Departments", icon: "grid" },
  { id: "locations", label: "Locations", icon: "map-pin" },
  { id: "policies", label: "Policies", icon: "calendar" },
  { id: "features", label: "Features", icon: "toggle-right" },
  { id: "approval", label: "Approval Policy", icon: "check-square" },
];

function safeJsonParse(str: string, fallback: any) {
  try { return JSON.parse(str); } catch { return fallback; }
}

export default function CompanySettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, profile, isOwner } = useSession();
  const [foreground, muted, surface, border, accent, background] = useThemeColor(["foreground", "muted", "surface", "border", "accent", "background"]);
  const [activeTab, setActiveTab] = useState<Tab>("general");
  const [saving, setSaving] = useState(false);
  const [newDeptName, setNewDeptName] = useState("");
  const [newLocName, setNewLocName] = useState("");
  const [newLocAddress, setNewLocAddress] = useState("");

  const companyId = profile?.company_id || "";

  // ─── Queries ───────────────────────────────────────────────
  const { data: companyData } = useCachedQuery("companies", [Query.equal("$id", companyId), Query.limit(1)], { limit: 1 });
  const { data: departments, hasMore: deptsHasMore, loadMore: deptsLoadMore } = useCachedQuery("departments", [Query.equal("company_id", companyId), Query.orderAsc("name"), Query.limit(50)], { limit: 50 });
  const { data: locations, hasMore: locsHasMore, loadMore: locsLoadMore } = useCachedQuery("locations", [Query.equal("company_id", companyId), Query.orderAsc("name"), Query.limit(50)], { limit: 50 });
  const { data: holidays } = useCachedQuery("holidays", [Query.equal("company_id", companyId), Query.orderAsc("date"), Query.greaterThanEqual("date", new Date().toISOString()), Query.limit(50)], { ttlMs: 24 * 60 * 60_000, limit: 50 });
  const { data: leaveTypes } = useCachedQuery("leave_types", [Query.equal("company_id", companyId), Query.limit(50)], { ttlMs: 24 * 60 * 60_000, limit: 50 });
  const { data: companyPrefs } = useCachedQuery("company_preferences", [Query.equal("company_id", companyId), Query.limit(1)], { ttlMs: 24 * 60 * 60_000, limit: 1 });
  const { data: approvalPolicy } = useCachedQuery("company_approval_policies", [Query.equal("company_id", companyId), Query.limit(1)], { ttlMs: 24 * 60 * 60_000, limit: 1 });

  const company = companyData?.[0] as any;
  const prefs = companyPrefs?.[0] as any;
  const policy = approvalPolicy?.[0] as any;

  const enabledFeatures = prefs ? (typeof prefs.enabled_features === "string" ? safeJsonParse(prefs.enabled_features, []) : prefs.enabled_features || []) : [];
  const enabledLevels = prefs ? (typeof prefs.enabled_levels === "string" ? safeJsonParse(prefs.enabled_levels, [0, 3, 5, 11]) : prefs.enabled_levels || [0, 3, 5, 11]) : [];

  // ─── Save handlers ────────────────────────────────────────
  const saveCompany = async (data: any) => {
    setSaving(true);
    try { await tablesDB.updateRow({ databaseId: DATABASE_ID, tableId: "companies", rowId: companyId, data }); await invalidateCacheForTable("companies"); } catch (err: any) { Alert.alert("Error", err.message || "Failed to save."); } finally { setSaving(false); }
  };

  const addDepartment = async () => {
    if (!newDeptName.trim()) return;
    try {
      await tablesDB.createRow({
        databaseId: DATABASE_ID, tableId: "departments", rowId: ID.unique(),
        data: { company_id: companyId, name: newDeptName.trim(), color: "#FF5A1F", created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
        permissions: [Permission.read(Role.team(companyId)), ...teamPermission("update", companyId, teamAdminRoles()), ...teamPermission("delete", companyId, teamOwnerOnly())],
      });
      await invalidateCacheForTable("departments");
      setNewDeptName("");
    } catch (err: any) { Alert.alert("Error", err?.message || "Operation failed."); }
  };

  const deleteDepartment = async (id: string) => {
    try { await tablesDB.deleteRow({ databaseId: DATABASE_ID, tableId: "departments", rowId: id }); await invalidateCacheForTable("departments"); } catch (err: any) { Alert.alert("Error", err?.message || "Operation failed."); }
  };

  const addLocation = async () => {
    if (!newLocName.trim()) return;
    try {
      await tablesDB.createRow({
        databaseId: DATABASE_ID, tableId: "locations", rowId: ID.unique(),
        data: { company_id: companyId, name: newLocName.trim(), address: newLocAddress, is_primary: false, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
        permissions: [Permission.read(Role.team(companyId)), ...teamPermission("update", companyId, teamAdminRoles()), ...teamPermission("delete", companyId, teamOwnerOnly())],
      });
      await invalidateCacheForTable("locations");
      setNewLocName(""); setNewLocAddress("");
    } catch (err: any) { Alert.alert("Error", err?.message || "Operation failed."); }
  };

  const toggleFeature = async (featureId: string) => {
    if (!isOwner) return;
    const newFeatures = enabledFeatures.includes(featureId) ? enabledFeatures.filter((f: string) => f !== featureId) : [...enabledFeatures, featureId];
    try {
      if (prefs) {
        await tablesDB.updateRow({ databaseId: DATABASE_ID, tableId: "company_preferences", rowId: prefs.$id, data: { enabled_features: JSON.stringify(newFeatures) } });
      } else {
        await tablesDB.createRow({
          databaseId: DATABASE_ID, tableId: "company_preferences", rowId: ID.unique(),
          data: {
            company_id: companyId, enabled_features: JSON.stringify(newFeatures), enabled_levels: JSON.stringify(enabledLevels),
            auto_approve_expense_threshold: 0, late_grace_period_minutes: 10,
            level_labels: JSON.stringify(["Intern", "Junior", "Mid", "Senior", "Lead", "Manager", "Sr Manager", "Director", "Sr Director", "VP", "C-Level", "CEO"]),
            created_at: new Date().toISOString(),
          },
          permissions: [Permission.read(Role.team(companyId)), ...teamPermission("update", companyId, teamOwnerOnly()), ...teamPermission("delete", companyId, teamOwnerOnly())],
        });
      }
      await invalidateCacheForTable("company_preferences");
    } catch (err: any) { Alert.alert("Error", err?.message || "Operation failed."); }
  };

  const saveApprovalPolicy = async (field: string, value: string) => {
    try {
      if (policy) {
        await tablesDB.updateRow({ databaseId: DATABASE_ID, tableId: "company_approval_policies", rowId: policy.$id, data: { [field]: value } });
      } else {
        await tablesDB.createRow({
          databaseId: DATABASE_ID, tableId: "company_approval_policies", rowId: ID.unique(),
          data: { company_id: companyId, [field]: value, created_at: new Date().toISOString() },
          permissions: [Permission.read(Role.team(companyId)), ...teamPermission("update", companyId, teamOwnerOnly()), ...teamPermission("delete", companyId, teamOwnerOnly())],
        });
      }
      await invalidateCacheForTable("company_approval_policies");
    } catch (err: any) { Alert.alert("Error", err?.message || "Operation failed."); }
  };

  const renderDepartment = ({ item }: { item: any }) => (
    <View style={{ backgroundColor: surface, borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: "row", alignItems: "center", gap: 10 }}>
      <View style={{ width: 20, height: 20, borderRadius: 6, backgroundColor: item.color || "#FF5A1F" }} />
      <Text className="flex-1 text-[14px] text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>{item.name}</Text>
      {isOwner && (
        <Pressable onPress={() => deleteDepartment(item.$id)} hitSlop={8}>
          <StyledFeather name="trash-2" size={16} color="#EF4444" />
        </Pressable>
      )}
    </View>
  );

  const renderLocation = ({ item }: { item: any }) => (
    <View style={{ backgroundColor: surface, borderRadius: 12, padding: 14, marginBottom: 8 }}>
      <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>{item.name}</Text>
      {item.address && <Text className="text-[12px] text-muted-foreground mt-1" style={{ fontFamily: "Inter-Regular" }}>{item.address}</Text>}
    </View>
  );

  const renderHoliday = ({ item }: { item: any }) => (
    <View style={{ backgroundColor: surface, borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: "row", alignItems: "center", gap: 12 }}>
      <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: "rgba(34, 197, 94, 0.1)", alignItems: "center", justifyContent: "center" }}>
        <StyledFeather name="gift" size={16} color="#22C55E" />
      </View>
      <View className="flex-1">
        <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>{item.name}</Text>
        <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>{new Date(item.date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</Text>
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        {/* Header */}
        <View className="px-6 pt-4 pb-2 flex-row items-center justify-between">
          <BackButton onPress={() => router.back()} />
          <Text className="text-[18px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold" }}>Company Settings</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Tab bar */}
        <FlatList
          horizontal
          data={TABS}
          keyExtractor={(item) => item.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 24, gap: 8, paddingVertical: 8 }}
          renderItem={({ item: tab }) => (
            <Pressable
              onPress={() => setActiveTab(tab.id)}
              style={{
                paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12,
                backgroundColor: activeTab === tab.id ? "#FF5A1F" : surface,
                borderWidth: 1.5, borderColor: activeTab === tab.id ? "#FF5A1F" : border,
                flexDirection: "row", alignItems: "center", gap: 6,
              }}
            >
              <StyledFeather name={tab.icon as any} size={14} color={activeTab === tab.id ? "#FFFFFF" : muted} />
              <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: activeTab === tab.id ? "#FFFFFF" : foreground }}>{tab.label}</Text>
            </Pressable>
          )}
        />

        {/* Content */}
        <View style={{ flex: 1, paddingHorizontal: 24 }}>
          {activeTab === "general" && (
            <FlatList
              data={["name", "industry", "country", "website_url", "email", "phone", "address", "timezone"]}
              keyExtractor={(item) => item}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 120 }}
              renderItem={({ item: field }) => (
                <View key={field} style={{ marginBottom: 12 }}>
                  <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-1.5" style={{ fontFamily: "Inter-SemiBold" }}>
                    {field.replace("_", " ").replace(/\b\w/g, c => c.toUpperCase())}
                  </Text>
                  <TextInput
                    defaultValue={company?.[field] || ""}
                    onBlur={(e: any) => saveCompany({ [field]: e.nativeEvent.text })}
                    style={{ backgroundColor: surface, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border }}
                    placeholderTextColor="#C4C4BE"
                  />
                </View>
              )}
            />
          )}

          {activeTab === "departments" && (
            <View className="flex-1">
              <FlatList data={departments || []} keyExtractor={(item: any) => item.$id} renderItem={renderDepartment} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }} ListFooterComponent={<LoadMoreFooter hasMore={deptsHasMore} onLoadMore={deptsLoadMore} label="Load More Departments" />} />
              <View style={{ flexDirection: "row", gap: 8, paddingBottom: 16 }}>
                <TextInput value={newDeptName} onChangeText={setNewDeptName} placeholder="New department name" style={{ flex: 1, backgroundColor: surface, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border }} placeholderTextColor="#C4C4BE" />
                <Pressable onPress={addDepartment} style={({ pressed }) => ({ backgroundColor: "#0E0F0C", borderRadius: 12, paddingHorizontal: 16, alignItems: "center", justifyContent: "center", opacity: pressed ? 0.92 : 1 })}>
                  <StyledFeather name="plus" size={20} color="#FFFFFF" />
                </Pressable>
              </View>
            </View>
          )}

          {activeTab === "locations" && (
            <View className="flex-1">
              <FlatList data={locations || []} keyExtractor={(item: any) => item.$id} renderItem={renderLocation} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }} ListFooterComponent={<LoadMoreFooter hasMore={locsHasMore} onLoadMore={locsLoadMore} label="Load More Locations" />} />
              <View style={{ gap: 8, paddingBottom: 16 }}>
                <TextInput value={newLocName} onChangeText={setNewLocName} placeholder="Location name" style={{ backgroundColor: surface, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border }} placeholderTextColor="#C4C4BE" />
                <TextInput value={newLocAddress} onChangeText={setNewLocAddress} placeholder="Address" style={{ backgroundColor: surface, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border }} placeholderTextColor="#C4C4BE" />
                <Pressable onPress={addLocation} style={({ pressed }) => ({ backgroundColor: "#0E0F0C", borderRadius: 12, paddingVertical: 12, alignItems: "center", opacity: pressed ? 0.92 : 1 })}>
                  <Text className="text-[14px] font-semibold text-white" style={{ fontFamily: "Inter-SemiBold" }}>Add Location</Text>
                </Pressable>
              </View>
            </View>
          )}

          {activeTab === "policies" && (
            <FlatList
              data={holidays || []}
              keyExtractor={(item: any) => item.$id}
              renderItem={renderHoliday}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 120 }}
              ListHeaderComponent={
                <View className="mb-3">
                  <Text className="text-[14px] font-semibold text-foreground mb-1" style={{ fontFamily: "Inter-SemiBold" }}>Upcoming Holidays</Text>
                  <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>Holidays are managed here. Leave types can be configured in Pay Scale settings.</Text>
                </View>
              }
              ListEmptyComponent={<Text className="text-[14px] text-muted-foreground text-center py-8" style={{ fontFamily: "Inter-Regular" }}>No upcoming holidays.</Text>}
            />
          )}

          {activeTab === "features" && (
            <FlatList
              data={["wellness", "recognition", "recruitment", "onboarding", "performance", "training", "assets", "reports", "expenses", "travel", "shifts", "surveys", "helpdesk", "goals_okr", "benefits", "org_chart", "offboarding", "advanced_analytics"]}
              keyExtractor={(item) => item}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 120 }}
              renderItem={({ item: featureId }) => {
                const isEnabled = enabledFeatures.includes(featureId);
                return (
                  <Pressable
                    onPress={() => toggleFeature(featureId)}
                    disabled={!isOwner}
                    style={({ pressed }) => ({
                      backgroundColor: surface, borderRadius: 12, padding: 14, marginBottom: 8,
                      flexDirection: "row", alignItems: "center", justifyContent: "space-between",
                      borderWidth: 1.5, borderColor: isEnabled ? "#FF5A1F" : border,
                      opacity: !isOwner ? 0.6 : pressed ? 0.92 : 1,
                    })}
                  >
                    <View>
                      <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>
                        {featureId.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}
                      </Text>
                      <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>
                        {isEnabled ? "Enabled" : "Disabled"}{!isOwner ? " · Owner only" : ""}
                      </Text>
                    </View>
                    <View style={{ width: 44, height: 24, borderRadius: 12, backgroundColor: isEnabled ? "#FF5A1F" : border, padding: 2, justifyContent: "center" }}>
                      <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: "#FFFFFF", alignSelf: isEnabled ? "flex-end" : "flex-start" }} />
                    </View>
                  </Pressable>
                );
              }}
            />
          )}

          {activeTab === "approval" && (
            <FlatList
              data={[
                { field: "leave_approvers", label: "Leave Approvers", value: policy?.leave_approvers || "direct_manager,owner" },
                { field: "expense_approvers", label: "Expense Approvers", value: policy?.expense_approvers || "owner" },
                { field: "document_verifiers", label: "Document Verifiers", value: policy?.document_verifiers || "owner" },
              ]}
              keyExtractor={(item) => item.field}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 120 }}
              renderItem={({ item }) => (
                <View style={{ marginBottom: 12 }}>
                  <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-1.5" style={{ fontFamily: "Inter-SemiBold" }}>{item.label}</Text>
                  <TextInput
                    defaultValue={item.value}
                    onBlur={(e: any) => saveApprovalPolicy(item.field, e.nativeEvent.text)}
                    style={{ backgroundColor: surface, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border }}
                    placeholderTextColor="#C4C4BE"
                  />
                </View>
              )}
              ListHeaderComponent={
                <View className="mb-3">
                  <Text className="text-[14px] text-muted-foreground" style={{ fontFamily: "Inter-Regular", lineHeight: 20 }}>
                    Configure who can approve leave, expenses, and documents. Enter comma-separated roles (e.g. direct_manager,hr,owner).
                  </Text>
                </View>
              }
            />
          )}
        </View>
      </View>
    </View>
  );
}
