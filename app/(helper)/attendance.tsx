import React from "react";
import { View, Text, FlatList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import { useSession } from "@/components/common/SessionProvider";
import { useCachedQuery } from "@/lib/local-cache/hooks";
import { Query } from "react-native-appwrite";

export default function AttendanceScreen() {
  const insets = useSafeAreaInsets();
  const { user, profile } = useSession();
  const [foreground, muted, surface, background] = useThemeColor(["foreground", "muted", "surface", "background"]);
  const companyId = profile?.company_id || "";
  const userId = user?.$id || "";
  // Use LOCAL date (not UTC) for today — previously used toISOString()
  // which converts to UTC, causing the date to be off by 1 day in
  // timezones behind UTC (e.g. US Pacific: 10pm local → next day in UTC).
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  // Attendance records are append-only; TTL bumped from 30s to 5min
  const { data: recordsRaw, refetch, isLoading } = useCachedQuery("attendance_records", [Query.equal("company_id", companyId), Query.equal("user_id", userId), Query.greaterThanEqual("date", monthStart), Query.orderDesc("date"), Query.limit(31)], { ttlMs: 5 * 60_000, limit: 31 });
  const records = (recordsRaw || []) as any[];
  const todayRecord = records.find((r) => r.date.split("T")[0] === today);
  const rate = records.length > 0 ? Math.round(records.filter((r) => r.status === "present" || r.status === "late").length / records.length * 100) : 0;
  const hours = records.reduce((s, r) => s + (r.work_hours || 0), 0);
  const late = records.filter((r) => r.is_late).length;

  const statusColor = (s: string) => s === "present" ? "#22C55E" : s === "late" ? "#F59E0B" : s === "absent" ? "#EF4444" : "#8A8A82";
  const formatTime = (iso: string | null) => iso ? new Date(iso).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }) : "—";

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList data={records} keyExtractor={(item) => item.$id} renderItem={({ item }) => (
          <View style={{ paddingHorizontal: 20 }}>
            <View style={{ backgroundColor: surface, borderRadius: 14, padding: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
              <View><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground }}>{new Date(item.date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</Text><Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted }}>{formatTime(item.check_in_time)} – {formatTime(item.check_out_time)}</Text></View>
              <View style={{ alignItems: "flex-end" }}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: statusColor(item.status) }}>{item.is_late ? "Late" : item.status}</Text><Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted }}>{(item.work_hours || 0).toFixed(1)}h</Text></View>
            </View>
          </View>
        )} ListHeaderComponent={
          <View>
            <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 }}><Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 24, color: foreground }}>Attendance</Text><Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, marginTop: 2 }}>{new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}</Text></View>
            <View style={{ paddingHorizontal: 20, marginTop: 8, flexDirection: "row", gap: 10 }}>
              {[{ label: "Rate", value: `${rate}%`, color: "#FF5A1F" }, { label: "Hours", value: `${hours.toFixed(0)}h`, color: "#6366F1" }, { label: "Late", value: String(late), color: "#F59E0B" }, { label: "Days", value: String(records.length), color: "#22C55E" }].map((s) => <View key={s.label} style={{ flex: 1, backgroundColor: surface, borderRadius: 14, padding: 12, alignItems: "center", gap: 4 }}><Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 18, color: s.color }}>{s.value}</Text><Text style={{ fontFamily: "Inter-Regular", fontSize: 10, color: muted, textTransform: "uppercase" }}>{s.label}</Text></View>)}
            </View>
            <View style={{ marginHorizontal: 20, marginTop: 16, marginBottom: 8 }}>
              <View style={{ backgroundColor: surface, borderRadius: 16, padding: 14, gap: 8 }}>
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: foreground }}>Today</Text>
                {todayRecord ? <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <View><Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted }}>Check in</Text><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground }}>{formatTime(todayRecord.check_in_time)}</Text></View>
                  <View><Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted }}>Check out</Text><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground }}>{formatTime(todayRecord.check_out_time)}</Text></View>
                  <View><Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted }}>Status</Text><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: todayRecord.is_late ? "#F59E0B" : "#22C55E" }}>{todayRecord.is_late ? "Late" : "On time"}</Text></View>
                  <View><Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted }}>Hours</Text><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground }}>{(todayRecord.work_hours || 0).toFixed(1)}h</Text></View>
                </View> : <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, paddingVertical: 8, textAlign: "center" }}>Not checked in today.</Text>}
              </View>
            </View>
            <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}><Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 16, color: foreground }}>History</Text></View>
          </View>
        } ListEmptyComponent={<View style={{ paddingHorizontal: 20, paddingVertical: 24, alignItems: "center" }}><Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted }}>No records this month.</Text></View>} onRefresh={refetch} refreshing={isLoading} contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false} />
      </View>
    </View>
  );
}
