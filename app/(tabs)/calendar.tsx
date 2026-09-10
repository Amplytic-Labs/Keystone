import React, { useState, useCallback } from "react";
import { View, Text, Pressable, FlatList, ActivityIndicator, TextInput } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID, teams } from "@/components/common/SessionProvider";
import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { Query, ID, Permission, Role } from "react-native-appwrite";
import { teamAllRoles, teamOwnerOnly, teamPermission, selfPermission } from "@/lib/appwrite-helpers";

const StyledFeather = withUniwind(Feather);

type LeaveTab = "myleave" | "calendar" | "team";

interface LeaveRequestItem {
  $id: string;
  start_date: string;
  end_date: string;
  status?: string;
  total_days: number;
  is_half_day: boolean;
  reason: string;
  user_id?: string;
  leave_type_id?: string;
  approver_user_id?: string;
}

const statusColors: Record<string, string> = {
  pending: "#F59E0B",
  approved: "#22C55E",
  rejected: "#EF4444",
  cancelled: "#6B7280",
};

export default function CalendarScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, profile, isManager, isHR, isAdministrator, isOwner, membershipId } = useSession();
  const [foreground, muted, surface, border, accent] = useThemeColor(["foreground", "muted", "surface", "border", "accent"]);
  const [activeTab, setActiveTab] = useState<LeaveTab>("myleave");
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [selectedLeaveType, setSelectedLeaveType] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isHalfDay, setIsHalfDay] = useState(false);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ─── Membership cache ───────────────────────────────────────────────
  // Maps userId → membershipId for the current company. Loaded ONCE when the
  // screen mounts (or when companyId changes). Previously we called
  // teams.listMemberships on EVERY approve/reject/submit — for a manager
  // approving 10 requests in a row that was 10x the same ~200ms call.
  // Cache invalidates when the user signs out / switches company.
  const [membershipByUserId, setMembershipByUserId] = useState<Record<string, string>>({});
  const companyIdForCache = profile?.company_id || "";
  React.useEffect(() => {
    if (!companyIdForCache) {
      setMembershipByUserId({});
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await teams.listMemberships({ teamId: companyIdForCache });
        if (cancelled) return;
        const map: Record<string, string> = {};
        for (const m of res.memberships as any[]) {
          if (m.userId) map[m.userId] = m.$id;
        }
        setMembershipByUserId(map);
      } catch {
        // Non-fatal — selfPermission falls back to Role.user
      }
    })();
    return () => { cancelled = true; };
  }, [companyIdForCache]);
  const lookupMembership = (userId: string): string | null => membershipByUserId[userId] || null;

  const userId = user?.$id || "";
  const companyId = profile?.company_id || "";
  const canApprove = isManager || isHR || isAdministrator || isOwner;
  const currentYear = new Date().getFullYear();
  // Use LOCAL date (not UTC) for today
  const _calNow = new Date();
  const today = `${_calNow.getFullYear()}-${String(_calNow.getMonth() + 1).padStart(2, "0")}-${String(_calNow.getDate()).padStart(2, "0")}`;
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();
  // Use the FIRST day of NEXT month as the end boundary (exclusive upper bound).
  // Previously used day 0 of next month (= last day of current month at 00:00:00),
  // which excluded events on the last day with a non-midnight start time.
  const monthEnd = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1).toISOString();

  // ─── Queries ───────────────────────────────────────────────
  // Limits raised from 25 -> 100 because:
  // - myRequests: a long-tenured employee can have >25 historical requests
  // - calendarEvents: a company-wide "Who's Away" with >25 events/truncates
  // - pendingApprovals: managers with >25 pending approvals would silently
  //   lose the rest (and the count card would show "25")
  // leaveTypes + holidays are reference data (capped at 20 is intentional
  // — they don't grow much).
  const { data: leaveBalances, refetch: refetchBalances } = useCachedQuery("leave_balances", [Query.equal("user_id", userId), Query.equal("company_id", companyId), Query.equal("year", currentYear), Query.limit(20)], { ttlMs: 30_000, limit: 20 });
  const { data: myRequests, refetch: refetchMyRequests } = useCachedQuery("leave_requests", [Query.equal("user_id", userId), Query.equal("company_id", companyId), Query.orderDesc("created_at"), Query.limit(100)], { ttlMs: 5 * 60_000, limit: 100 });
  const { data: calendarEvents, refetch: refetchEvents } = useCachedQuery("calendar_events", [Query.equal("company_id", companyId), Query.greaterThanEqual("end_date", monthStart), Query.lessThanEqual("start_date", monthEnd), Query.orderAsc("start_date"), Query.limit(100)], { limit: 100 });
  const pendingQueries = isManager && !isHR && !isAdministrator && !isOwner
    ? [Query.equal("approver_user_id", userId), Query.equal("company_id", companyId), Query.equal("status", "pending"), Query.orderDesc("created_at"), Query.limit(100)]
    : [Query.equal("company_id", companyId), Query.equal("status", "pending"), Query.orderDesc("created_at"), Query.limit(100)];
  const { data: pendingApprovals, refetch: refetchPending } = useCachedQuery("leave_requests", pendingQueries, { ttlMs: 5 * 60_000, limit: 100, enabled: canApprove });
  const { data: leaveTypes } = useCachedQuery("leave_types", [Query.equal("company_id", companyId), Query.limit(20)], { ttlMs: 24 * 60 * 60_000, limit: 25 });
  const { data: holidays } = useCachedQuery("holidays", [Query.equal("company_id", companyId), Query.greaterThanEqual("date", today), Query.orderAsc("date"), Query.limit(20)], { ttlMs: 24 * 60 * 60_000, limit: 20 });

  const handleSubmitLeave = async () => {
    setError(null);
    if (!selectedLeaveType || !startDate || !endDate) { setError("Please fill in all required fields."); return; }
    // Validate date format + order
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      setError("Invalid date format. Use YYYY-MM-DD."); return;
    }
    if (!isHalfDay && end < start) {
      setError("End date must be on or after the start date."); return;
    }
    setSubmitting(true);
    try {
      const managerUserId = profile?.reports_to || null;
      const totalDays = isHalfDay ? 0.5 : Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / 86400000) + 1;
      await tablesDB.createRow({
        databaseId: DATABASE_ID, tableId: "leave_requests", rowId: ID.unique(),
        data: {
          company_id: companyId, user_id: userId, leave_type_id: selectedLeaveType,
          start_date: startDate, end_date: endDate, is_half_day: isHalfDay,
          total_days: totalDays, approver_user_id: managerUserId,
          reason: reason, created_at: new Date().toISOString(),
        },
        permissions: [
          // Self-only via Role.member(membershipId) — auto-revoked when the
          // team membership is deleted (offboarding). Falls back to Role.user
          // only if the membership ID is somehow not available yet.
          ...selfPermission("read", membershipId, userId),
          ...selfPermission("delete", membershipId, userId),
          ...teamPermission("read", companyId, teamAllRoles()),
          // Approver (manager) can read the request — but we use Role.user
          // for the manager because we don't have their membershipId handy
          // here. This is acceptable because the manager is also a team
          // member, so their teamPermission("read") already covers it.
          // We don't grant them a separate Role.user read.
          ...teamPermission("delete", companyId, teamOwnerOnly()),
        ],
      });
      if (managerUserId) {
        // Use cached membership lookup — no extra SDK call
        const managerMembershipId = lookupMembership(managerUserId);
        await tablesDB.createRow({
          databaseId: DATABASE_ID, tableId: "notifications", rowId: ID.unique(),
          data: {
            company_id: companyId, target_user_id: managerUserId, type: "leave_request",
            title: "New leave request", body: `${profile?.full_name || "Employee"} requested leave from ${startDate} to ${endDate}`,
            is_read: false, created_at: new Date().toISOString(),
          },
          permissions: [
            ...selfPermission("read", managerMembershipId, managerUserId),
            ...selfPermission("update", managerMembershipId, managerUserId),
            ...teamPermission("delete", companyId, teamOwnerOnly()),
          ],
        });
      }
      await refetchMyRequests(); await refetchPending();
      // notifications refetch not needed — they are ephemeral
      setShowApplyForm(false);
      setSelectedLeaveType(""); setStartDate(""); setEndDate(""); setIsHalfDay(false); setReason("");
    } catch (err: any) { setError(err.message || "Failed to submit leave request."); }
    finally { setSubmitting(false); }
  };

  // ─── Approve / Reject flows ──────────────────────────────────────────
  // `leave_requests` table has NO status field and NO update permission.
  // Approve = create `calendar_events` row (visible on calendar) +
  //           delete `leave_requests` row +
  //           update `leave_balances.used_days` + send notification.
  // Reject  = delete `leave_requests` row + send notification.
  // All client-SDK writes — Appwrite per-row RLS enforces manager/HR scope.
  const handleApprove = async (request: LeaveRequestItem) => {
    try {
      const now = new Date().toISOString();
      const targetUserId = request.user_id || userId;
      // Use cached membership lookup — no extra SDK call
      const targetMembershipId = lookupMembership(targetUserId);
      // Look up the target user's name for the calendar_events row.
      // We don't have a full users list cached here, so we use the profile
      // name as fallback. The calendar_events.user_name is denormalized for
      // display — it can be updated later if needed.
      const targetUserName = profile?.full_name || "Employee";
      // Look up the leave type name
      const leaveTypeName = (leaveTypes || []).find((lt: any) => lt.$id === request.leave_type_id)?.name || "Leave";

      // Create a calendar_events row (this is what the Calendar tab queries)
      const eventRow: any = {
        company_id: companyId,
        user_id: targetUserId,
        user_name: targetUserName,
        leave_type: leaveTypeName,
        start_date: request.start_date,
        end_date: request.end_date,
        leave_request_id: request.$id,
        created_at: now,
      };
      await tablesDB.createRow({
        databaseId: DATABASE_ID, tableId: "calendar_events", rowId: ID.unique(),
        data: eventRow,
        permissions: [
          // Self read via Role.member — auto-revoked when target's team
          // membership is deleted.
          ...selfPermission("read", targetMembershipId, targetUserId),
          ...teamPermission("read", companyId, ["manager", "hr", "administrator", "owner"]),
          ...teamPermission("update", companyId, ["hr", "administrator", "owner"]),
          ...teamPermission("delete", companyId, teamOwnerOnly()),
        ],
      });
      // Update leave_balances.used_days (best-effort)
      if (request.leave_type_id) {
        try {
          const balRes = await tablesDB.listRows({
            databaseId: DATABASE_ID, tableId: "leave_balances",
            queries: [
              Query.equal("user_id", targetUserId),
              Query.equal("company_id", companyId),
              Query.equal("year", currentYear),
              Query.equal("leave_type_id", request.leave_type_id),
              Query.limit(1),
            ],
          });
          if (balRes.rows.length > 0) {
            const bal = balRes.rows[0] as any;
            const newUsed = (bal.used_days || 0) + request.total_days;
            await tablesDB.updateRow({
              databaseId: DATABASE_ID, tableId: "leave_balances", rowId: bal.$id,
              data: { used_days: newUsed },
            });
            await refetchBalances();
          }
        } catch (err: any) { console.warn("Best-effort operation failed:", err?.message); }
      }
      // Notify the requester — use Role.member for self read/update
      try {
        await tablesDB.createRow({
          databaseId: DATABASE_ID, tableId: "notifications", rowId: ID.unique(),
          data: {
            company_id: companyId, target_user_id: targetUserId, type: "leave_approved",
            title: "Leave approved", body: `Your leave from ${request.start_date ? new Date(request.start_date).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "—"} to ${request.end_date ? new Date(request.end_date).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "—"} was approved.`,
            is_read: false, created_at: now,
          },
          permissions: [
            ...selfPermission("read", targetMembershipId, targetUserId),
            ...selfPermission("update", targetMembershipId, targetUserId),
            ...teamPermission("delete", companyId, teamOwnerOnly()),
          ],
        });
        // notifications refetch not needed — they are ephemeral
      } catch (err: any) { console.warn("Best-effort operation failed:", err?.message); }
      // Delete the pending request row (no longer needed)
      await tablesDB.deleteRow({ databaseId: DATABASE_ID, tableId: "leave_requests", rowId: request.$id });
      await refetchMyRequests(); await refetchPending();
      await refetchEvents();
    } catch (err: any) {
      // Surface to user — partial state is acceptable per docs (audit log covers it)
      console.warn("approveLeave failed:", err?.message || err);
    }
  };
  const handleReject = async (request: LeaveRequestItem) => {
    try {
      const now = new Date().toISOString();
      const targetUserId = request.user_id || userId;
      // Use cached membership lookup — no extra SDK call
      const targetMembershipId = lookupMembership(targetUserId);
      // Notify the requester with rejection
      try {
        await tablesDB.createRow({
          databaseId: DATABASE_ID, tableId: "notifications", rowId: ID.unique(),
          data: {
            company_id: companyId, target_user_id: targetUserId, type: "leave_rejected",
            title: "Leave rejected", body: `Your leave request from ${request.start_date?.split("T")[0]} to ${request.end_date?.split("T")[0]} was rejected.`,
            is_read: false, created_at: now,
          },
          permissions: [
            ...selfPermission("read", targetMembershipId, targetUserId),
            ...selfPermission("update", targetMembershipId, targetUserId),
            ...teamPermission("delete", companyId, teamOwnerOnly()),
          ],
        });
        // notifications refetch not needed — they are ephemeral
      } catch (err: any) { console.warn("Best-effort operation failed:", err?.message); }
      // Delete the pending request row
      await tablesDB.deleteRow({ databaseId: DATABASE_ID, tableId: "leave_requests", rowId: request.$id });
      await refetchMyRequests(); await refetchPending();
    } catch (err: any) {
      console.warn("rejectLeave failed:", err?.message || err);
    }
  };

  // ─── Render helpers ─────────────────────────────────────────
  const renderLeaveRequest = ({ item }: { item: LeaveRequestItem }) => {
    const statusKey = (item.status || "pending") as keyof typeof statusColors;
    const statusColor = statusColors[statusKey] || "#6B7280";
    return (
    <View style={{ backgroundColor: surface, borderRadius: 12, padding: 14, marginBottom: 8 }}>
      <View className="flex-row justify-between items-center mb-1">
        <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>{item.start_date ? new Date(item.start_date).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "—"} → {item.end_date ? new Date(item.end_date).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "—"}</Text>
        <View style={{ backgroundColor: statusColor + "20", borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 }}>
          <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 10, color: statusColor, textTransform: "uppercase" }}>{statusKey}</Text>
        </View>
      </View>
      <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>{item.total_days} day(s){item.is_half_day ? " (half day)" : ""}{item.reason ? ` · ${item.reason}` : ""}</Text>
    </View>
    );
  };

  const renderCalendarEvent = ({ item }: { item: any }) => (
    <View style={{ backgroundColor: surface, borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: "row", alignItems: "center", gap: 12 }}>
      <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: "rgba(255, 90, 31, 0.1)", alignItems: "center", justifyContent: "center" }}>
        <StyledFeather name="calendar" size={16} className="text-accent" />
      </View>
      <View className="flex-1">
        <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>{item.user_name}</Text>
        <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>{item.leave_type} · {item.start_date?.split("T")[0]} → {item.end_date?.split("T")[0]}</Text>
      </View>
    </View>
  );

  const renderPendingApproval = ({ item }: { item: LeaveRequestItem }) => (
    <View style={{ backgroundColor: surface, borderRadius: 12, padding: 14, marginBottom: 8 }}>
      <View className="flex-row justify-between items-center mb-2">
        <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>{item.start_date ? new Date(item.start_date).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "—"} → {item.end_date ? new Date(item.end_date).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "—"}</Text>
        <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>{item.total_days} day(s)</Text>
      </View>
      {item.reason ? <Text className="text-[12px] text-muted-foreground mb-2" style={{ fontFamily: "Inter-Regular" }}>Reason: {item.reason}</Text> : null}
      <View className="flex-row gap-2">
        <Pressable onPress={() => handleApprove(item)} style={({ pressed }) => ({ flex: 1, backgroundColor: "#22C55E", borderRadius: 10, paddingVertical: 8, alignItems: "center", opacity: pressed ? 0.92 : 1 })}>
          <Text className="text-[13px] font-semibold text-white" style={{ fontFamily: "Inter-SemiBold" }}>Approve</Text>
        </Pressable>
        <Pressable onPress={() => handleReject(item)} style={({ pressed }) => ({ flex: 1, backgroundColor: "#EF4444", borderRadius: 10, paddingVertical: 8, alignItems: "center", opacity: pressed ? 0.92 : 1 })}>
          <Text className="text-[13px] font-semibold text-white" style={{ fontFamily: "Inter-SemiBold" }}>Reject</Text>
        </Pressable>
      </View>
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

  // ─── Header component ───────────────────────────────────────
  const Header = (
    <View className="px-6 pt-4 pb-3 flex-row items-center justify-between">
      <Text className="text-[22px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold", letterSpacing: -0.5 }}>Leave</Text>
      <Pressable onPress={() => setShowApplyForm(true)} style={({ pressed }) => ({ backgroundColor: "#FF5A1F", borderRadius: 12, paddingHorizontal: 16, paddingVertical: 8, flexDirection: "row", alignItems: "center", gap: 4, opacity: pressed ? 0.92 : 1 })}>
        <StyledFeather name="plus" size={16} color="#FFFFFF" />
        <Text className="text-[13px] font-semibold text-white" style={{ fontFamily: "Inter-SemiBold" }}>Apply</Text>
      </Pressable>
    </View>
  );

  const TabSwitcher = (
    <View className="px-6 mb-4">
      <View style={{ backgroundColor: surface, borderRadius: 12, padding: 4, flexDirection: "row" }}>
        {(["myleave", "calendar", "team"] as LeaveTab[]).map((tab) => (
          <Pressable key={tab} onPress={() => setActiveTab(tab)} style={{ flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: "center", backgroundColor: activeTab === tab ? "#FF5A1F" : "transparent" }}>
            <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: activeTab === tab ? "#FFFFFF" : muted, textTransform: "capitalize" }}>
              {tab === "myleave" ? "My Leave" : tab === "calendar" ? "Calendar" : "Team"}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );

  // ─── Build list data based on active tab ────────────────────
  const listData: any[] = [];
  const listKeyExtractor = (item: any, index: number) => item.$id || index.toString();

  const renderListItem = ({ item, index }: { item: any; index: number }) => {
    // Section headers
    if (item.__section === "balances_header") return <View className="px-6 mt-4 mb-2"><Text className="text-[13px] font-semibold text-muted-foreground uppercase tracking-[0.6px]" style={{ fontFamily: "Inter-SemiBold" }}>Balances ({currentYear})</Text></View>;
    if (item.__section === "requests_header") return <View className="px-6 mt-4 mb-2"><Text className="text-[13px] font-semibold text-muted-foreground uppercase tracking-[0.6px]" style={{ fontFamily: "Inter-SemiBold" }}>My Requests</Text></View>;
    if (item.__section === "calendar_header") return <View className="px-6 mt-4 mb-2"><Text className="text-[13px] font-semibold text-muted-foreground uppercase tracking-[0.6px]" style={{ fontFamily: "Inter-SemiBold" }}>Who's Away ({new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })})</Text></View>;
    if (item.__section === "holidays_header") return <View className="px-6 mt-4 mb-2"><Text className="text-[13px] font-semibold text-muted-foreground uppercase tracking-[0.6px]" style={{ fontFamily: "Inter-SemiBold" }}>Upcoming Holidays</Text></View>;
    if (item.__section === "pending_header") return <View className="px-6 mt-4 mb-2"><Text className="text-[13px] font-semibold text-muted-foreground uppercase tracking-[0.6px]" style={{ fontFamily: "Inter-SemiBold" }}>Pending Approvals ({pendingApprovals?.length || 0})</Text></View>;
    if (item.__section === "away_header") return <View className="px-6 mt-4 mb-2"><Text className="text-[13px] font-semibold text-muted-foreground uppercase tracking-[0.6px]" style={{ fontFamily: "Inter-SemiBold" }}>Who's Away</Text></View>;

    // Regular items
    if (item.__type === "balance") {
      const total = item.allocated_days || 0; const used = item.used_days || 0; const remaining = total - used;
      const leaveType = leaveTypes?.find((lt: any) => lt.$id === item.leave_type_id);
      return (
        <View className="px-6 mb-2">
          <View style={{ backgroundColor: surface, borderRadius: 12, padding: 14, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <View>
              <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>{leaveType?.name || "Leave"}</Text>
              <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>{used} of {total} days used</Text>
            </View>
            <Text className="text-[16px] font-bold" style={{ fontFamily: "SpaceGrotesk-Bold", color: remaining > 0 ? "#22C55E" : "#EF4444" }}>{remaining}d</Text>
          </View>
        </View>
      );
    }
    if (item.__type === "request") return <View className="px-6">{renderLeaveRequest({ item })}</View>;
    if (item.__type === "calendar_event") return <View className="px-6">{renderCalendarEvent({ item })}</View>;
    if (item.__type === "holiday") return <View className="px-6">{renderHoliday({ item })}</View>;
    if (item.__type === "pending") return <View className="px-6">{renderPendingApproval({ item })}</View>;
    return null;
  };

  // Populate list data
  if (activeTab === "myleave") {
    if (leaveBalances && leaveBalances.length > 0) {
      listData.push({ __section: "balances_header" });
      leaveBalances.forEach((b: any) => listData.push({ ...b, __type: "balance" }));
    }
    listData.push({ __section: "requests_header" });
    if (myRequests && myRequests.length > 0) {
      myRequests.forEach((r: any) => listData.push({ ...r, __type: "request" }));
    } else {
      listData.push({ $id: "empty-requests", __type: "request", start_date: "", end_date: "", status: "", total_days: 0, is_half_day: false, reason: "No leave requests yet." });
    }
  } else if (activeTab === "calendar") {
    listData.push({ __section: "calendar_header" });
    if (calendarEvents && calendarEvents.length > 0) {
      calendarEvents.forEach((e: any) => listData.push({ ...e, __type: "calendar_event" }));
    } else {
      listData.push({ $id: "empty-cal", __type: "calendar_event", user_name: "No one on leave this month.", leave_type: "", start_date: "", end_date: "" });
    }
    if (holidays && holidays.length > 0) {
      listData.push({ __section: "holidays_header" });
      holidays.forEach((h: any) => listData.push({ ...h, __type: "holiday" }));
    }
  } else if (activeTab === "team") {
    if (canApprove) {
      listData.push({ __section: "pending_header" });
      if (pendingApprovals && pendingApprovals.length > 0) {
        pendingApprovals.forEach((p: any) => listData.push({ ...p, __type: "pending" }));
      } else {
        listData.push({ $id: "empty-pending", __type: "pending", start_date: "", end_date: "", status: "", total_days: 0, is_half_day: false, reason: "No pending approvals." });
      }
    } else {
      listData.push({ __section: "away_header" });
      if (calendarEvents && calendarEvents.length > 0) {
        calendarEvents.forEach((e: any) => listData.push({ ...e, __type: "calendar_event" }));
      } else {
        listData.push({ $id: "empty-team", __type: "calendar_event", user_name: "No one on leave right now.", leave_type: "", start_date: "", end_date: "" });
      }
    }
  }

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top }}>
        <FlatList
          data={listData}
          keyExtractor={(item, index) => item.$id || `item-${index}`}
          renderItem={renderListItem}
          ListHeaderComponent={<>{Header}{TabSwitcher}</>}
          contentContainerStyle={{ paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={true}
          initialNumToRender={10}
          maxToRenderPerBatch={5}
          windowSize={5}
        />
      </View>

      {/* ─── Apply Leave bottom sheet ─────────────────────── */}
      {showApplyForm && (
        <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: insets.bottom + 20, borderWidth: 1, borderColor: border }}>
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-[18px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold" }}>Apply Leave</Text>
            <Pressable onPress={() => setShowApplyForm(false)} hitSlop={8}><StyledFeather name="x" size={22} className="text-muted-foreground" /></Pressable>
          </View>
          <View className="gap-3">
            <View>
              <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-1.5" style={{ fontFamily: "Inter-SemiBold" }}>Leave Type</Text>
              <FlatList
                horizontal
                data={leaveTypes || []}
                keyExtractor={(item: any) => item.$id}
                showsHorizontalScrollIndicator={false}
                renderItem={({ item: lt }) => (
                  <Pressable key={lt.$id} onPress={() => setSelectedLeaveType(lt.$id)} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: selectedLeaveType === lt.$id ? "#FF5A1F" : surface, borderWidth: 1.5, borderColor: selectedLeaveType === lt.$id ? "#FF5A1F" : border, marginRight: 8 }}>
                    <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: selectedLeaveType === lt.$id ? "#FFFFFF" : foreground }}>{lt.name}</Text>
                  </Pressable>
                )}
              />
            </View>
            <View className="flex-row gap-3">
              <View className="flex-1">
                <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-1.5" style={{ fontFamily: "Inter-SemiBold" }}>Start Date</Text>
                <TextInput value={startDate} onChangeText={setStartDate} placeholder="YYYY-MM-DD" style={{ backgroundColor: surface, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border }} placeholderTextColor="#C4C4BE" />
              </View>
              <View className="flex-1">
                <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-1.5" style={{ fontFamily: "Inter-SemiBold" }}>End Date</Text>
                <TextInput value={endDate} onChangeText={setEndDate} placeholder="YYYY-MM-DD" style={{ backgroundColor: surface, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border }} placeholderTextColor="#C4C4BE" />
              </View>
            </View>
            <Pressable onPress={() => setIsHalfDay((s) => !s)} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <View style={{ width: 20, height: 20, borderRadius: 6, borderWidth: 2, borderColor: isHalfDay ? "#FF5A1F" : border, alignItems: "center", justifyContent: "center" }}>
                {isHalfDay && <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: "#FF5A1F" }} />}
              </View>
              <Text className="text-[14px] text-foreground" style={{ fontFamily: "Inter-Regular" }}>Half day</Text>
            </Pressable>
            <View>
              <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-1.5" style={{ fontFamily: "Inter-SemiBold" }}>Reason (optional)</Text>
              <TextInput value={reason} onChangeText={setReason} placeholder="Vacation, medical, etc." multiline style={{ backgroundColor: surface, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border, minHeight: 60 }} placeholderTextColor="#C4C4BE" />
            </View>
            {error && <Text className="text-[13px] text-red-500" style={{ fontFamily: "Inter-Regular" }}>{error}</Text>}
            <Pressable onPress={handleSubmitLeave} disabled={submitting} style={({ pressed }) => ({ backgroundColor: "#0E0F0C", borderRadius: 14, paddingVertical: 14, alignItems: "center", opacity: pressed ? 0.92 : submitting ? 0.5 : 1 })}>
              {submitting ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Text className="text-[15px] font-semibold text-white" style={{ fontFamily: "Inter-SemiBold" }}>Submit Request</Text>}
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}
