import React, { useMemo, useState, useCallback } from "react";
import { View, Text, FlatList, ActivityIndicator, Alert, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { AdvancedHeader, AddFab } from "@/components/screens/advanced/_shared";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { Query, ID, Permission, Role } from "react-native-appwrite";
import { teamPermission, teamAllRoles, teamAdminRoles, selfPermission } from "@/lib/appwrite-helpers";

import {
  ExpenseSummary,
  ExpenseTabStrip,
  ExpenseList,
  ExpenseClaimCard,
  AddExpenseSheet,
  RejectSheet,
  computeSummary,
  formatAmount,
  formatDate,
  type ExpenseClaimRow,
  type OrgUserRow,
  type CompanyPreferencesRow,
  type ExpenseTabId,
} from "@/components/screens/advanced/expenses";

const FEATURE_KEY = "expenses";

const ExpenseManagementScreen = () => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, profile, isHR, isAdministrator, isOwner, isManager, enabledFeatures, directReports, membershipId } = useSession();
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");
  const surface = useThemeColor("surface");

  const companyId = profile?.company_id || "";
  const userId = user?.$id || "";
  const canManage = isHR || isAdministrator || isOwner;
  const canApprove = canManage || isManager;
  const featureEnabled = enabledFeatures.includes(FEATURE_KEY);

  const [activeTab, setActiveTab] = useState<ExpenseTabId>("my-claims");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [rejectClaim, setRejectClaim] = useState<ExpenseClaimRow | null>(null);

  const { data: allClaims, isLoading: claimsLoading, hasMore, loadMore, refetch } = useCachedQuery<ExpenseClaimRow>(
    "expense_claims",
    [Query.equal("company_id", companyId), Query.orderDesc("created_at"), Query.limit(25)],
    { ttlMs: 30_000, limit: 25 }
  );

  const { data: users } = useCachedQuery<OrgUserRow>(
    "users",
    [
      Query.equal("company_id", companyId),
      Query.equal("employment_status", "active"),
      Query.limit(25),
    ],
    { ttlMs: 24 * 60 * 60_000, limit: 25 }
  );

  const { data: prefs } = useCachedQuery<CompanyPreferencesRow>(
    "company_preferences",
    [Query.equal("company_id", companyId), Query.limit(1)],
    { ttlMs: 60 * 60_000, limit: 1 }
  );

  const userMap = useMemo(() => {
    const m: Record<string, OrgUserRow> = {};
    (users || []).forEach((u) => {
      m[u.$id] = u;
    });
    return m;
  }, [users]);

  const autoApproveThreshold = useMemo(() => {
    const p = prefs?.[0];
    return p?.auto_approve_expense_threshold || 0;
  }, [prefs]);

  const visibleClaims = useMemo(() => {
    const all = allClaims || [];
    if (activeTab === "my-claims") {
      return all.filter((c) => c.user_id === userId);
    }
    if (activeTab === "pending") {
      const pending = all.filter((c) => c.status?.toLowerCase() === "pending");
      if (canManage) return pending;
      if (isManager) {
        return pending.filter((c) => directReports.includes(c.user_id));
      }
      return pending.filter((c) => c.user_id === userId);
    }
    if (canManage) return all;
    if (isManager) {
      return all.filter((c) => c.user_id === userId || directReports.includes(c.user_id));
    }
    return all.filter((c) => c.user_id === userId);
  }, [allClaims, activeTab, userId, canManage, isManager, directReports]);

  const summaryClaims = useMemo(() => {
    return (allClaims || []).filter((c) => c.user_id === userId);
  }, [allClaims, userId]);

  // Currency: derive from the most common currency in the user's claims.
  // (Previously hardcoded "USD" — wrong for non-USD companies.)
  const summaryCurrency = useMemo(() => {
    if (!summaryClaims || summaryClaims.length === 0) return "USD";
    const counts: Record<string, number> = {};
    summaryClaims.forEach((c) => { if (c.currency) counts[c.currency] = (counts[c.currency] || 0) + 1; });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    return sorted[0]?.[0] || "USD";
  }, [summaryClaims]);

  const summary = useMemo(() => computeSummary(summaryClaims, summaryCurrency), [summaryClaims, summaryCurrency]);

  const canApproveClaim = useCallback(
    (claim: ExpenseClaimRow): boolean => {
      if (claim.user_id === userId) return false;
      if (canManage) return true;
      if (isManager && directReports.includes(claim.user_id)) return true;
      return false;
    },
    [userId, canManage, isManager, directReports]
  );

  const isAboveThreshold = useCallback(
    (claim: ExpenseClaimRow): boolean => {
      if (!autoApproveThreshold) return false;
      return Number(claim.amount || 0) > autoApproveThreshold;
    },
    [autoApproveThreshold]
  );

  const handleAddExpense = async (payload: {
    amount: number;
    currency: string;
    category: string;
    merchant: string;
    date: string;
    description: string;
  }) => {
    if (!userId) {
      Alert.alert("Error", "You must be signed in to submit a claim.");
      return;
    }
    try {
      await tablesDB.createRow({
        databaseId: DATABASE_ID,
        tableId: "expense_claims",
        rowId: ID.unique(),
        data: {
          company_id: companyId,
          user_id: userId,
          amount: payload.amount,
          currency: payload.currency,
          category: payload.category,
          merchant: payload.merchant,
          date: payload.date,
          description: payload.description || null,
          receipt_file_id: null,
          status: "pending",
          approved_at: null,
          approved_by: null,
          rejection_reason: null,
          created_at: new Date().toISOString(),
        },
        permissions: [
          ...selfPermission("read", membershipId, userId),
          ...selfPermission("update", membershipId, userId),
          ...selfPermission("delete", membershipId, userId),
          // All company members can read expense claims — managers need
          // to see their direct reports' claims for approval. Previously
          // only granted read to hr/admin/owner, blocking managers.
          Permission.read(Role.team(companyId)),
          ...teamPermission("update", companyId, teamAllRoles()),
          ...teamPermission("delete", companyId, teamAdminRoles()),
        ],
      });
      await refetch();
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to submit claim.");
      throw err;
    }
  };

  const handleApprove = async (claim: ExpenseClaimRow) => {
    if (!canApproveClaim(claim)) {
      Alert.alert("Permission denied", "You can only approve claims from your direct reports (or all if HR+).");
      return;
    }
    if (isManager && !canManage && isAboveThreshold(claim)) {
      Alert.alert(
        "Escalate to HR",
        `This claim exceeds the auto-approval threshold of ${formatAmount(autoApproveThreshold, claim.currency)}. HR must approve it.`
      );
      return;
    }
    try {
      await tablesDB.updateRow({
        databaseId: DATABASE_ID,
        tableId: "expense_claims",
        rowId: claim.$id,
        data: {
          status: "approved",
          approved_at: new Date().toISOString(),
          approved_by: userId,
        },
      });
      await refetch();
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to approve claim.");
    }
  };

  const handleRejectSubmit = async (reason: string) => {
    if (!rejectClaim) return;
    try {
      await tablesDB.updateRow({
        databaseId: DATABASE_ID,
        tableId: "expense_claims",
        rowId: rejectClaim.$id,
        data: {
          status: "rejected",
          rejection_reason: reason,
          approved_by: userId,
          approved_at: new Date().toISOString(),
        },
      });
      await refetch();
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to reject claim.");
      throw err;
    }
  };

  const handlePressClaim = (claim: ExpenseClaimRow) => {
    const claimant = userMap[claim.user_id];
    const approver = claim.approved_by ? userMap[claim.approved_by] : null;
    Alert.alert(
      "Claim Details",
      `Merchant: ${claim.merchant}\nAmount: ${formatAmount(claim.amount, claim.currency)}\nCategory: ${claim.category}\nDate: ${formatDate(claim.date)}\nStatus: ${claim.status}\nClaimant: ${claimant?.full_name || "Unknown"}${approver ? `\nApprover: ${approver.full_name}` : ""}${claim.description ? `\n\nDescription: ${claim.description}` : ""}${claim.rejection_reason ? `\n\nRejection reason: ${claim.rejection_reason}` : ""}`,
      [
        { text: "OK" },
        claim.user_id === userId
          ? {
              text: "Delete",
              style: "destructive",
              onPress: async () => {
                try {
                  await tablesDB.deleteRow({
                    databaseId: DATABASE_ID,
                    tableId: "expense_claims",
                    rowId: claim.$id,
                  });
                  await refetch();
                } catch (err: any) {
                  Alert.alert("Error", err.message || "Failed to delete claim.");
                }
              },
            }
          : null,
      ].filter(Boolean) as any[]
    );
  };

  const sections = useMemo(() => {
    return [
      { id: "summary", node: (
        <View key="summary-block">
          <ExpenseSummary summary={summary} />
          {/* Partial-data disclaimer: summary totals reflect the first 25
              claims (the loaded page). For users with more, tap Load More
              to bring in the rest. */}
          {hasMore && (allClaims?.length || 0) > 0 && (
            <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted, textAlign: "center", marginTop: 6, paddingHorizontal: 20 }}>
              Showing first {allClaims?.length || 0} claims — tap Load More for the rest.
            </Text>
          )}
        </View>
      ) },
      { id: "tabs", node: (
        <View key="tabs" style={{ paddingHorizontal: 20, paddingBottom: 16 }}>
          <ExpenseTabStrip value={activeTab} onChange={setActiveTab} />
        </View>
      ) },
      { id: "header", node: <ExpenseList key="header" count={visibleClaims.length} title={activeTab === "my-claims" ? "My claims" : activeTab === "pending" ? "Pending approvals" : "All claims"} /> },
    ];
  }, [summary, activeTab, visibleClaims.length]);

  if (!featureEnabled) {
    return (
      <View className="flex-1 bg-background">
        <StatusBar />
        <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
          <AdvancedHeader title="Expenses" subtitle="Claims & reimbursements" onBack={() => router.back()} />
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 24 }}>
            <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 20, color: foreground, textAlign: "center" }}>
              Expenses is disabled
            </Text>
            <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, textAlign: "center", marginTop: 8, lineHeight: 18 }}>
              Contact your company owner to enable the expenses feature.
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList
          data={visibleClaims}
          keyExtractor={(item) => item.$id}
          renderItem={({ item }) => (
            <View style={{ paddingHorizontal: 20 }}>
              <ExpenseClaimCard
                claim={item}
                claimant={userMap[item.user_id]}
                approver={item.approved_by ? userMap[item.approved_by] : null}
                showClaimant={activeTab !== "my-claims"}
                canApprove={canApproveClaim(item)}
                onPress={handlePressClaim}
                onApprove={handleApprove}
                onReject={(claim) => setRejectClaim(claim)}
              />
            </View>
          )}
          ListHeaderComponent={
            <View>
              <AdvancedHeader title="Expenses" subtitle="Claims & reimbursements" onBack={() => router.back()} />
              {sections.map((s) => s.node)}
              {claimsLoading ? (
                <View style={{ alignItems: "center", paddingVertical: 20 }}>
                  <ActivityIndicator color="#FF5A1F" size="small" />
                </View>
              ) : null}
            </View>
          }
          ListEmptyComponent={
            !claimsLoading ? (
              <View
                style={{
                  alignItems: "center",
                  justifyContent: "center",
                  paddingVertical: 40,
                  marginHorizontal: 20,
                  backgroundColor: surface,
                  borderRadius: 20,
                }}
              >
                <Text style={{ fontFamily: "Inter-Regular", fontSize: 14, color: muted, textAlign: "center" }}>
                  {activeTab === "my-claims"
                    ? "No expense claims submitted yet. Tap + to create one."
                    : activeTab === "pending"
                    ? "No claims pending your approval."
                    : "No expense claims found."}
                </Text>
              </View>
            ) : null
          }
          contentContainerStyle={{ paddingBottom: 96 }}
          showsVerticalScrollIndicator={false}
          onRefresh={refetch}
          refreshing={claimsLoading}
          ListFooterComponent={
            hasMore ? (
              <Pressable onPress={loadMore} style={{ alignItems: "center", paddingVertical: 16 }}>
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FF5A1F" }}>Load More</Text>
              </Pressable>
            ) : null
          }
        />

        <AddFab onPress={() => setIsAddOpen(true)} color="#0E0F0C" iconColor="#FFFFFF" />
      </View>

      <AddExpenseSheet isOpen={isAddOpen} onOpenChange={setIsAddOpen} onSubmit={handleAddExpense} />

      <RejectSheet
        isOpen={!!rejectClaim}
        onOpenChange={(open) => {
          if (!open) setRejectClaim(null);
        }}
        claim={rejectClaim}
        onSubmit={handleRejectSubmit}
      />
    </View>
  );
};

export default ExpenseManagementScreen;
