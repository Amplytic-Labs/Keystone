import React from "react";
import { View, Text, FlatList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import { useSession } from "@/components/common/SessionProvider";
import { useCachedQuery } from "@/lib/local-cache/hooks";
import { Query } from "react-native-appwrite";

export default function TimeOffScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, profile } = useSession();
  const [foreground, muted, surface, background] = useThemeColor(["foreground", "muted", "surface", "background"]);
  const companyId = profile?.company_id || "";
  const userId = user?.$id || "";
  const currentYear = new Date().getFullYear();
  const today = new Date().toISOString();

  const { data: balancesRaw, refetch: refetchBal } = useCachedQuery("leave_balances", [Query.equal("company_id", companyId), Query.equal("user_id", userId), Query.equal("year", currentYear), Query.limit(20)], { ttlMs: 5 * 60_000, limit: 20 });
  const balances = (balancesRaw || []) as any[];

  const { data: leaveTypesRaw } = useCachedQuery("leave_types", [Query.equal("company_id", companyId), Query.limit(20)], { ttlMs: 24 * 60 * 60_000, limit: 25 });
  const leaveTypes = (leaveTypesRaw || []) as any[];

  const { data: eventsRaw } = useCachedQuery("calendar_events", [Query.equal("company_id", companyId), Query.greaterThanEqual("end_date", today), Query.orderAsc("start_date"), Query.limit(20)], { ttlMs: 5 * 60_000, limit: 20 });
  const events = ((eventsRaw || []) as any[]).filter((e) => e.user_id !== userId); // Exclude self from "Team Away"

  const { data: holidaysRaw } = useCachedQuery("holidays", [Query.equal("company_id", companyId), Query.greaterThanEqual("date", today), Query.orderAsc("date"), Query.limit(10)], { ttlMs: 24 * 60 * 60_000, limit: 10 });
  const holidays = (holidaysRaw || []) as any[];

  const totalRemaining = balances.reduce((s, b) => s + ((b.allocated_days || 0) + (b.carry_forward_days || 0) - (b.used_days || 0)), 0);

  const Body = (
    <View>
      <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
        <View style={{ backgroundColor: "#0E0F0C", borderRadius: 20, padding: 20, alignItems: "center", gap: 8 }}>
          <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 11, color: "rgba(255,255,255,0.6)", textTransform: "uppercase" }}>Total Leave Remaining</Text>
          <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 36, color: "#FFFFFF" }}>{totalRemaining.toFixed(1)}</Text>
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: "rgba(255,255,255,0.5)" }}>days in {currentYear}</Text>
        </View>
      </View>

      <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
        <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 17, color: foreground, marginBottom: 10 }}>Balances</Text>
        {balances.length === 0 ? <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, paddingVertical: 16, textAlign: "center" }}>No leave balances allocated.</Text> : (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {balances.map((b) => {
              const lt = leaveTypes.find((l) => l.$id === b.leave_type_id);
              const remaining = (b.allocated_days || 0) + (b.carry_forward_days || 0) - (b.used_days || 0);
              const color = lt?.color || "#FF5A1F";
              return (
                <View key={b.$id} style={{ width: "47%", flexGrow: 1, backgroundColor: surface, borderRadius: 14, padding: 12, gap: 4 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
                    <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: foreground }} numberOfLines={1}>{lt?.name || "Leave"}</Text>
                  </View>
                  <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 18, color: remaining < 0 ? "#EF4444" : foreground }}>{remaining.toFixed(1)}d</Text>
                  <Text style={{ fontFamily: "Inter-Regular", fontSize: 10, color: muted }}>{(b.used_days || 0).toFixed(1)} of {((b.allocated_days || 0) + (b.carry_forward_days || 0)).toFixed(1)} used</Text>
                </View>
              );
            })}
          </View>
        )}
      </View>

      <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
        <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 17, color: foreground, marginBottom: 10 }}>Team Away</Text>
        {events.length === 0 ? <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, paddingVertical: 16, textAlign: "center" }}>No teammates away.</Text> : (
          <View style={{ backgroundColor: surface, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 4 }}>
            {events.slice(0, 5).map((e) => (
              <View key={e.$id} style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 8 }}>
                <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: "#FF5A1F", alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 10, color: "#FFFFFF" }}>{(e.user_name || "?").split(" ").map((p: string) => p[0]).join("").slice(0, 2).toUpperCase()}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: foreground }} numberOfLines={1}>{e.user_name}</Text>
                  <Text style={{ fontFamily: "Inter-Regular", fontSize: 10, color: muted }}>{e.leave_type} · {new Date(e.start_date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>

      <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
        <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 17, color: foreground, marginBottom: 10 }}>Upcoming Holidays</Text>
        {holidays.length === 0 ? <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, paddingVertical: 16, textAlign: "center" }}>No upcoming holidays.</Text> : (
          <View style={{ backgroundColor: surface, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 4 }}>
            {holidays.map((h) => (
              <View key={h.$id} style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#EBE8E0" }}>
                <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: "rgba(34,197,94,0.12)", alignItems: "center", justifyContent: "center" }}><Text style={{ fontSize: 14 }}>🎉</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground }}>{h.name}</Text>
                  <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted }}>{new Date(h.date).toLocaleDateString("en-US", { month: "long", day: "numeric" })}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList data={[1]} keyExtractor={() => "body"} renderItem={() => Body} ListHeaderComponent={
          <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <View><Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 24, color: foreground }}>Time Off</Text><Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, marginTop: 2 }}>Your leave balances & history</Text></View>
            <Pressable onPress={() => router.push("/(tabs)/calendar?tab=myleave")} style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1, backgroundColor: "#FF5A1F", borderRadius: 14, paddingVertical: 10, paddingHorizontal: 16 })}>
              <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: "#FFFFFF" }}>Apply</Text>
            </Pressable>
          </View>
        } contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false} />
      </View>
    </View>
  );
}

import { Pressable } from "react-native";
