import React, { useState, useCallback } from "react";
import { View, Text, Pressable, FlatList, ActivityIndicator, ListRenderItem } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { Query, ID, Permission, Role } from "react-native-appwrite";
import { teamAllRoles, teamAdminRoles, teamPermission, selfPermission } from "@/lib/appwrite-helpers";

const StyledFeather = withUniwind(Feather);

interface DashboardItem {
  type: "header" | "onboarding" | "checkin" | "quickactions" | "pending" | "balances" | "activity" | "shortcuts";
  [key: string]: any;
}

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, profile, company, isOwner, isAdministrator, isHR, isManager, isEmployee, planTier, enabledFeatures, directReports, membershipId } = useSession();
  const [accent, background, foreground, muted, surface, border] = useThemeColor(["accent", "background", "foreground", "muted", "surface", "border"]);

  // Use LOCAL date (not UTC) for today — avoids off-by-1 in timezones behind UTC
  const _now = new Date();
  const today = `${_now.getFullYear()}-${String(_now.getMonth() + 1).padStart(2, "0")}-${String(_now.getDate()).padStart(2, "0")}`;
  const companyId = profile?.company_id || "";

  // ─── Today's attendance ────────────────────────────────────
  const { data: todayAttendance } = useCachedQuery(
    "attendance_records",
    [Query.equal("user_id", user?.$id || ""), Query.equal("company_id", companyId), Query.equal("date", today), Query.limit(1)],
    { ttlMs: 30_000, limit: 1 }
  );

  // ─── Leave balances ─────────────────────────────────────────
  const { data: leaveBalances } = useCachedQuery(
    "leave_balances",
    [Query.equal("user_id", user?.$id || ""), Query.equal("company_id", companyId), Query.equal("year", new Date().getFullYear()), Query.limit(10)],
    { ttlMs: 30_000, limit: 10 }
  );

  // ─── Pending items ──────────────────────────────────────────
  // NOTE: limit raised from 25 to 100 because this drives the dashboard
  // "Pending Approvals" count card — with limit 25, a manager with >25
  // pending approvals would see "25" as the count, which is misleading.
  // For managers/HR/admins, this is a stat-aggregation query, not a list.
  const pendingQueries = isManager && !isHR && !isAdministrator && !isOwner
    ? [Query.equal("approver_user_id", user?.$id || ""), Query.equal("company_id", companyId), Query.equal("status", "pending"), Query.limit(100)]
    : (isHR || isAdministrator || isOwner)
    ? [Query.equal("company_id", companyId), Query.equal("status", "pending"), Query.limit(100)]
    : [Query.equal("user_id", user?.$id || ""), Query.equal("company_id", companyId), Query.limit(100)];
  const { data: pendingLeaves } = useCachedQuery("leave_requests", pendingQueries, { ttlMs: 30_000, limit: 100 });

  // ─── Recent activity ────────────────────────────────────────
  const { data: recentActivity } = useCachedQuery(
    "notifications",
    [Query.equal("target_user_id", user?.$id || ""), Query.equal("company_id", companyId), Query.orderDesc("created_at"), Query.limit(5)],
    { ttlMs: 30_000, limit: 5 }
  );

  // ─── Onboarding ─────────────────────────────────────────────
  const { data: onboardingCases } = useCachedQuery(
    "onboarding_cases",
    [Query.equal("user_id", user?.$id || ""), Query.equal("company_id", companyId), Query.equal("status", "in_progress"), Query.limit(1)],
    { ttlMs: 30_000, limit: 1, enabled: !!user }
  );

  // ─── Quick actions (role-adaptive) ──────────────────────────
  const getQuickActions = () => {
    if (isOwner) return [
      { id: 1, label: "Billing", icon: "credit-card", route: "/(settings)/billing" },
      { id: 2, label: "Settings", icon: "settings", route: "/(admin)/company-settings" },
      { id: 3, label: "Add Employee", icon: "user-plus", route: "/(admin-tabs)/employees?action=invite" },
      { id: 4, label: "Payroll", icon: "dollar-sign", route: "/(helper)/payroll?action=run" },
    ];
    if (isAdministrator) return [
      { id: 1, label: "Add Employee", icon: "user-plus", route: "/(admin-tabs)/employees?action=invite" },
      { id: 2, label: "Approvals", icon: "check-circle", route: "/(tabs)/calendar?tab=pending" },
      { id: 3, label: "Settings", icon: "settings", route: "/(admin)/company-settings" },
      { id: 4, label: "Payroll", icon: "dollar-sign", route: "/(helper)/payroll?action=run" },
    ];
    if (isHR) return [
      { id: 1, label: "Add Employee", icon: "user-plus", route: "/(admin-tabs)/employees?action=invite" },
      { id: 2, label: "Approvals", icon: "check-circle", route: "/(tabs)/calendar?tab=pending" },
      { id: 3, label: "Payroll", icon: "dollar-sign", route: "/(helper)/payroll?action=run" },
      { id: 4, label: "Recruit", icon: "briefcase", route: "/(hr)/recruitment" },
    ];
    if (isManager) return [
      { id: 1, label: "Approve Leave", icon: "check-circle", route: "/(tabs)/calendar?tab=pending" },
      { id: 2, label: "Apply Leave", icon: "calendar", route: "/(tabs)/calendar?tab=myleave" },
      { id: 3, label: "Payslip", icon: "credit-card", route: "/(helper)/payroll" },
      { id: 4, label: "My Team", icon: "users", route: "/(tabs)/employees?filter=reports" },
    ];
    return [
      { id: 1, label: "Apply Leave", icon: "calendar", route: "/(tabs)/calendar?tab=myleave" },
      { id: 2, label: "Payslip", icon: "credit-card", route: "/(helper)/payroll" },
      { id: 3, label: "Request Asset", icon: "package", route: "/(hr)/assets" },
      { id: 4, label: "Training", icon: "book-open", route: "/(hr)/training" },
    ];
  };

  const quickActions = getQuickActions();

  // ─── Check-in / Check-out ───────────────────────────────────
  const handleCheckIn = async () => {
    if (!user || !profile) return;
    try {
      await tablesDB.createRow({
        databaseId: DATABASE_ID, tableId: "attendance_records", rowId: ID.unique(),
        data: {
          company_id: profile.company_id, user_id: user.$id, date: today,
          check_in_time: new Date().toISOString(), status: "present",
          is_late: false, late_minutes: 0, created_at: new Date().toISOString(),
        },
        permissions: [
          ...selfPermission("read", membershipId, user.$id),
          Permission.read(Role.team(profile.company_id, "manager")),
          ...teamPermission("read", profile.company_id, teamAllRoles()),
          ...selfPermission("update", membershipId, user.$id),
          ...teamPermission("update", profile.company_id, teamAllRoles()),
        ],
      });
      await invalidateCacheForTable("attendance_records");
    } catch (err: any) { console.warn("Operation failed:", err?.message); }
  };

  const handleCheckOut = async () => {
    if (!todayAttendance || todayAttendance.length === 0) return;
    const record = todayAttendance[0] as any;
    const checkIn = new Date(record.check_in_time);
    const workHours = (Date.now() - checkIn.getTime()) / 3600000;
    try {
      await tablesDB.updateRow({
        databaseId: DATABASE_ID, tableId: "attendance_records", rowId: record.$id,
        data: { check_out_time: new Date().toISOString(), work_hours: workHours },
      });
      await invalidateCacheForTable("attendance_records");
    } catch (err: any) { console.warn("Operation failed:", err?.message); }
  };

  const hasCheckedIn = todayAttendance && todayAttendance.length > 0 && (todayAttendance[0] as any)?.check_in_time;
  const hasCheckedOut = todayAttendance && todayAttendance.length > 0 && (todayAttendance[0] as any)?.check_out_time;
  const pendingCount = pendingLeaves?.length || 0;

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Good Morning";
    if (h < 18) return "Good Afternoon";
    return "Good Evening";
  })();

  // ─── Build sections for FlatList ────────────────────────────
  const sections: DashboardItem[] = [];

  sections.push({ type: "header" });

  if (onboardingCases && onboardingCases.length > 0) {
    sections.push({ type: "onboarding", data: onboardingCases[0] });
  }

  sections.push({ type: "checkin" });

  if (pendingCount > 0) {
    sections.push({ type: "pending", count: pendingCount });
  }

  sections.push({ type: "quickactions" });

  if (leaveBalances && leaveBalances.length > 0) {
    sections.push({ type: "balances", data: leaveBalances });
  }

  if (recentActivity && recentActivity.length > 0) {
    sections.push({ type: "activity", data: recentActivity });
  }

  sections.push({ type: "shortcuts" });

  // ─── Render item ─────────────────────────────────────────────
  const renderItem: ListRenderItem<DashboardItem> = ({ item }) => {
    switch (item.type) {
      case "header":
        return (
          <View className="px-6 pt-4 pb-2">
            <Text className="text-[13px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>{greeting},</Text>
            <Text className="text-[24px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold", letterSpacing: -0.5 }}>
              {profile?.full_name?.split(" ")[0] || user?.name?.split(" ")[0] || "there"} 👋
            </Text>
            <Text className="text-[13px] text-muted-foreground mt-0.5" style={{ fontFamily: "Inter-Regular" }}>
              {profile?.job_title || "Employee"} · {company?.name || "Keystone"}
            </Text>
          </View>
        );

      case "onboarding":
        const oc = item.data;
        return (
          <View className="px-6 mt-3">
            <Pressable onPress={() => router.push("/(hr)/onboarding")} style={({ pressed }) => ({ backgroundColor: surface, borderRadius: 16, padding: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between", opacity: pressed ? 0.92 : 1 })}>
              <View className="flex-1">
                <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>Onboarding Progress</Text>
                <Text className="text-[12px] text-muted-foreground mt-1">{oc?.progress_percent || 0}% complete · {oc?.completed_tasks_count || 0}/{oc?.total_tasks_count || 0} tasks done</Text>
              </View>
              <StyledFeather name="chevron-right" size={20} className="text-muted-foreground" />
            </Pressable>
          </View>
        );

      case "checkin":
        return (
          <View className="px-6 mt-4">
            <View style={{ backgroundColor: surface, borderRadius: 20, padding: 20 }}>
              {!hasCheckedIn ? (
                <>
                  <Text className="text-[16px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>Check In</Text>
                  <Text className="text-[13px] text-muted-foreground mt-1" style={{ fontFamily: "Inter-Regular" }}>Tap to start your work day</Text>
                  <Pressable onPress={handleCheckIn} style={({ pressed }) => ({ marginTop: 16, backgroundColor: "#FF5A1F", borderRadius: 14, paddingVertical: 12, alignItems: "center", opacity: pressed ? 0.92 : 1 })}>
                    <Text className="text-[15px] font-semibold text-white" style={{ fontFamily: "Inter-SemiBold" }}>Check In Now</Text>
                  </Pressable>
                </>
              ) : !hasCheckedOut ? (
                <View className="flex-row items-center justify-between">
                  <View>
                    <Text className="text-[14px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>Checked in at</Text>
                    <Text className="text-[18px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold" }}>
                      {new Date((todayAttendance[0] as any).check_in_time).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                    </Text>
                  </View>
                  <Pressable onPress={handleCheckOut} style={({ pressed }) => ({ backgroundColor: "#0E0F0C", borderRadius: 14, paddingHorizontal: 20, paddingVertical: 12, opacity: pressed ? 0.92 : 1 })}>
                    <Text className="text-[14px] font-semibold text-white" style={{ fontFamily: "Inter-SemiBold" }}>Check Out</Text>
                  </Pressable>
                </View>
              ) : (
                <>
                  <Text className="text-[14px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>Worked today</Text>
                  <Text className="text-[20px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold" }}>
                    {((todayAttendance[0] as any)?.work_hours || 0).toFixed(1)}h
                  </Text>
                </>
              )}
            </View>
          </View>
        );

      case "pending":
        return (
          <View className="px-6 mt-5">
            <Pressable onPress={() => router.push("/(tabs)/calendar?tab=pending")} style={({ pressed }) => ({ backgroundColor: surface, borderRadius: 16, padding: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between", opacity: pressed ? 0.92 : 1 })}>
              <View className="flex-row items-center gap-3">
                <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: "rgba(255, 90, 31, 0.1)", alignItems: "center", justifyContent: "center" }}>
                  <StyledFeather name="clock" size={18} className="text-accent" />
                </View>
                <View>
                  <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>{pendingCount} Pending</Text>
                  <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>
                    {isManager ? "Approvals waiting" : isHR || isAdministrator || isOwner ? "Company-wide" : "Your requests"}
                  </Text>
                </View>
              </View>
              <StyledFeather name="chevron-right" size={20} className="text-muted-foreground" />
            </Pressable>
          </View>
        );

      case "quickactions":
        return (
          <View className="px-6 mt-5">
            <Text className="text-[13px] font-semibold text-muted-foreground uppercase tracking-[0.6px] mb-3" style={{ fontFamily: "Inter-SemiBold" }}>Quick Actions</Text>
            <View className="flex-row flex-wrap gap-3">
              {quickActions.map((action) => (
                <Pressable key={action.id} onPress={() => router.push(action.route as any)} style={({ pressed }) => ({ width: "48%", backgroundColor: surface, borderRadius: 16, padding: 16, opacity: pressed ? 0.92 : 1 })}>
                  <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: "rgba(255, 90, 31, 0.1)", alignItems: "center", justifyContent: "center", marginBottom: 8 }}>
                    <StyledFeather name={action.icon as any} size={18} className="text-accent" />
                  </View>
                  <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>{action.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        );

      case "balances":
        return (
          <View className="px-6 mt-5">
            <Text className="text-[13px] font-semibold text-muted-foreground uppercase tracking-[0.6px] mb-3" style={{ fontFamily: "Inter-SemiBold" }}>Leave Balances</Text>
            <FlatList
              horizontal
              data={item.data.slice(0, 5)}
              keyExtractor={(bal: any) => bal.$id}
              showsHorizontalScrollIndicator={false}
              renderItem={({ item: bal }) => {
                const total = bal.allocated_days || 0;
                const used = bal.used_days || 0;
                const remaining = total - used;
                return (
                  <View style={{ backgroundColor: surface, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, marginRight: 8, minWidth: 80 }}>
                    <Text className="text-[18px] font-bold" style={{ fontFamily: "SpaceGrotesk-Bold", color: remaining > 0 ? "#22C55E" : "#EF4444" }}>{remaining}</Text>
                    <Text className="text-[11px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>days left</Text>
                  </View>
                );
              }}
            />
          </View>
        );

      case "activity":
        return (
          <View className="px-6 mt-5">
            <Text className="text-[13px] font-semibold text-muted-foreground uppercase tracking-[0.6px] mb-3" style={{ fontFamily: "Inter-SemiBold" }}>Recent Activity</Text>
            <FlatList
              data={item.data}
              keyExtractor={(notif: any) => notif.$id}
              scrollEnabled={false}
              renderItem={({ item: notif }) => (
                <View style={{ backgroundColor: surface, borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: "row", alignItems: "center", gap: 12 }}>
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

      case "shortcuts":
        const shortcuts = [
          { icon: "file-text", label: "Documents", route: "/(employee)/documents" },
          { icon: "users", label: "Directory", route: "/(tabs)/employees" },
          { icon: "clock", label: "Attendance", route: "/(helper)/attendance" },
          { icon: "credit-card", label: "Payslips", route: "/(helper)/payroll" },
          ...(enabledFeatures.includes("expenses") ? [{ icon: "dollar-sign", label: "Expenses", route: "/(advanced)/expenses" }] : []),
          ...(enabledFeatures.includes("goals_okr") ? [{ icon: "target", label: "Goals", route: "/(advanced)/goals-okr" }] : []),
          ...(enabledFeatures.includes("helpdesk") ? [{ icon: "message-circle", label: "Helpdesk", route: "/(advanced)/helpdesk" }] : []),
          ...(enabledFeatures.includes("org_chart") ? [{ icon: "git-branch", label: "Org Chart", route: "/(advanced)/org-chart" }] : []),
        ];
        return (
          <View className="px-6 mt-5">
            <Text className="text-[13px] font-semibold text-muted-foreground uppercase tracking-[0.6px] mb-3" style={{ fontFamily: "Inter-SemiBold" }}>Shortcuts</Text>
            <FlatList
              data={shortcuts}
              keyExtractor={(s, i) => i.toString()}
              numColumns={4}
              scrollEnabled={false}
              columnWrapperStyle={{ gap: 8, marginBottom: 8 }}
              renderItem={({ item: s }) => (
                <Pressable onPress={() => router.push(s.route as any)} style={({ pressed }) => ({ flex: 1, backgroundColor: surface, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 10, flexDirection: "row", alignItems: "center", gap: 4, justifyContent: "center", opacity: pressed ? 0.92 : 1 })}>
                  <StyledFeather name={s.icon as any} size={12} className="text-muted-foreground" />
                  <Text className="text-[10px] text-foreground" style={{ fontFamily: "Inter-Regular" }}>{s.label}</Text>
                </Pressable>
              )}
            />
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
