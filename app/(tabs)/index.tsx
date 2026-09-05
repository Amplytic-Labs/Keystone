import React, { useState } from "react";
import { View, Text, Pressable, ScrollView, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import { useSession, account, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { useCachedQuery } from "@/lib/local-cache/hooks";
import { Query, ID, Permission, Role } from "react-native-appwrite";

const StyledFeather = withUniwind(Feather);

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, profile, company, roles, isOwner, isAdministrator, isHR, isManager, isEmployee, planTier, enabledFeatures, directReports } = useSession();
  const [accent, background, foreground, muted, surface, border] = useThemeColor(["accent", "background", "foreground", "muted", "surface", "border"]);

  const today = new Date().toISOString().split("T")[0];
  const firstOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();

  // ─── Today's attendance record ──────────────────────────────
  const { data: todayAttendance, isLoading: attendanceLoading } = useCachedQuery(
    "attendance_records",
    [Query.equal("user_id", user?.$id || ""), Query.equal("date", today), Query.limit(1)],
    { ttlMs: 30_000, limit: 1 }
  );

  // ─── Leave balances (own) ───────────────────────────────────
  const { data: leaveBalances } = useCachedQuery(
    "leave_balances",
    [Query.equal("user_id", user?.$id || ""), Query.equal("year", new Date().getFullYear()), Query.limit(10)],
    { ttlMs: 30_000, limit: 10 }
  );

  // ─── Pending items (role-adaptive) ──────────────────────────
  const pendingQueries = isManager
    ? [Query.equal("approver_user_id", user?.$id || ""), Query.equal("status", "pending"), Query.limit(50)]
    : (isHR || isAdministrator || isOwner)
    ? [Query.equal("company_id", user ? (profile?.company_id || "") : ""), Query.equal("status", "pending"), Query.limit(50)]
    : [Query.equal("user_id", user?.$id || ""), Query.equal("status", "pending"), Query.limit(50)];

  const { data: pendingLeaves } = useCachedQuery("leave_requests", pendingQueries, { ttlMs: 30_000, limit: 50 });

  // ─── Recent activity (notifications) ───────────────────────
  const { data: recentActivity } = useCachedQuery(
    "notifications",
    [Query.equal("target_user_id", user?.$id || ""), Query.orderDesc("created_at"), Query.limit(5)],
    { ttlMs: 30_000, limit: 5 }
  );

  // ─── Onboarding progress (if user has onboarding case) ─────
  const { data: onboardingCases } = useCachedQuery(
    "onboarding_cases",
    [Query.equal("user_id", user?.$id || ""), Query.equal("status", "in_progress"), Query.limit(1)],
    { ttlMs: 30_000, limit: 1, enabled: !!user }
  );

  // ─── Quick actions (adapted by role per Q12.4 matrix) ─────
  const getQuickActions = () => {
    if (isOwner) {
      return [
        { id: 1, label: "Plan & Billing", icon: "credit-card", route: "/(settings)/billing" },
        { id: 2, label: "Company Settings", icon: "settings", route: "/(admin)/company-settings" },
        { id: 3, label: "Add Employee", icon: "user-plus", route: "/(admin-tabs)/employees?action=invite" },
        { id: 4, label: "Run Payroll", icon: "dollar-sign", route: "/(helper)/payroll?action=run" },
      ];
    }
    if (isAdministrator) {
      return [
        { id: 1, label: "Add Employee", icon: "user-plus", route: "/(admin-tabs)/employees?action=invite" },
        { id: 2, label: "Approvals", icon: "check-circle", route: "/(tabs)/calendar?tab=pending" },
        { id: 3, label: "Company Settings", icon: "settings", route: "/(admin)/company-settings" },
        { id: 4, label: "Run Payroll", icon: "dollar-sign", route: "/(helper)/payroll?action=run" },
      ];
    }
    if (isHR) {
      return [
        { id: 1, label: "Add Employee", icon: "user-plus", route: "/(admin-tabs)/employees?action=invite" },
        { id: 2, label: "Approvals", icon: "check-circle", route: "/(tabs)/calendar?tab=pending" },
        { id: 3, label: "Run Payroll", icon: "dollar-sign", route: "/(helper)/payroll?action=run" },
        { id: 4, label: "Recruitment", icon: "briefcase", route: "/(hr)/recruitment" },
      ];
    }
    if (isManager) {
      return [
        { id: 1, label: "Approve Leave", icon: "check-circle", route: "/(tabs)/calendar?tab=pending" },
        { id: 2, label: "Apply Leave", icon: "calendar", route: "/(tabs)/calendar?tab=myleave" },
        { id: 3, label: "View Payslip", icon: "credit-card", route: "/(helper)/payroll" },
        { id: 4, label: "My Team", icon: "users", route: "/(tabs)/employees?filter=reports" },
      ];
    }
    return [
      { id: 1, label: "Apply Leave", icon: "calendar", route: "/(tabs)/calendar?tab=myleave" },
      { id: 2, label: "View Payslip", icon: "credit-card", route: "/(helper)/payroll" },
      { id: 3, label: "Request Asset", icon: "package", route: "/(hr)/assets" },
      { id: 4, label: "Training", icon: "book-open", route: "/(hr)/training" },
    ];
  };

  const quickActions = getQuickActions();

  // ─── Check-in / Check-out handlers ─────────────────────────
  const handleCheckIn = async () => {
    if (!user || !profile) return;
    try {
      await tablesDB.createRow(DATABASE_ID, "attendance_records", ID.unique(), {
        company_id: profile.company_id,
        user_id: user.$id,
        date: today,
        check_in_time: new Date().toISOString(),
        status: "present",
      }, [
        Permission.read(Role.user(user.$id)),
        Permission.read(Role.team(profile.company_id, "manager")),
        Permission.read(Role.team(profile.company_id, ["hr", "administrator", "owner"])),
        Permission.update(Role.user(user.$id)),
        Permission.update(Role.team(profile.company_id, ["hr", "administrator", "owner"])),
      ]);
    } catch (err) {
      // Show error toast
    }
  };

  const handleCheckOut = async () => {
    if (!todayAttendance || todayAttendance.length === 0) return;
    const record = todayAttendance[0] as any;
    const checkIn = new Date(record.check_in_time);
    const workHours = (Date.now() - checkIn.getTime()) / 3600000;
    try {
      await tablesDB.updateRow(DATABASE_ID, "attendance_records", record.$id, {
        check_out_time: new Date().toISOString(),
        work_hours: workHours,
      });
    } catch (err) {
      // Show error toast
    }
  };

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Good Morning";
    if (h < 18) return "Good Afternoon";
    return "Good Evening";
  })();

  const pendingCount = pendingLeaves?.length || 0;
  const hasCheckedIn = todayAttendance && todayAttendance.length > 0 && (todayAttendance[0] as any)?.check_in_time;
  const hasCheckedOut = todayAttendance && todayAttendance.length > 0 && (todayAttendance[0] as any)?.check_out_time;

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
          {/* ─── Header ─────────────────────────────────────── */}
          <View className="px-6 pt-4 pb-2">
            <Text className="text-[13px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>
              {greeting},
            </Text>
            <Text className="text-[24px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold", letterSpacing: -0.5 }}>
              {profile?.full_name?.split(" ")[0] || user?.name?.split(" ")[0] || "there"} 👋
            </Text>
            <Text className="text-[13px] text-muted-foreground mt-0.5" style={{ fontFamily: "Inter-Regular" }}>
              {profile?.job_title || "Employee"} · {company?.name || "Keystone"}
            </Text>
          </View>

          {/* ─── Onboarding progress (if applicable) ───────── */}
          {onboardingCases && onboardingCases.length > 0 && (
            <View className="px-6 mt-3">
              <Pressable
                onPress={() => router.push("/(hr)/onboarding")}
                style={({ pressed }) => ({
                  backgroundColor: surface,
                  borderRadius: 16,
                  padding: 16,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  opacity: pressed ? 0.92 : 1,
                })}
              >
                <View className="flex-1">
                  <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>
                    Onboarding Progress
                  </Text>
                  <Text className="text-[12px] text-muted-foreground mt-1">
                    {(onboardingCases[0] as any)?.progress_percent || 0}% complete · {(onboardingCases[0] as any)?.completed_tasks_count || 0}/{(onboardingCases[0] as any)?.total_tasks_count || 0} tasks done
                  </Text>
                </View>
                <StyledFeather name="chevron-right" size={20} className="text-muted-foreground" />
              </Pressable>
            </View>
          )}

          {/* ─── Check-in card ──────────────────────────────── */}
          <View className="px-6 mt-4">
            <View style={{ backgroundColor: surface, borderRadius: 20, padding: 20 }}>
              {!hasCheckedIn ? (
                <>
                  <Text className="text-[16px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>
                    Check In
                  </Text>
                  <Text className="text-[13px] text-muted-foreground mt-1" style={{ fontFamily: "Inter-Regular" }}>
                    Tap to start your work day
                  </Text>
                  <Pressable
                    onPress={handleCheckIn}
                    style={({ pressed }) => ({
                      marginTop: 16,
                      backgroundColor: "#FF5A1F",
                      borderRadius: 14,
                      paddingVertical: 12,
                      alignItems: "center",
                      opacity: pressed ? 0.92 : 1,
                    })}
                  >
                    <Text className="text-[15px] font-semibold text-white" style={{ fontFamily: "Inter-SemiBold" }}>
                      Check In Now
                    </Text>
                  </Pressable>
                </>
              ) : !hasCheckedOut ? (
                <>
                  <View className="flex-row items-center justify-between">
                    <View>
                      <Text className="text-[14px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>Checked in at</Text>
                      <Text className="text-[18px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold" }}>
                        {new Date((todayAttendance[0] as any).check_in_time).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                      </Text>
                    </View>
                    <Pressable
                      onPress={handleCheckOut}
                      style={({ pressed }) => ({
                        backgroundColor: "#0E0F0C",
                        borderRadius: 14,
                        paddingHorizontal: 20,
                        paddingVertical: 12,
                        opacity: pressed ? 0.92 : 1,
                      })}
                    >
                      <Text className="text-[14px] font-semibold text-white" style={{ fontFamily: "Inter-SemiBold" }}>
                        Check Out
                      </Text>
                    </Pressable>
                  </View>
                </>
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

          {/* ─── Quick actions ─────────────────────────────── */}
          <View className="px-6 mt-5">
            <Text className="text-[13px] font-semibold text-muted-foreground uppercase tracking-[0.6px] mb-3" style={{ fontFamily: "Inter-SemiBold" }}>
              Quick Actions
            </Text>
            <View className="flex-row flex-wrap gap-3">
              {quickActions.map((action) => (
                <Pressable
                  key={action.id}
                  onPress={() => router.push(action.route as any)}
                  style={({ pressed }) => ({
                    width: "48%",
                    backgroundColor: surface,
                    borderRadius: 16,
                    padding: 16,
                    opacity: pressed ? 0.92 : 1,
                  })}
                >
                  <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: "rgba(255, 90, 31, 0.1)", alignItems: "center", justifyContent: "center", marginBottom: 8 }}>
                    <StyledFeather name={action.icon as any} size={18} className="text-accent" />
                  </View>
                  <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>
                    {action.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* ─── Pending items ──────────────────────────────── */}
          {pendingCount > 0 && (
            <View className="px-6 mt-5">
              <Pressable
                onPress={() => router.push("/(tabs)/calendar?tab=pending")}
                style={({ pressed }) => ({
                  backgroundColor: surface,
                  borderRadius: 16,
                  padding: 16,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  opacity: pressed ? 0.92 : 1,
                })}
              >
                <View className="flex-row items-center gap-3">
                  <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: "rgba(255, 90, 31, 0.1)", alignItems: "center", justifyContent: "center" }}>
                    <StyledFeather name="clock" size={18} className="text-accent" />
                  </View>
                  <View>
                    <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>
                      {pendingCount} Pending
                    </Text>
                    <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>
                      {isManager ? "Approvals waiting" : isHR || isAdministrator || isOwner ? "Company-wide" : "Your requests"}
                    </Text>
                  </View>
                </View>
                <StyledFeather name="chevron-right" size={20} className="text-muted-foreground" />
              </Pressable>
            </View>
          )}

          {/* ─── Leave balances summary ────────────────────── */}
          {leaveBalances && leaveBalances.length > 0 && (
            <View className="px-6 mt-5">
              <Text className="text-[13px] font-semibold text-muted-foreground uppercase tracking-[0.6px] mb-3" style={{ fontFamily: "Inter-SemiBold" }}>
                Leave Balances
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {leaveBalances.slice(0, 3).map((bal: any) => {
                  const total = bal.allocated_days || 0;
                  const used = bal.used_days || 0;
                  const remaining = total - used;
                  return (
                    <View key={bal.$id} style={{ backgroundColor: surface, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10 }}>
                      <Text className="text-[11px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>
                        {remaining} days
                      </Text>
                      <Text className="text-[13px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>
                        remaining
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {/* ─── Recent activity ───────────────────────────── */}
          {recentActivity && recentActivity.length > 0 && (
            <View className="px-6 mt-5">
              <Text className="text-[13px] font-semibold text-muted-foreground uppercase tracking-[0.6px] mb-3" style={{ fontFamily: "Inter-SemiBold" }}>
                Recent Activity
              </Text>
              <View className="gap-2">
                {recentActivity.map((notif: any) => (
                  <View key={notif.$id} style={{ backgroundColor: surface, borderRadius: 12, padding: 14, flexDirection: "row", alignItems: "center", gap: 12 }}>
                    <View style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: "rgba(255, 90, 31, 0.1)", alignItems: "center", justifyContent: "center" }}>
                      <StyledFeather name="bell" size={14} className="text-accent" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-[13px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }} numberOfLines={1}>
                        {notif.title}
                      </Text>
                      <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }} numberOfLines={1}>
                        {notif.body}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* ─── Shortcut links ────────────────────────────── */}
          <View className="px-6 mt-5">
            <Text className="text-[13px] font-semibold text-muted-foreground uppercase tracking-[0.6px] mb-3" style={{ fontFamily: "Inter-SemiBold" }}>
              Shortcuts
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {[
                { icon: "file-text", label: "Documents", route: "/(employee)/documents" },
                { icon: "users", label: "Directory", route: "/(tabs)/employees" },
                { icon: "clock", label: "Attendance", route: "/(helper)/attendance" },
                { icon: "credit-card", label: "Payslips", route: "/(helper)/payroll" },
                ...(enabledFeatures.includes("expenses") ? [{ icon: "dollar-sign", label: "Expenses", route: "/(advanced)/expenses" }] : []),
                ...(enabledFeatures.includes("goals_okr") ? [{ icon: "target", label: "Goals", route: "/(advanced)/goals-okr" }] : []),
                ...(enabledFeatures.includes("helpdesk") ? [{ icon: "message-circle", label: "Helpdesk", route: "/(advanced)/helpdesk" }] : []),
                ...(enabledFeatures.includes("org_chart") ? [{ icon: "git-branch", label: "Org Chart", route: "/(advanced)/org-chart" }] : []),
              ].map((shortcut, i) => (
                <Pressable
                  key={i}
                  onPress={() => router.push(shortcut.route as any)}
                  style={({ pressed }) => ({
                    backgroundColor: surface,
                    borderRadius: 12,
                    paddingHorizontal: 14,
                    paddingVertical: 10,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                    opacity: pressed ? 0.92 : 1,
                  })}
                >
                  <StyledFeather name={shortcut.icon as any} size={14} className="text-muted-foreground" />
                  <Text className="text-[12px] text-foreground" style={{ fontFamily: "Inter-Regular" }}>
                    {shortcut.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
