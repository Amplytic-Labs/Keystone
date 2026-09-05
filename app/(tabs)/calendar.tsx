import React, { useState, useMemo } from "react";
import { View, Text, Pressable, ScrollView, ActivityIndicator, TextInput } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { Query, ID, Permission, Role } from "react-native-appwrite";

const StyledFeather = withUniwind(Feather);

type LeaveTab = "myleave" | "calendar" | "team";

export default function CalendarScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, profile, isManager, isHR, isAdministrator, isOwner, enabledFeatures } = useSession();
  const [accent, background, foreground, muted, surface, border] = useThemeColor(["accent", "background", "foreground", "muted", "surface", "border"]);
  const [activeTab, setActiveTab] = useState<LeaveTab>("myleave");
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [selectedLeaveType, setSelectedLeaveType] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isHalfDay, setIsHalfDay] = useState(false);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const userId = user?.$id || "";
  const companyId = profile?.company_id || "";
  const canApprove = isManager || isHR || isAdministrator || isOwner;
  const currentYear = new Date().getFullYear();
  const today = new Date().toISOString().split("T")[0];

  // ─── My leave balances ─────────────────────────────────────
  const { data: leaveBalances } = useCachedQuery(
    "leave_balances",
    [Query.equal("user_id", userId), Query.equal("year", currentYear), Query.limit(20)],
    { ttlMs: 30_000, limit: 20 }
  );

  // ─── My leave requests ──────────────────────────────────────
  const { data: myRequests } = useCachedQuery(
    "leave_requests",
    [Query.equal("user_id", userId), Query.orderDesc("created_at"), Query.limit(25)],
    { ttlMs: 30_000, limit: 25 }
  );

  // ─── Calendar events (approved leaves, public) ──────────────
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();
  const monthEnd = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString();
  const { data: calendarEvents } = useCachedQuery(
    "calendar_events",
    [Query.equal("company_id", companyId), Query.greaterThanEqual("end_date", monthStart), Query.lessThanEqual("start_date", monthEnd), Query.orderAsc("start_date"), Query.limit(100)],
    { ttlMs: 5 * 60_000, limit: 100 }
  );

  // ─── Pending approvals (manager/HR+) ───────────────────────
  const pendingQueries = isManager && !isHR && !isAdministrator && !isOwner
    ? [Query.equal("approver_user_id", userId), Query.equal("status", "pending"), Query.orderDesc("created_at"), Query.limit(25)]
    : [Query.equal("company_id", companyId), Query.equal("status", "pending"), Query.orderDesc("created_at"), Query.limit(25)];
  const { data: pendingApprovals } = useCachedQuery(
    "leave_requests",
    pendingQueries,
    { ttlMs: 30_000, limit: 25, enabled: canApprove }
  );

  // ─── Leave types ────────────────────────────────────────────
  const { data: leaveTypes } = useCachedQuery(
    "leave_types",
    [Query.equal("company_id", companyId), Query.limit(20)],
    { ttlMs: 60 * 60_000, limit: 20 }
  );

  // ─── Holidays ───────────────────────────────────────────────
  const { data: holidays } = useCachedQuery(
    "holidays",
    [Query.equal("company_id", companyId), Query.greaterThanEqual("date", today), Query.orderAsc("date"), Query.limit(20)],
    { ttlMs: 24 * 60 * 60_000, limit: 20 }
  );

  const handleSubmitLeave = async () => {
    setError(null);
    if (!selectedLeaveType || !startDate || !endDate) {
      setError("Please fill in all required fields.");
      return;
    }
    setSubmitting(true);
    try {
      const managerUserId = profile?.reports_to || null;
      const totalDays = isHalfDay ? 0.5 : Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (86400000)) + 1;

      await tablesDB.createRow(
        DATABASE_ID,
        "leave_requests",
        ID.unique(),
        {
          company_id: companyId,
          user_id: userId,
          leave_type_id: selectedLeaveType,
          start_date: startDate,
          end_date: endDate,
          is_half_day: isHalfDay,
          total_days: totalDays,
          status: "pending",
          approver_user_id: managerUserId,
          reason: reason,
          created_at: new Date().toISOString(),
        },
        [
          Permission.read(Role.user(userId)),
          ...(managerUserId ? [Permission.read(Role.user(managerUserId))] : []),
          Permission.read(Role.team(companyId, ["hr", "administrator", "owner"])),
          ...(managerUserId ? [Permission.update(Role.user(managerUserId))] : []),
          Permission.update(Role.team(companyId, ["hr", "administrator", "owner"])),
          Permission.delete(Role.team(companyId, "owner")),
        ]
      );

      // Create notification for manager
      if (managerUserId) {
        await tablesDB.createRow(
          DATABASE_ID,
          "notifications",
          ID.unique(),
          {
            company_id: companyId,
            target_user_id: managerUserId,
            type: "leave_request",
            title: "New leave request",
            body: `${profile?.full_name || "Employee"} requested leave from ${startDate} to ${endDate}`,
            is_read: false,
            created_at: new Date().toISOString(),
          },
          [
            Permission.read(Role.user(managerUserId)),
            Permission.update(Role.user(managerUserId)),
            Permission.delete(Role.team(companyId, "owner")),
          ]
        );
      }

      await invalidateCacheForTable("leave_requests");
      await invalidateCacheForTable("notifications");
      setShowApplyForm(false);
      setSelectedLeaveType("");
      setStartDate("");
      setEndDate("");
      setIsHalfDay(false);
      setReason("");
    } catch (err: any) {
      setError(err.message || "Failed to submit leave request.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async (requestId: string) => {
    try {
      await tablesDB.updateRow(DATABASE_ID, "leave_requests", requestId, {
        status: "approved",
        approved_by: userId,
        approved_at: new Date().toISOString(),
      });
      await invalidateCacheForTable("leave_requests");
    } catch (err) {
      // Show error
    }
  };

  const handleReject = async (requestId: string) => {
    try {
      await tablesDB.updateRow(DATABASE_ID, "leave_requests", requestId, {
        status: "rejected",
        approved_by: userId,
        approved_at: new Date().toISOString(),
      });
      await invalidateCacheForTable("leave_requests");
    } catch (err) {
      // Show error
    }
  };

  const statusColors: Record<string, string> = {
    pending: "#F59E0B",
    approved: "#22C55E",
    rejected: "#EF4444",
    cancelled: "#6B7280",
  };

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
          {/* ─── Header ─────────────────────────────────────── */}
          <View className="px-6 pt-4 pb-3 flex-row items-center justify-between">
            <Text className="text-[22px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold", letterSpacing: -0.5 }}>
              Leave
            </Text>
            <Pressable
              onPress={() => setShowApplyForm(true)}
              style={({ pressed }) => ({
                backgroundColor: "#FF5A1F",
                borderRadius: 12,
                paddingHorizontal: 16,
                paddingVertical: 8,
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                opacity: pressed ? 0.92 : 1,
              })}
            >
              <StyledFeather name="plus" size={16} color="#FFFFFF" />
              <Text className="text-[13px] font-semibold text-white" style={{ fontFamily: "Inter-SemiBold" }}>Apply</Text>
            </Pressable>
          </View>

          {/* ─── Tab switcher ──────────────────────────────── */}
          <View className="px-6 mb-4">
            <View style={{ backgroundColor: surface, borderRadius: 12, padding: 4, flexDirection: "row" }}>
              {(["myleave", "calendar", "team"] as LeaveTab[]).map((tab) => (
                <Pressable
                  key={tab}
                  onPress={() => setActiveTab(tab)}
                  style={{
                    flex: 1,
                    paddingVertical: 8,
                    borderRadius: 8,
                    alignItems: "center",
                    backgroundColor: activeTab === tab ? "#FF5A1F" : "transparent",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Inter-SemiBold",
                      fontSize: 13,
                      color: activeTab === tab ? "#FFFFFF" : muted,
                      textTransform: "capitalize",
                    }}
                  >
                    {tab === "myleave" ? "My Leave" : tab === "calendar" ? "Calendar" : "Team"}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* ─── My Leave tab ──────────────────────────────── */}
          {activeTab === "myleave" && (
            <View className="px-6 gap-4">
              {/* Leave balances */}
              {leaveBalances && leaveBalances.length > 0 && (
                <View>
                  <Text className="text-[13px] font-semibold text-muted-foreground uppercase tracking-[0.6px] mb-2" style={{ fontFamily: "Inter-SemiBold" }}>
                    Balances ({currentYear})
                  </Text>
                  {leaveBalances.map((bal: any) => {
                    const total = bal.allocated_days || 0;
                    const used = bal.used_days || 0;
                    const remaining = total - used;
                    const leaveType = leaveTypes?.find((lt: any) => lt.$id === bal.leave_type_id);
                    return (
                      <View key={bal.$id} style={{ backgroundColor: surface, borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                        <View>
                          <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>
                            {leaveType?.name || "Leave"}
                          </Text>
                          <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>
                            {used} of {total} days used
                          </Text>
                        </View>
                        <Text className="text-[16px] font-bold" style={{ fontFamily: "SpaceGrotesk-Bold", color: remaining > 0 ? "#22C55E" : "#EF4444" }}>
                          {remaining}d
                        </Text>
                      </View>
                    );
                  })}
                </View>
              )}

              {/* My requests */}
              <View>
                <Text className="text-[13px] font-semibold text-muted-foreground uppercase tracking-[0.6px] mb-2" style={{ fontFamily: "Inter-SemiBold" }}>
                  My Requests
                </Text>
                {myRequests && myRequests.length > 0 ? (
                  myRequests.map((req: any) => (
                    <View key={req.$id} style={{ backgroundColor: surface, borderRadius: 12, padding: 14, marginBottom: 8 }}>
                      <View className="flex-row justify-between items-center mb-1">
                        <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>
                          {req.start_date} → {req.end_date}
                        </Text>
                        <View style={{ backgroundColor: (statusColors[req.status] || "#6B7280") + "20", borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 }}>
                          <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 10, color: statusColors[req.status] || "#6B7280", textTransform: "uppercase" }}>
                            {req.status}
                          </Text>
                        </View>
                      </View>
                      <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>
                        {req.total_days} day(s){req.is_half_day ? " (half day)" : ""}{req.reason ? ` · ${req.reason}` : ""}
                      </Text>
                    </View>
                  ))
                ) : (
                  <Text className="text-[14px] text-muted-foreground text-center py-8" style={{ fontFamily: "Inter-Regular" }}>
                    No leave requests yet.
                  </Text>
                )}
              </View>
            </View>
          )}

          {/* ─── Calendar tab ──────────────────────────────── */}
          {activeTab === "calendar" && (
            <View className="px-6 gap-4">
              <Text className="text-[13px] font-semibold text-muted-foreground uppercase tracking-[0.6px] mb-2" style={{ fontFamily: "Inter-SemiBold" }}>
                Who's Away ({new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })})
              </Text>
              {calendarEvents && calendarEvents.length > 0 ? (
                calendarEvents.map((evt: any) => (
                  <View key={evt.$id} style={{ backgroundColor: surface, borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: "row", alignItems: "center", gap: 12 }}>
                    <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: "rgba(255, 90, 31, 0.1)", alignItems: "center", justifyContent: "center" }}>
                      <StyledFeather name="calendar" size={16} className="text-accent" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>
                        {evt.user_name}
                      </Text>
                      <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>
                        {evt.leave_type} · {evt.start_date?.split("T")[0]} → {evt.end_date?.split("T")[0]}
                      </Text>
                    </View>
                  </View>
                ))
              ) : (
                <Text className="text-[14px] text-muted-foreground text-center py-8" style={{ fontFamily: "Inter-Regular" }}>
                  No one on leave this month.
                </Text>
              )}

              {/* Upcoming holidays */}
              {holidays && holidays.length > 0 && (
                <View className="mt-4">
                  <Text className="text-[13px] font-semibold text-muted-foreground uppercase tracking-[0.6px] mb-2" style={{ fontFamily: "Inter-SemiBold" }}>
                    Upcoming Holidays
                  </Text>
                  {holidays.map((hol: any) => (
                    <View key={hol.$id} style={{ backgroundColor: surface, borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: "row", alignItems: "center", gap: 12 }}>
                      <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: "rgba(34, 197, 94, 0.1)", alignItems: "center", justifyContent: "center" }}>
                        <StyledFeather name="gift" size={16} color="#22C55E" />
                      </View>
                      <View className="flex-1">
                        <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>
                          {hol.name}
                        </Text>
                        <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>
                          {new Date(hol.date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          {/* ─── Team tab ──────────────────────────────────── */}
          {activeTab === "team" && (
            <View className="px-6 gap-4">
              {canApprove ? (
                <>
                  <Text className="text-[13px] font-semibold text-muted-foreground uppercase tracking-[0.6px] mb-2" style={{ fontFamily: "Inter-SemiBold" }}>
                    Pending Approvals ({pendingApprovals?.length || 0})
                  </Text>
                  {pendingApprovals && pendingApprovals.length > 0 ? (
                    pendingApprovals.map((req: any) => (
                      <View key={req.$id} style={{ backgroundColor: surface, borderRadius: 12, padding: 14, marginBottom: 8 }}>
                        <View className="flex-row justify-between items-center mb-2">
                          <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>
                            {req.start_date} → {req.end_date}
                          </Text>
                          <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>
                            {req.total_days} day(s)
                          </Text>
                        </View>
                        {req.reason && (
                          <Text className="text-[12px] text-muted-foreground mb-2" style={{ fontFamily: "Inter-Regular" }}>
                            Reason: {req.reason}
                          </Text>
                        )}
                        <View className="flex-row gap-2">
                          <Pressable
                            onPress={() => handleApprove(req.$id)}
                            style={({ pressed }) => ({ flex: 1, backgroundColor: "#22C55E", borderRadius: 10, paddingVertical: 8, alignItems: "center", opacity: pressed ? 0.92 : 1 })}
                          >
                            <Text className="text-[13px] font-semibold text-white" style={{ fontFamily: "Inter-SemiBold" }}>Approve</Text>
                          </Pressable>
                          <Pressable
                            onPress={() => handleReject(req.$id)}
                            style={({ pressed }) => ({ flex: 1, backgroundColor: "#EF4444", borderRadius: 10, paddingVertical: 8, alignItems: "center", opacity: pressed ? 0.92 : 1 })}
                          >
                            <Text className="text-[13px] font-semibold text-white" style={{ fontFamily: "Inter-SemiBold" }}>Reject</Text>
                          </Pressable>
                        </View>
                      </View>
                    ))
                  ) : (
                    <Text className="text-[14px] text-muted-foreground text-center py-8" style={{ fontFamily: "Inter-Regular" }}>
                      No pending approvals.
                    </Text>
                  )}
                </>
              ) : (
                <View>
                  <Text className="text-[13px] font-semibold text-muted-foreground uppercase tracking-[0.6px] mb-2" style={{ fontFamily: "Inter-SemiBold" }}>
                    Who's Away
                  </Text>
                  {calendarEvents && calendarEvents.length > 0 ? (
                    calendarEvents.map((evt: any) => (
                      <View key={evt.$id} style={{ backgroundColor: surface, borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: "row", alignItems: "center", gap: 12 }}>
                        <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: "rgba(255, 90, 31, 0.1)", alignItems: "center", justifyContent: "center" }}>
                          <StyledFeather name="calendar" size={16} className="text-accent" />
                        </View>
                        <View className="flex-1">
                          <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>
                            {evt.user_name}
                          </Text>
                          <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>
                            {evt.leave_type} · {evt.start_date?.split("T")[0]} → {evt.end_date?.split("T")[0]}
                          </Text>
                        </View>
                      </View>
                    ))
                  ) : (
                    <Text className="text-[14px] text-muted-foreground text-center py-8" style={{ fontFamily: "Inter-Regular" }}>
                      No one on leave right now.
                    </Text>
                  )}
                </View>
              )}
            </View>
          )}
        </ScrollView>
      </View>

      {/* ─── Apply Leave bottom sheet ─────────────────────── */}
      {showApplyForm && (
        <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: background, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: insets.bottom + 20, borderWidth: 1, borderColor: border }}>
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-[18px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold" }}>Apply Leave</Text>
            <Pressable onPress={() => setShowApplyForm(false)} hitSlop={8}>
              <StyledFeather name="x" size={22} className="text-muted-foreground" />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 400 }}>
            <View className="gap-3">
              {/* Leave type picker */}
              <View>
                <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-1.5" style={{ fontFamily: "Inter-SemiBold" }}>Leave Type</Text>
                <View className="flex-row flex-wrap gap-2">
                  {leaveTypes?.map((lt: any) => (
                    <Pressable
                      key={lt.$id}
                      onPress={() => setSelectedLeaveType(lt.$id)}
                      style={{
                        paddingHorizontal: 12,
                        paddingVertical: 8,
                        borderRadius: 10,
                        backgroundColor: selectedLeaveType === lt.$id ? "#FF5A1F" : surface,
                        borderWidth: 1.5,
                        borderColor: selectedLeaveType === lt.$id ? "#FF5A1F" : border,
                      }}
                    >
                      <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: selectedLeaveType === lt.$id ? "#FFFFFF" : foreground }}>
                        {lt.name}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Date inputs */}
              <View className="flex-row gap-3">
                <View className="flex-1">
                  <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-1.5" style={{ fontFamily: "Inter-SemiBold" }}>Start Date</Text>
                  <TextInput
                    value={startDate}
                    onChangeText={setStartDate}
                    placeholder="YYYY-MM-DD"
                    style={{ backgroundColor: surface, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border }}
                    placeholderTextColor="#C4C4BE"
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-1.5" style={{ fontFamily: "Inter-SemiBold" }}>End Date</Text>
                  <TextInput
                    value={endDate}
                    onChangeText={setEndDate}
                    placeholder="YYYY-MM-DD"
                    style={{ backgroundColor: surface, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border }}
                    placeholderTextColor="#C4C4BE"
                  />
                </View>
              </View>

              {/* Half day toggle */}
              <Pressable
                onPress={() => setIsHalfDay((s) => !s)}
                style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
              >
                <View style={{ width: 20, height: 20, borderRadius: 6, borderWidth: 2, borderColor: isHalfDay ? "#FF5A1F" : border, alignItems: "center", justifyContent: "center" }}>
                  {isHalfDay && <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: "#FF5A1F" }} />}
                </View>
                <Text className="text-[14px] text-foreground" style={{ fontFamily: "Inter-Regular" }}>Half day</Text>
              </Pressable>

              {/* Reason */}
              <View>
                <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-1.5" style={{ fontFamily: "Inter-SemiBold" }}>Reason (optional)</Text>
                <TextInput
                  value={reason}
                  onChangeText={setReason}
                  placeholder="Vacation, medical, etc."
                  multiline
                  style={{ backgroundColor: surface, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border, minHeight: 60 }}
                  placeholderTextColor="#C4C4BE"
                />
              </View>

              {error && <Text className="text-[13px] text-red-500" style={{ fontFamily: "Inter-Regular" }}>{error}</Text>}

              <Pressable
                onPress={handleSubmitLeave}
                disabled={submitting}
                style={({ pressed }) => ({ backgroundColor: "#0E0F0C", borderRadius: 14, paddingVertical: 14, alignItems: "center", opacity: pressed ? 0.92 : submitting ? 0.5 : 1 })}
              >
                {submitting ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text className="text-[15px] font-semibold text-white" style={{ fontFamily: "Inter-SemiBold" }}>Submit Request</Text>
                )}
              </Pressable>
            </View>
          </ScrollView>
        </View>
      )}
    </View>
  );
}
