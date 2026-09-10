import React, { useState } from "react";
import { View, Text, Pressable, FlatList, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { useCachedQuery } from "@/lib/local-cache/hooks";
import { Query } from "react-native-appwrite";

const StyledFeather = withUniwind(Feather);

interface DashboardSection {
  type: "header" | "setup_banner" | "pending_owner" | "kpi" | "pending_items" | "recent_activity" | "onboarding" | "upgrade" | "quick_actions";
  [key: string]: any;
}

export default function AdminDashboardScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, profile, company, isOwner, isAdministrator, isHR } = useSession();
  const [foreground, muted, surface, border, accent] = useThemeColor(["foreground", "muted", "surface", "border", "accent"]);

  const companyId = profile?.company_id || "";
  const today = new Date().toISOString().split("T")[0];

  // ─── Queries ───────────────────────────────────────────────
  // NOTE: these limits are intentionally raised (25 -> 100) because the
  // dashboard KPIs are stat-aggregation queries (counts of pending items,
  // headcount, etc.) — NOT list-paginated views. With limit 25, a company
  // with >25 of any item would show "25" as the count, which is misleading.
  // 100 covers most small/medium companies. For larger orgs, a server-side
  // aggregation endpoint would give exact totals.
  const { data: activeEmployees } = useCachedQuery("users", [Query.equal("company_id", companyId), Query.equal("employment_status", "active"), Query.limit(100)], { limit: 100 });
  const employeesById = new Map((activeEmployees || []).map((e: any) => [e.$id, e]));
  const { data: pendingLeaves } = useCachedQuery("leave_requests", [Query.equal("company_id", companyId), Query.equal("status", "pending"), Query.orderDesc("created_at"), Query.limit(100)], { ttlMs: 30_000, limit: 100 });
  const { data: pendingExpenses } = useCachedQuery("expense_claims", [Query.equal("company_id", companyId), Query.equal("status", "pending"), Query.limit(100)], { ttlMs: 30_000, limit: 100 });
  const { data: pendingDocs } = useCachedQuery("documents", [Query.equal("company_id", companyId), Query.equal("status", "pending_verification"), Query.limit(100)], { ttlMs: 30_000, limit: 100 });
  const { data: recentActivity } = useCachedQuery("notifications", [Query.equal("target_user_id", user?.$id || ""), Query.equal("company_id", companyId), Query.orderDesc("created_at"), Query.limit(5)], { ttlMs: 30_000, limit: 5 });
  const { data: onboardingCases } = useCachedQuery("onboarding_cases", [Query.equal("company_id", companyId), Query.equal("status", "in_progress"), Query.limit(50)], { ttlMs: 5 * 60_000, limit: 50 });

  // ─── Build sections ────────────────────────────────────────
  const sections: DashboardSection[] = [];

  sections.push({ type: "header" });

  // Setup checklist banner (if setup not complete or within 7 days)
  if (company?.setup_status === "pending" || (company?.setup_completed_at && new Date(company.setup_completed_at).getTime() > Date.now() - 7 * 86400000)) {
    sections.push({ type: "setup_banner" });
  }

  // Pending owner banner (for administrators)
  if (isAdministrator && company?.owner_pending_email) {
    sections.push({ type: "pending_owner", email: company.owner_pending_email });
  }

  // KPIs
  sections.push({ type: "kpi", employees: activeEmployees?.length || 0, pendingLeaves: pendingLeaves?.length || 0, pendingExpenses: pendingExpenses?.length || 0, pendingDocs: pendingDocs?.length || 0 });

  // Quick actions
  sections.push({ type: "quick_actions" });

  // Onboarding progress
  if (onboardingCases && onboardingCases.length > 0) {
    sections.push({ type: "onboarding", cases: onboardingCases });
  }

  // Recent activity
  if (recentActivity && recentActivity.length > 0) {
    sections.push({ type: "recent_activity", data: recentActivity });
  }

  // Upgrade CTA (if Free tier)
  if (company?.plan_tier === "free" && isOwner) {
    sections.push({ type: "upgrade" });
  }

  // ─── Quick actions ────────────────────────────────────────
  const quickActions = [
    { id: 1, label: "Add Employee", icon: "user-plus", route: "/(admin-tabs)/employees?action=invite" },
    { id: 2, label: "Approvals", icon: "check-circle", route: "/(tabs)/calendar?tab=pending" },
    { id: 3, label: "Company Settings", icon: "settings", route: "/(admin)/company-settings" },
    { id: 4, label: "Run Payroll", icon: "dollar-sign", route: "/(helper)/payroll?action=run" },
  ];

  // ─── Render ────────────────────────────────────────────────
  const renderItem = ({ item }: { item: DashboardSection }) => {
    switch (item.type) {
      case "header":
        return (
          <View className="px-6 pt-4 pb-2 flex-row items-center justify-between">
            <View>
              <Text className="text-[13px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>Admin Dashboard</Text>
              <Text className="text-[22px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold", letterSpacing: -0.5 }}>{company?.name || "Keystone"}</Text>
            </View>
            <Pressable onPress={() => router.replace("/(tabs)")} hitSlop={8}>
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: surface, alignItems: "center", justifyContent: "center" }}>
                <StyledFeather name="user" size={18} className="text-muted-foreground" />
              </View>
            </Pressable>
          </View>
        );

      case "setup_banner":
        return (
          <View className="px-6 mt-3">
            <View style={{ backgroundColor: "rgba(255, 90, 31, 0.1)", borderRadius: 16, padding: 16 }}>
              <View className="flex-row items-center gap-2 mb-1">
                <StyledFeather name="info" size={16} className="text-accent" />
                <Text className="text-[14px] font-semibold text-accent" style={{ fontFamily: "Inter-SemiBold" }}>
                  {company?.setup_status === "pending" ? "Complete company setup" : "Welcome to Keystone!"}
                </Text>
              </View>
              <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>
                {company?.setup_status === "pending" ? "Your company setup is incomplete. Finish setting up departments, pay scale, and more." : "Configure departments, pay scale, features, and approval policies from Company Settings."}
              </Text>
              {company?.setup_status === "pending" && (
                <Pressable onPress={() => router.push("/(admin)/company-setup")} style={({ pressed }) => ({ marginTop: 8, backgroundColor: "#FF5A1F", borderRadius: 10, paddingVertical: 8, paddingHorizontal: 16, alignSelf: "flex-start", opacity: pressed ? 0.92 : 1 })}>
                  <Text className="text-[13px] font-semibold text-white" style={{ fontFamily: "Inter-SemiBold" }}>Continue Setup</Text>
                </Pressable>
              )}
            </View>
          </View>
        );

      case "pending_owner":
        return (
          <View className="px-6 mt-3">
            <View style={{ backgroundColor: "rgba(245, 158, 11, 0.1)", borderRadius: 16, padding: 16 }}>
              <Text className="text-[14px] font-semibold" style={{ fontFamily: "Inter-SemiBold", color: "#F59E0B" }}>Owner invite pending</Text>
              <Text className="text-[12px] text-muted-foreground mt-1" style={{ fontFamily: "Inter-Regular" }}>
                Owner invite sent to {item.email}. They must accept to take ownership.
              </Text>
            </View>
          </View>
        );

      case "kpi":
        return (
          <View className="px-6 mt-4">
            <FlatList
              horizontal
              data={[
                { label: "Employees", value: item.employees, icon: "users", color: "#3B82F6" },
                { label: "Leave", value: item.pendingLeaves, icon: "calendar", color: "#F59E0B" },
                { label: "Expenses", value: item.pendingExpenses, icon: "dollar-sign", color: "#22C55E" },
                { label: "Docs", value: item.pendingDocs, icon: "file-text", color: "#8B5CF6" },
              ]}
              keyExtractor={(kpi) => kpi.label}
              showsHorizontalScrollIndicator={false}
              renderItem={({ item: kpi }) => (
                <Pressable
                  onPress={() => {
                    if (kpi.label === "Leave") router.push("/(tabs)/calendar?tab=pending");
                    else if (kpi.label === "Expenses") router.push("/(advanced)/expenses?tab=pending");
                    else if (kpi.label === "Employees") router.push("/(admin-tabs)/employees");
                  }}
                  style={({ pressed }) => ({ width: 140, backgroundColor: surface, borderRadius: 16, padding: 16, marginRight: 10, opacity: pressed ? 0.92 : 1 })}
                >
                  <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: kpi.color + "20", alignItems: "center", justifyContent: "center", marginBottom: 8 }}>
                    <StyledFeather name={kpi.icon as any} size={18} color={kpi.color} />
                  </View>
                  <Text className="text-[24px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold" }}>{kpi.value}</Text>
                  <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>{kpi.label}</Text>
                </Pressable>
              )}
            />
          </View>
        );

      case "quick_actions":
        return (
          <View className="px-6 mt-5">
            <Text className="text-[13px] font-semibold text-muted-foreground uppercase tracking-[0.6px] mb-3" style={{ fontFamily: "Inter-SemiBold" }}>Quick Actions</Text>
            <FlatList
              data={quickActions}
              keyExtractor={(a) => a.id.toString()}
              numColumns={2}
              scrollEnabled={false}
              columnWrapperStyle={{ gap: 10, marginBottom: 10 }}
              renderItem={({ item: action }) => (
                <Pressable key={action.id} onPress={() => router.push(action.route as any)} style={({ pressed }) => ({ flex: 1, backgroundColor: surface, borderRadius: 16, padding: 16, opacity: pressed ? 0.92 : 1 })}>
                  <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: "rgba(255, 90, 31, 0.1)", alignItems: "center", justifyContent: "center", marginBottom: 8 }}>
                    <StyledFeather name={action.icon as any} size={18} className="text-accent" />
                  </View>
                  <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>{action.label}</Text>
                </Pressable>
              )}
            />
          </View>
        );

      case "onboarding":
        return (
          <View className="px-6 mt-5">
            <Text className="text-[13px] font-semibold text-muted-foreground uppercase tracking-[0.6px] mb-3" style={{ fontFamily: "Inter-SemiBold" }}>Active Onboarding</Text>
            <FlatList
              data={item.cases}
              keyExtractor={(c: any) => c.$id}
              scrollEnabled={false}
              renderItem={({ item: oc }: { item: any }) => (
                <Pressable key={oc.$id} onPress={() => router.push("/(hr)/onboarding")} style={({ pressed }) => ({ backgroundColor: surface, borderRadius: 12, padding: 14, marginBottom: 8, opacity: pressed ? 0.92 : 1 })}>
                  <View className="flex-row items-center justify-between">
                    <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>{employeesById.get(oc.user_id)?.full_name || "New hire"}</Text>
                    <Text className="text-[14px] font-bold" style={{ fontFamily: "SpaceGrotesk-Bold", color: "#FF5A1F" }}>{oc.progress_percent || 0}%</Text>
                  </View>
                  <Text className="text-[12px] text-muted-foreground mt-1" style={{ fontFamily: "Inter-Regular" }}>{oc.completed_tasks_count || 0}/{oc.total_tasks_count || 0} tasks done</Text>
                </Pressable>
              )}
            />
          </View>
        );

      case "recent_activity":
        return (
          <View className="px-6 mt-5">
            <Text className="text-[13px] font-semibold text-muted-foreground uppercase tracking-[0.6px] mb-3" style={{ fontFamily: "Inter-SemiBold" }}>Recent Activity</Text>
            <FlatList
              data={item.data}
              keyExtractor={(n: any) => n.$id}
              scrollEnabled={false}
              renderItem={({ item: notif }: { item: any }) => (
                <View key={notif.$id} style={{ backgroundColor: surface, borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <View style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: "rgba(255, 90, 31, 0.1)", alignItems: "center", justifyContent: "center" }}>
                    <StyledFeather name="bell" size={14} className="text-accent" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-[13px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }} numberOfLines={1}>{notif.title}</Text>
                    <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }} numberOfLines={1}>{notif.body}</Text>
                  </View>
                </View>
              )}
            />
          </View>
        );

      case "upgrade":
        return (
          <View className="px-6 mt-5">
            <Pressable onPress={() => router.push("/(settings)/billing")} style={({ pressed }) => ({ backgroundColor: "rgba(139, 92, 246, 0.1)", borderRadius: 16, padding: 16, flexDirection: "row", alignItems: "center", gap: 12, opacity: pressed ? 0.92 : 1 })}>
              <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: "rgba(139, 92, 246, 0.2)", alignItems: "center", justifyContent: "center" }}>
                <StyledFeather name="trending-up" size={18} color="#8B5CF6" />
              </View>
              <View className="flex-1">
                <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>Upgrade to Pro</Text>
                <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>More employees, more storage, advanced features</Text>
              </View>
              <StyledFeather name="chevron-right" size={20} className="text-muted-foreground" />
            </Pressable>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top }}>
        <FlatList
          data={sections}
          keyExtractor={(item, index) => `${item.type}-${index}`}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={true}
          initialNumToRender={8}
          maxToRenderPerBatch={4}
          windowSize={5}
        />
      </View>
    </View>
  );
}
