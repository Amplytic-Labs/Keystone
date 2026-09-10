import React, { useState } from "react";
import { apiUrl } from "@/lib/api-url";
import { formatCurrency } from "@/lib/currency";
import { View, Text, Pressable, FlatList, TextInput, ActivityIndicator, Alert, Modal } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { BackButton } from "@/components/common/BackButton";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID, account } from "@/components/common/SessionProvider";
import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { Query } from "react-native-appwrite";

const StyledFeather = withUniwind(Feather);

const REASONS = [
  { id: "annual_review", label: "Annual Review" },
  { id: "promotion", label: "Promotion" },
  { id: "market_adjustment", label: "Market Adjustment" },
  { id: "correction", label: "Correction" },
  { id: "retention_bonus", label: "Retention Bonus" },
  { id: "performance_bonus", label: "Performance Bonus" },
  { id: "demotion", label: "Demotion" },
  { id: "other", label: "Other" },
];

const STATUS_COLORS: Record<string, string> = {
  pending: "#F59E0B",
  approved: "#22C55E",
  rejected: "#EF4444",
  applied: "#3B82F6",
};

export default function SalaryChangesScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, profile, isHR, isAdministrator, isOwner } = useSession();
  const [foreground, muted, surface, border, accent, background] = useThemeColor([
    "foreground", "muted", "surface", "border", "accent", "background",
  ]);
  const [activeFilter, setActiveFilter] = useState<"all" | "pending" | "approved" | "rejected" | "applied">("all");
  const [showCreate, setShowCreate] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Create form state
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [newSalaryDollars, setNewSalaryDollars] = useState("");
  const [effectiveDate, setEffectiveDate] = useState("");
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");

  const companyId = profile?.company_id || "";
  const canRequest = isHR || isAdministrator || isOwner;
  const canApprove = isOwner; // per docs — owner-only approval

  // Fetch salary_changes (all for the company — HR/admin/owner RLS)
  const salaryQueries: any[] = [Query.equal("company_id", companyId), Query.orderDesc("created_at"), Query.limit(25)];
  if (activeFilter !== "all") salaryQueries.push(Query.equal("status", activeFilter));
  const { data: salaryChangesRaw, isLoading, hasMore, loadMore, refetch } = useCachedQuery("salary_changes", salaryQueries, {
    ttlMs: 30_000,
    limit: 25,
  });
  const salaryChanges = (salaryChangesRaw || []) as any[];

  // Fetch employees for the picker. Raised from limit 25 -> 100 so HR
  // can request salary changes for employees beyond row 25 alphabetically.
  // (Since `users` is now in REFERENCE_TABLES, ttlMs defaults to 24h.)
  const { data: employeesRaw } = useCachedQuery("users", [
    Query.equal("company_id", companyId),
    Query.equal("employment_status", "active"),
    Query.orderAsc("full_name"),
    Query.limit(100),
  ], { limit: 100 });
  const employees = (employeesRaw || []) as any[];
  const employeeById = (id: string) => employees.find((e) => e.$id === id);

  // Currency: derive from the selected employee's pay_currency if available,
  // else fall back to USD. (Previously hardcoded "USD" — wrong for non-USD
  // companies.)
  const selectedEmployee = employeeById(selectedEmployeeId);
  const payCurrency = selectedEmployee?.pay_currency || "USD";
  const formatAmount = (cents: number) => formatCurrency(cents, payCurrency);
  const formatDate = (iso: string) => iso ? new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—";

  const handleSubmit = async () => {
    if (!selectedEmployeeId || !newSalaryDollars || !effectiveDate || !reason) {
      Alert.alert("Missing fields", "Please fill in all required fields.");
      return;
    }
    const newSalaryCents = Math.round(parseFloat(newSalaryDollars) * 100);
    if (Number.isNaN(newSalaryCents) || newSalaryCents <= 0) {
      Alert.alert("Invalid salary", "New salary must be a positive number.");
      return;
    }
    setSubmitting(true);
    try {
      const jwtRes = await account.createJWT();
      const response = await fetch(apiUrl("/api/salary-changes"), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${jwtRes.jwt}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: selectedEmployeeId,
          newSalary: newSalaryCents,
          effectiveDate: new Date(effectiveDate).toISOString(),
          reason,
          notes,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || data.error || `Failed (${response.status})`);
      }
      await invalidateCacheForTable("salary_changes");
      setShowCreate(false);
      setSelectedEmployeeId("");
      setNewSalaryDollars("");
      setEffectiveDate("");
      setReason("");
      setNotes("");
      Alert.alert("Created", "Salary change request created — pending owner approval.");
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to create salary change.");
    } finally {
      setSubmitting(false);
    }
  };

  const renderItem = ({ item }: { item: any }) => {
    const employee = employeeById(item.user_id);
    const raiseAmount = item.raise_amount || 0;
    const raisePercent = item.raise_percent || 0;
    const isRaise = raiseAmount > 0;
    const statusColor = STATUS_COLORS[item.status] || "#6B7280";
    const requestedBy = employeeById(item.requested_by);

    return (
      <View style={{ backgroundColor: surface, borderRadius: 14, padding: 14, marginBottom: 8 }}>
        <View className="flex-row items-center justify-between mb-2">
          <View className="flex-row items-center gap-2 flex-1">
            <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255, 90, 31, 0.1)", alignItems: "center", justifyContent: "center" }}>
              <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 13, color: "#FF5A1F" }}>
                {(employee?.full_name || "?").charAt(0).toUpperCase()}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }} numberOfLines={1}>
                {employee?.full_name || "Unknown"}
              </Text>
              <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>
                {employee?.job_title || "Employee"}
              </Text>
            </View>
          </View>
          <View style={{ backgroundColor: statusColor + "20", borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 }}>
            <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 10, color: statusColor, textTransform: "uppercase" }}>
              {item.status}
            </Text>
          </View>
        </View>

        <View className="flex-row justify-between items-center mb-2">
          <View>
            <Text className="text-[11px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>Current</Text>
            <Text className="text-[13px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>
              {formatAmount(item.current_salary)}
            </Text>
          </View>
          <StyledFeather name={isRaise ? "arrow-up-right" : raiseAmount < 0 ? "arrow-down-right" : "arrow-right"} size={16} color={isRaise ? "#22C55E" : raiseAmount < 0 ? "#EF4444" : "#8A8A82"} />
          <View>
            <Text className="text-[11px] text-muted-foreground text-right" style={{ fontFamily: "Inter-Regular" }}>New</Text>
            <Text className="text-[13px] font-semibold text-foreground text-right" style={{ fontFamily: "Inter-SemiBold" }}>
              {formatAmount(item.new_salary)}
            </Text>
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text className="text-[11px] text-muted-foreground text-right" style={{ fontFamily: "Inter-Regular" }}>Change</Text>
            <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: isRaise ? "#22C55E" : raiseAmount < 0 ? "#EF4444" : "#8A8A82", textAlign: "right" }}>
              {isRaise ? "+" : ""}{formatAmount(raiseAmount)} ({raisePercent.toFixed(1)}%)
            </Text>
          </View>
        </View>

        <View className="flex-row justify-between items-center">
          <View className="flex-row items-center gap-2">
            <View style={{ backgroundColor: "rgba(107, 114, 128, 0.1)", borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 }}>
              <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 10, color: muted, textTransform: "uppercase" }}>
                {REASONS.find((r) => r.id === item.reason)?.label || item.reason}
              </Text>
            </View>
            <Text className="text-[11px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>
              Eff. {formatDate(item.effective_date)}
            </Text>
          </View>
          <Text className="text-[11px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>
            by {requestedBy?.full_name || "—"}
          </Text>
        </View>

        {item.notes ? (
          <Text className="text-[12px] text-muted-foreground mt-2" style={{ fontFamily: "Inter-Regular" }}>
            "{item.notes}"
          </Text>
        ) : null}
      </View>
    );
  };

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        {/* Header */}
        <View className="px-6 pt-4 pb-2 flex-row items-center justify-between">
          <BackButton onPress={() => router.back()} />
          <Text className="text-[18px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold" }}>
            Salary Changes
          </Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Filter pills */}
        <View className="px-6 mb-3">
          <FlatList
            horizontal
            data={[
              { id: "all", label: "All" },
              { id: "pending", label: "Pending" },
              { id: "approved", label: "Approved" },
              { id: "rejected", label: "Rejected" },
              { id: "applied", label: "Applied" },
            ] as { id: typeof activeFilter; label: string }[]}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            renderItem={({ item: filter }) => (
              <Pressable
                key={filter.id}
                onPress={() => setActiveFilter(filter.id)}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                  borderRadius: 12,
                  backgroundColor: activeFilter === filter.id ? "#FF5A1F" : surface,
                  borderWidth: 1.5,
                  borderColor: activeFilter === filter.id ? "#FF5A1F" : border,
                  marginRight: 8,
                }}
              >
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: activeFilter === filter.id ? "#FFFFFF" : foreground }}>
                  {filter.label}
                </Text>
              </Pressable>
            )}
          />
        </View>

        {/* List */}
        <FlatList
          data={salaryChanges}
          keyExtractor={(item) => item.$id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
          onRefresh={refetch}
          refreshing={isLoading}
          ListFooterComponent={
            hasMore ? (
              <Pressable onPress={loadMore} style={{ alignItems: "center", paddingVertical: 16 }}>
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FF5A1F" }}>Load More</Text>
              </Pressable>
            ) : null
          }
          ListEmptyComponent={
            isLoading ? (
              <View className="items-center py-12">
                <ActivityIndicator color="#FF5A1F" size="large" />
              </View>
            ) : (
              <View className="items-center py-12 px-6">
                <StyledFeather name="trending-up" size={40} className="text-muted-foreground" />
                <Text className="text-[14px] text-muted-foreground mt-3 text-center" style={{ fontFamily: "Inter-Regular" }}>
                  No salary changes yet.{"\n"}Tap + to request one.
                </Text>
              </View>
            )
          }
        />

        {/* FAB */}
        {canRequest && (
          <Pressable
            onPress={() => setShowCreate(true)}
            style={({ pressed }) => ({
              position: "absolute",
              bottom: insets.bottom + 24,
              right: 24,
              width: 56,
              height: 56,
              borderRadius: 28,
              backgroundColor: "#FF5A1F",
              alignItems: "center",
              justifyContent: "center",
              opacity: pressed ? 0.92 : 1,
              shadowColor: "#FF5A1F",
              shadowOpacity: 0.3,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: 4 },
              elevation: 6,
            })}
          >
            <StyledFeather name="plus" size={24} color="#FFFFFF" />
          </Pressable>
        )}

        {/* Create modal */}
        <Modal visible={showCreate} animationType="slide" transparent={true} onRequestClose={() => setShowCreate(false)}>
          <View style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.4)" }}>
            <Pressable style={{ flex: 1 }} onPress={() => setShowCreate(false)} />
            <View style={{ backgroundColor: surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: insets.bottom + 20, maxHeight: "90%" }}>
              <View className="flex-row justify-between items-center mb-4">
                <Text className="text-[18px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold" }}>
                  Request Salary Change
                </Text>
                <Pressable onPress={() => setShowCreate(false)} hitSlop={8}>
                  <StyledFeather name="x" size={22} className="text-muted-foreground" />
                </Pressable>
              </View>

              <FlatList
                data={[1]}
                keyExtractor={() => "form"}
                renderItem={() => (
                  <View className="gap-3">
                    {/* Employee picker */}
                    <View>
                      <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-1.5" style={{ fontFamily: "Inter-SemiBold" }}>
                        Employee
                      </Text>
                      <View style={{ backgroundColor: background, borderRadius: 12, borderWidth: 1.5, borderColor: border, maxHeight: 200 }}>
                        <FlatList
                          data={employees}
                          keyExtractor={(item) => item.$id}
                          renderItem={({ item }) => (
                            <Pressable
                              onPress={() => setSelectedEmployeeId(item.$id)}
                              style={({ pressed }) => ({
                                padding: 12,
                                backgroundColor: selectedEmployeeId === item.$id ? "rgba(255, 90, 31, 0.08)" : "transparent",
                                opacity: pressed ? 0.7 : 1,
                              })}
                            >
                              <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: selectedEmployeeId === item.$id ? "#FF5A1F" : foreground }}>
                                {item.full_name}
                              </Text>
                              <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted }}>
                                {item.job_title || "Employee"} · {item.email}
                              </Text>
                            </Pressable>
                          )}
                        />
                      </View>
                    </View>

                    {/* New salary */}
                    <View>
                      <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-1.5" style={{ fontFamily: "Inter-SemiBold" }}>
                        New Annual Salary ({payCurrency}, whole dollars)
                      </Text>
                      <TextInput
                        value={newSalaryDollars}
                        onChangeText={setNewSalaryDollars}
                        placeholder="95000"
                        keyboardType="numeric"
                        style={{ backgroundColor: background, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border }}
                        placeholderTextColor="#C4C4BE"
                      />
                    </View>

                    {/* Effective date */}
                    <View>
                      <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-1.5" style={{ fontFamily: "Inter-SemiBold" }}>
                        Effective Date (YYYY-MM-DD)
                      </Text>
                      <TextInput
                        value={effectiveDate}
                        onChangeText={setEffectiveDate}
                        placeholder="2026-10-01"
                        style={{ backgroundColor: background, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border }}
                        placeholderTextColor="#C4C4BE"
                      />
                    </View>

                    {/* Reason */}
                    <View>
                      <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-1.5" style={{ fontFamily: "Inter-SemiBold" }}>
                        Reason
                      </Text>
                      <View className="flex-row flex-wrap gap-2">
                        {REASONS.map((r) => (
                          <Pressable
                            key={r.id}
                            onPress={() => setReason(r.id)}
                            style={{
                              paddingHorizontal: 12,
                              paddingVertical: 8,
                              borderRadius: 10,
                              backgroundColor: reason === r.id ? "#FF5A1F" : background,
                              borderWidth: 1.5,
                              borderColor: reason === r.id ? "#FF5A1F" : border,
                              marginRight: 6,
                              marginBottom: 6,
                            }}
                          >
                            <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: reason === r.id ? "#FFFFFF" : foreground }}>
                              {r.label}
                            </Text>
                          </Pressable>
                        ))}
                      </View>
                    </View>

                    {/* Notes */}
                    <View>
                      <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-1.5" style={{ fontFamily: "Inter-SemiBold" }}>
                        Notes (optional)
                      </Text>
                      <TextInput
                        value={notes}
                        onChangeText={setNotes}
                        placeholder="Justification for this change..."
                        multiline
                        style={{ backgroundColor: background, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border, minHeight: 60 }}
                        placeholderTextColor="#C4C4BE"
                      />
                    </View>
                  </View>
                )}
              />

              <Pressable
                onPress={handleSubmit}
                disabled={submitting}
                style={({ pressed }) => ({
                  backgroundColor: "#0E0F0C",
                  borderRadius: 14,
                  paddingVertical: 14,
                  alignItems: "center",
                  marginTop: 16,
                  opacity: pressed ? 0.92 : submitting ? 0.5 : 1,
                })}
              >
                {submitting ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text className="text-[15px] font-semibold text-white" style={{ fontFamily: "Inter-SemiBold" }}>
                    Submit Request
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </Modal>
      </View>
    </View>
  );
}
