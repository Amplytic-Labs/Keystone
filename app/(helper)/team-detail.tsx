import React from "react";
import { View, Text, FlatList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import { useSession } from "@/components/common/SessionProvider";
import { useCachedQuery } from "@/lib/local-cache/hooks";
import { LoadMoreFooter } from "@/components/common/LoadMoreFooter";
import { Query } from "react-native-appwrite";

export default function TeamDetailScreen() {
  const insets = useSafeAreaInsets();
  const { user, profile } = useSession();
  const [foreground, muted, surface, background] = useThemeColor(["foreground", "muted", "surface", "background"]);
  const companyId = profile?.company_id || "";
  const userId = user?.$id || "";
  const today = new Date().toISOString();

  // Direct reports: limit raised 25 -> 100 so managers with >25 reports
  // (large teams) see everyone. `users` is in REFERENCE_TABLES so TTL
  // defaults to 24h.
  const { data: membersRaw, refetch: refetchMembers, hasMore, loadMore } = useCachedQuery("users", [Query.equal("company_id", companyId), Query.equal("reports_to", userId), Query.equal("employment_status", "active"), Query.orderAsc("full_name"), Query.limit(100)], { limit: 100 });
  const members = (membersRaw || []) as any[];

  const { data: eventsRaw } = useCachedQuery("calendar_events", [Query.equal("company_id", companyId), Query.greaterThanEqual("end_date", today), Query.orderAsc("start_date"), Query.limit(100)], { limit: 100 });
  const events = ((eventsRaw || []) as any[]).filter((e) => members.some((m) => m.$id === e.user_id));

  const computeInitials = (name: string) => { const parts = name.trim().split(/\s+/); if (parts.length === 0) return "?"; if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase(); return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase(); };

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList data={members} keyExtractor={(item) => item.$id} renderItem={({ item }) => (
          <View style={{ paddingHorizontal: 20 }}>
            <View style={{ backgroundColor: surface, borderRadius: 14, padding: 12, flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: "#FF5A1F", alignItems: "center", justifyContent: "center" }}><Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 12, color: "#FFFFFF" }}>{computeInitials(item.full_name)}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground }}>{item.full_name}</Text>
                <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted }}>{item.job_title || "—"}</Text>
              </View>
              <View style={{ backgroundColor: "rgba(34,197,94,0.1)", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 }}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 10, color: "#22C55E" }}>{item.employment_status}</Text></View>
            </View>
          </View>
        )} ListHeaderComponent={
          <View>
            <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 }}><Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 24, color: foreground }}>My Team</Text><Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, marginTop: 2 }}>{members.length} direct report{members.length === 1 ? "" : "s"}</Text></View>
            <View style={{ paddingHorizontal: 20, marginTop: 8, marginBottom: 16, flexDirection: "row", gap: 10 }}>
              {[{ label: "Members", value: String(members.length), color: "#FF5A1F" }, { label: "On Leave", value: String(events.filter((e) => new Date(e.start_date) <= new Date()).length), color: "#F59E0B" }, { label: "Active", value: String(members.length - events.filter((e) => new Date(e.start_date) <= new Date() && new Date(e.end_date) >= new Date()).length), color: "#22C55E" }].map((s) => <View key={s.label} style={{ flex: 1, backgroundColor: surface, borderRadius: 14, padding: 12, alignItems: "center", gap: 4 }}><Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 20, color: s.color }}>{s.value}</Text><Text style={{ fontFamily: "Inter-Regular", fontSize: 10, color: muted, textTransform: "uppercase" }}>{s.label}</Text></View>)}
            </View>
            {/* Partial-data disclaimer: counts reflect the first 100 loaded
                members. For managers with >100 reports, totals are approximate
                until Load More is tapped. */}
            {hasMore && members.length > 0 && (
              <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted, textAlign: "center", paddingBottom: 8 }}>
                Showing first {members.length} reports — tap Load More for the rest.
              </Text>
            )}
            {events.length > 0 && <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}><Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 16, color: foreground }}>Upcoming Leave</Text></View>}
          </View>
        } ListFooterComponent={<LoadMoreFooter hasMore={hasMore} onLoadMore={loadMore} label="Load More Reports" />} ListEmptyComponent={<View style={{ paddingHorizontal: 20, paddingVertical: 24, alignItems: "center" }}><Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted }}>No direct reports.</Text></View>} onRefresh={refetchMembers} refreshing={false} contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false} />
      </View>
    </View>
  );
}
