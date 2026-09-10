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
import { formatCurrency } from "@/lib/currency";
import { Query, ID, Permission, Role } from "react-native-appwrite";
import { teamAllRoles, teamAdminRoles, teamOwnerOnly, teamPermission } from "@/lib/appwrite-helpers";

const StyledFeather = withUniwind(Feather);

type Tab = "grades" | "structures" | "deductions";

const CURRENCIES = ["USD", "EUR", "GBP", "BDT", "INR", "PKR", "AED", "SAR", "SGD", "MYR", "AUD", "CAD"];

export default function PayscaleConfigScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, profile, isAdministrator, isOwner } = useSession();
  const [foreground, muted, surface, border, accent, background] = useThemeColor(["foreground", "muted", "surface", "border", "accent", "background"]);
  const [activeTab, setActiveTab] = useState<Tab>("grades");
  const [selectedCurrency, setSelectedCurrency] = useState("all");
  const [showAddGrade, setShowAddGrade] = useState(false);
  const [saving, setSaving] = useState(false);

  // New grade form
  const [gradeName, setGradeName] = useState("");
  const [gradeCurrency, setGradeCurrency] = useState("USD");
  const [gradeMin, setGradeMin] = useState("");
  const [gradeMax, setGradeMax] = useState("");
  const [gradeRole, setGradeRole] = useState("");

  const companyId = profile?.company_id || "";

  const { data: payGrades, hasMore: gradesHasMore, loadMore: gradesLoadMore } = useCachedQuery("pay_grades", [Query.equal("company_id", companyId), Query.orderAsc("name"), Query.limit(50)], { limit: 50 });
  const { data: departments } = useCachedQuery("departments", [Query.equal("company_id", companyId), Query.orderAsc("name"), Query.limit(50)], { limit: 50 });
  // Filter to only show deduction-type components on the Deductions tab
  const { data: allComponents, hasMore: componentsHasMore, loadMore: componentsLoadMore } = useCachedQuery("pay_components", [Query.equal("company_id", companyId), Query.limit(50)], { limit: 50 });
  const deductions = (allComponents || []).filter((c: any) => c.type === "deduction");

  const filteredGrades = selectedCurrency === "all" ? payGrades : (payGrades || []).filter((g: any) => g.currency === selectedCurrency);
  const currencies = [...new Set((payGrades || []).map((g: any) => g.currency).filter(Boolean))];

  const handleAddGrade = async () => {
    if (!gradeName.trim() || !gradeMin || !gradeMax) return;
    // Validate that max > min
    const minVal = parseInt(gradeMin) * 100;
    const maxVal = parseInt(gradeMax) * 100;
    if (maxVal <= minVal) {
      Alert.alert("Invalid range", "Maximum salary must be greater than minimum salary.");
      return;
    }
    setSaving(true);
    try {
      const gradeCode = gradeName.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5) || "GRD";
      await tablesDB.createRow({
        databaseId: DATABASE_ID, tableId: "pay_grades", rowId: ID.unique(),
        data: {
          company_id: companyId,
          grade_code: gradeCode,
          name: gradeName.trim(),
          currency: gradeCurrency,
          min_salary: parseInt(gradeMin) * 100,
          max_salary: parseInt(gradeMax) * 100,
          role_name: gradeRole.trim() || null,
          sort_order: (payGrades?.length || 0) + 1,
          created_at: new Date().toISOString(),
        },
        permissions: [
          ...teamPermission("read", companyId, teamAllRoles()),
          ...teamPermission("update", companyId, teamAdminRoles()),
          ...teamPermission("delete", companyId, teamOwnerOnly()),
        ],
      });
      await invalidateCacheForTable("pay_grades");
      setShowAddGrade(false);
      setGradeName(""); setGradeMin(""); setGradeMax(""); setGradeRole("");
    } catch (err: any) { Alert.alert("Error", err.message || "Failed to save."); } finally { setSaving(false); }
  };

  const handleDeleteGrade = async (id: string) => {
    try { await tablesDB.deleteRow({ databaseId: DATABASE_ID, tableId: "pay_grades", rowId: id }); await invalidateCacheForTable("pay_grades"); } catch (err: any) { Alert.alert("Error", err.message || "Failed to delete grade."); }
  };

  const handleToggleDeduction = async (item: any) => {
    try {
      await tablesDB.updateRow({ databaseId: DATABASE_ID, tableId: "pay_components", rowId: item.$id, data: { is_active: !item.is_active } });
      await invalidateCacheForTable("pay_components");
    } catch (err: any) { Alert.alert("Error", err.message || "Failed to update deduction."); }
  };

  const renderGrade = ({ item }: { item: any }) => (
    <View style={{ backgroundColor: surface, borderRadius: 16, padding: 16, marginBottom: 10 }}>
      <View className="flex-row items-center justify-between mb-2">
        <View className="flex-row items-center gap-2">
          <Text className="text-[16px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold" }}>{item.name}</Text>
          <View style={{ backgroundColor: "rgba(255, 90, 31, 0.1)", borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 }}>
            <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 10, color: "#FF5A1F" }}>{item.currency || "USD"}</Text>
          </View>
        </View>
        {isOwner && (
          <Pressable onPress={() => handleDeleteGrade(item.$id)} hitSlop={8}>
            <StyledFeather name="trash-2" size={16} color="#EF4444" />
          </Pressable>
        )}
      </View>
      <View className="flex-row justify-between items-center">
        <View>
          <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>Min</Text>
          <Text className="text-[15px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>
            {formatCurrency(item.min_salary || 0, item.currency || "USD")}
          </Text>
        </View>
        <View style={{ flex: 1, height: 4, backgroundColor: border, borderRadius: 2, marginHorizontal: 12, position: "relative" }}>
          <View style={{ position: "absolute", left: 0, right: 0, top: -4, height: 12, alignItems: "center", justifyContent: "center" }}>
            <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: "#FF5A1F" }} />
          </View>
        </View>
        <View>
          <Text className="text-[12px] text-muted-foreground text-right" style={{ fontFamily: "Inter-Regular" }}>Max</Text>
          <Text className="text-[15px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>
            {formatCurrency(item.max_salary || 0, item.currency || "USD")}
          </Text>
        </View>
      </View>
      {item.role_name && <Text className="text-[12px] text-muted-foreground mt-2" style={{ fontFamily: "Inter-Regular" }}>Role: {item.role_name}</Text>}
    </View>
  );

  const renderDeduction = ({ item }: { item: any }) => (
    <Pressable onPress={() => (isAdministrator || isOwner) && handleToggleDeduction(item)} style={({ pressed }) => ({ backgroundColor: surface, borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: "row", alignItems: "center", justifyContent: "space-between", opacity: pressed ? 0.92 : 1 })}>
      <View>
        <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>{item.name}</Text>
        <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>{item.type} · {item.value ? `${item.value}${item.calculation_type === "percentage" ? "%" : ""}` : "—"}</Text>
      </View>
      <View style={{ width: 44, height: 24, borderRadius: 12, backgroundColor: item.is_active ? "#22C55E" : border, padding: 2, justifyContent: "center" }}>
        <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: "#FFFFFF", alignSelf: item.is_active ? "flex-end" : "flex-start" }} />
      </View>
    </Pressable>
  );

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        {/* Header */}
        <View className="px-6 pt-4 pb-2 flex-row items-center justify-between">
          <BackButton onPress={() => router.back()} />
          <Text className="text-[18px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold" }}>Pay Scale</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Tab bar */}
        <View className="px-6 mb-3">
          <View style={{ backgroundColor: surface, borderRadius: 12, padding: 4, flexDirection: "row" }}>
            {(["grades", "structures", "deductions"] as Tab[]).map(tab => (
              <Pressable key={tab} onPress={() => setActiveTab(tab)} style={{ flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: "center", backgroundColor: activeTab === tab ? "#FF5A1F" : "transparent" }}>
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: activeTab === tab ? "#FFFFFF" : muted, textTransform: "capitalize" }}>{tab}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Currency filter (grades tab only) */}
        {activeTab === "grades" && currencies.length > 0 && (
          <View className="px-6 mb-2">
            <FlatList
              horizontal
              data={[{ $id: "all", name: "All" }, ...currencies.map(c => ({ $id: c, name: c }))]}
              keyExtractor={(item: any) => item.$id}
              showsHorizontalScrollIndicator={false}
              renderItem={({ item: curr }: { item: any }) => (
                <Pressable
                  onPress={() => setSelectedCurrency(curr.$id)}
                  style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, backgroundColor: selectedCurrency === curr.$id ? "#FF5A1F" : surface, borderWidth: 1.5, borderColor: selectedCurrency === curr.$id ? "#FF5A1F" : border, marginRight: 8 }}
                >
                  <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 11, color: selectedCurrency === curr.$id ? "#FFFFFF" : foreground }}>{curr.name}</Text>
                </Pressable>
              )}
            />
          </View>
        )}

        {/* Content */}
        <View style={{ flex: 1, paddingHorizontal: 24 }}>
          {activeTab === "grades" && (
            <>
              <FlatList
                data={filteredGrades || []}
                keyExtractor={(item: any) => item.$id}
                renderItem={renderGrade}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 100 }}
                ListFooterComponent={<LoadMoreFooter hasMore={gradesHasMore} onLoadMore={gradesLoadMore} label="Load More Grades" />}
                ListEmptyComponent={
                  <View className="items-center py-12">
                    <StyledFeather name="dollar-sign" size={40} className="text-muted-foreground" />
                    <Text className="text-[14px] text-muted-foreground mt-3" style={{ fontFamily: "Inter-Regular" }}>No pay grades yet. Tap + to add one.</Text>
                  </View>
                }
              />
              {(isAdministrator || isOwner) && (
                <Pressable
                  onPress={() => setShowAddGrade(true)}
                  style={({ pressed }) => ({ position: "absolute", bottom: insets.bottom + 24, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: "#FF5A1F", alignItems: "center", justifyContent: "center", opacity: pressed ? 0.92 : 1, shadowColor: "#FF5A1F", shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 6 })}
                >
                  <StyledFeather name="plus" size={24} color="#FFFFFF" />
                </Pressable>
              )}
            </>
          )}

          {activeTab === "structures" && (
            <FlatList
              data={[]}
              keyExtractor={(_, i) => i.toString()}
              renderItem={() => null}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 100 }}
              ListEmptyComponent={
                <View className="items-center py-12">
                  <StyledFeather name="layers" size={40} className="text-muted-foreground" />
                  <Text className="text-[14px] text-muted-foreground mt-3 text-center" style={{ fontFamily: "Inter-Regular" }}>
                    Salary structures define earnings + deductions per pay grade.{"\n"}Configure pay grades first, then assign structures.
                  </Text>
                </View>
              }
            />
          )}

          {activeTab === "deductions" && (
            <FlatList
              data={deductions || []}
              keyExtractor={(item: any) => item.$id}
              renderItem={renderDeduction}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 100 }}
              ListFooterComponent={<LoadMoreFooter hasMore={componentsHasMore} onLoadMore={componentsLoadMore} label="Load More Deductions" />}
              ListEmptyComponent={
                <View className="items-center py-12">
                  <StyledFeather name="percent" size={40} className="text-muted-foreground" />
                  <Text className="text-[14px] text-muted-foreground mt-3" style={{ fontFamily: "Inter-Regular" }}>No deductions configured yet.</Text>
                </View>
              }
            />
          )}
        </View>

        {/* Add grade bottom sheet */}
        {showAddGrade && (
          <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: insets.bottom + 20, borderWidth: 1, borderColor: border }}>
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-[18px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold" }}>Add Pay Grade</Text>
              <Pressable onPress={() => setShowAddGrade(false)} hitSlop={8}><StyledFeather name="x" size={22} className="text-muted-foreground" /></Pressable>
            </View>
            <View className="gap-3">
              <View>
                <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-1.5" style={{ fontFamily: "Inter-SemiBold" }}>Grade Name</Text>
                <TextInput value={gradeName} onChangeText={setGradeName} placeholder="Senior Engineer" style={{ backgroundColor: background, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border }} placeholderTextColor="#C4C4BE" />
              </View>
              <View>
                <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-1.5" style={{ fontFamily: "Inter-SemiBold" }}>Currency</Text>
                <FlatList
                  horizontal
                  data={CURRENCIES}
                  keyExtractor={(item) => item}
                  showsHorizontalScrollIndicator={false}
                  renderItem={({ item }) => (
                    <Pressable key={item} onPress={() => setGradeCurrency(item)} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: gradeCurrency === item ? "#FF5A1F" : background, borderWidth: 1.5, borderColor: gradeCurrency === item ? "#FF5A1F" : border, marginRight: 8 }}>
                      <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: gradeCurrency === item ? "#FFFFFF" : foreground }}>{item}</Text>
                    </Pressable>
                  )}
                />
              </View>
              <View className="flex-row gap-3">
                <View className="flex-1">
                  <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-1.5" style={{ fontFamily: "Inter-SemiBold" }}>Min Salary (whole)</Text>
                  <TextInput value={gradeMin} onChangeText={setGradeMin} placeholder="80000" keyboardType="numeric" style={{ backgroundColor: background, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border }} placeholderTextColor="#C4C4BE" />
                </View>
                <View className="flex-1">
                  <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-1.5" style={{ fontFamily: "Inter-SemiBold" }}>Max Salary (whole)</Text>
                  <TextInput value={gradeMax} onChangeText={setGradeMax} placeholder="120000" keyboardType="numeric" style={{ backgroundColor: background, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border }} placeholderTextColor="#C4C4BE" />
                </View>
              </View>
              <View>
                <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-1.5" style={{ fontFamily: "Inter-SemiBold" }}>Role (optional)</Text>
                <TextInput value={gradeRole} onChangeText={setGradeRole} placeholder="Senior Engineer" style={{ backgroundColor: background, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border }} placeholderTextColor="#C4C4BE" />
              </View>
              <Pressable onPress={handleAddGrade} disabled={saving} style={({ pressed }) => ({ backgroundColor: "#0E0F0C", borderRadius: 14, paddingVertical: 14, alignItems: "center", opacity: pressed ? 0.92 : saving ? 0.5 : 1 })}>
                {saving ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Text className="text-[15px] font-semibold text-white" style={{ fontFamily: "Inter-SemiBold" }}>Add Grade</Text>}
              </Pressable>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}
