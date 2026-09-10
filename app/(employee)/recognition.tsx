import React from "react";
import { View, Text, FlatList, Pressable, ScrollView, ActivityIndicator, Alert, TextInput } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { Query, ID, Permission, Role } from "react-native-appwrite";
import { teamPermission, teamAllRoles } from "@/lib/appwrite-helpers";
import { DetachedBottomSheet } from "@/components/ui/DetachedBottomSheet";

const REC_TYPES = [
  { id: "star", label: "Star Performer", emoji: "⭐", color: "#F59E0B", points: 50 },
  { id: "go-getter", label: "Go Getter", emoji: "🚀", color: "#6366F1", points: 30 },
  { id: "team-hero", label: "Team Hero", emoji: "🦸", color: "#FF5A1F", points: 40 },
  { id: "problem-solver", label: "Problem Solver", emoji: "🧩", color: "#10B981", points: 35 },
  { id: "culture-champion", label: "Culture Champion", emoji: "🏆", color: "#EC4899", points: 45 },
];

function computeInitials(name: string) { const parts = name.trim().split(/\s+/); if (parts.length === 0) return "?"; if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase(); return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase(); }
function timeAgo(iso: string) { const diff = Date.now() - new Date(iso).getTime(); const mins = Math.floor(diff / 60000); if (mins < 60) return `${mins}m ago`; const hrs = Math.floor(mins / 60); if (hrs < 24) return `${hrs}h ago`; return `${Math.floor(hrs / 24)}d ago`; }

export default function RecognitionScreen() {
  const insets = useSafeAreaInsets();
  const { user, profile } = useSession();
  const [foreground, muted, surface, background] = useThemeColor(["foreground", "muted", "surface", "background"]);
  const companyId = profile?.company_id || "";
  const userId = user?.$id || "";
  const [activeTab, setActiveTab] = React.useState("feed");
  const [showGive, setShowGive] = React.useState(false);

  // Recognitions are append-only; TTL bumped from 30s to 1h
  const { data: recsRaw, isLoading, hasMore, loadMore, refetch: refetchRecs } = useCachedQuery("recognitions", [Query.equal("company_id", companyId), Query.orderDesc("created_at"), Query.limit(25)], { ttlMs: 60 * 60_000, limit: 25 });
  const recognitions = (recsRaw || []) as any[];

  // Picker list: active employees for GiveRecognitionSheet.
  // Raised from limit 25 -> 100 so users can give recognition to
  // employees beyond row 25 alphabetically. Matches offboarding pattern.
  // (Since `users` is now in REFERENCE_TABLES, ttlMs defaults to 24h.)
  const { data: usersRaw } = useCachedQuery("users", [Query.equal("company_id", companyId), Query.equal("employment_status", "active"), Query.orderAsc("full_name"), Query.limit(100)], { limit: 100 });
  const users = (usersRaw || []) as any[];
  const userById = (id: string) => users.find((u) => u.$id === id) || null;

  // NOTE: these stats are computed from the first 25 recognition rows
  // (the current page). They are approximate, not exact totals. For exact
  // totals, a server-side aggregation endpoint would be needed.
  const myPoints = recognitions.filter((r) => r.to_user_id === userId).reduce((s, r) => s + (r.points || 0), 0);
  const myReceived = recognitions.filter((r) => r.to_user_id === userId).length;
  const myGiven = recognitions.filter((r) => r.from_user_id === userId).length;

  const leaderboard = React.useMemo(() => {
    const byUser = new Map<string, { points: number; count: number }>();
    for (const r of recognitions) { const e = byUser.get(r.to_user_id) || { points: 0, count: 0 }; e.points += r.points || 0; e.count += 1; byUser.set(r.to_user_id, e); }
    return Array.from(byUser.entries()).map(([id, stats]) => ({ user: userById(id), ...stats })).filter((e) => e.user).sort((a, b) => b.points - a.points).slice(0, 10);
  }, [recognitions, users]);

  const stats = [{ label: "Points", value: String(myPoints), color: "#FF5A1F" }, { label: "Received", value: String(myReceived), color: "#6366F1" }, { label: "Given", value: String(myGiven), color: "#22C55E" }];

  const Body = activeTab === "feed" ? (
    <View style={{ paddingHorizontal: 20, gap: 12 }}>
      {recognitions.length === 0 ? <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, paddingVertical: 24, textAlign: "center" }}>No recognitions yet. Be the first!</Text> : recognitions.map((r) => {
        const from = userById(r.from_user_id);
        const to = userById(r.to_user_id);
        const tc = REC_TYPES.find((t) => t.id === r.type) || REC_TYPES[0];
        return (
          <View key={r.$id} style={{ backgroundColor: surface, borderRadius: 16, padding: 14, gap: 10 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: tc.color, alignItems: "center", justifyContent: "center" }}><Text style={{ fontSize: 16 }}>{tc.emoji}</Text></View>
              <View style={{ flex: 1 }}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground }}>{from?.full_name || "Someone"} → {to?.full_name || "Colleague"}</Text><Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted }}>{tc.label} · {timeAgo(r.created_at)}</Text></View>
              <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 14, color: tc.color }}>+{r.points}</Text>
            </View>
            {r.message ? <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: foreground, lineHeight: 18 }}>{r.message}</Text> : null}
          </View>
        );
      })}
    </View>
  ) : (
    <View style={{ paddingHorizontal: 20, gap: 10 }}>
      {leaderboard.length === 0 ? <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, paddingVertical: 24, textAlign: "center" }}>No leaderboard data yet.</Text> : leaderboard.map((entry, i) => (
        <View key={entry.user.$id} style={{ flexDirection: "row", alignItems: "center", gap: 10, padding: 12, backgroundColor: surface, borderRadius: 14 }}>
          <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 18, color: i < 3 ? "#FF5A1F" : "#8A8A82", width: 28 }}>{i + 1}</Text>
          <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: "#FF5A1F", alignItems: "center", justifyContent: "center" }}><Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 12, color: "#FFFFFF" }}>{computeInitials(entry.user.full_name)}</Text></View>
          <View style={{ flex: 1 }}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground }}>{entry.user.full_name}</Text><Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted }}>{entry.count} recognition{entry.count === 1 ? "" : "s"}</Text></View>
          <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 16, color: "#FF5A1F" }}>{entry.points}</Text>
        </View>
      ))}
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList data={[1]} keyExtractor={() => "body"} renderItem={() => Body} ListHeaderComponent={
          <View>
            <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 }}><Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 24, color: foreground }}>Recognition</Text><Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, marginTop: 2 }}>Peer recognition & rewards</Text></View>
            <View style={{ paddingHorizontal: 20, marginTop: 8, flexDirection: "row", gap: 10 }}>{stats.map((s) => <View key={s.label} style={{ flex: 1, backgroundColor: surface, borderRadius: 14, padding: 12, alignItems: "center", gap: 4 }}><Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 20, color: s.color }}>{s.value}</Text><Text style={{ fontFamily: "Inter-Regular", fontSize: 10, color: muted, textTransform: "uppercase" }}>{s.label}</Text></View>)}</View>
            <View style={{ paddingHorizontal: 20, paddingBottom: 16 }}>
              <View style={{ flexDirection: "row", backgroundColor: surface, borderRadius: 14, padding: 4, gap: 4 }}>
                {[{ id: "feed", label: "Feed" }, { id: "leaderboard", label: "Leaderboard" }].map((tab) => { const isActive = activeTab === tab.id; return (<Pressable key={tab.id} onPress={() => setActiveTab(tab.id)} style={{ flex: 1, opacity: 0.85 }}><View style={{ height: 40, borderRadius: 10, backgroundColor: isActive ? "#0E0F0C" : "transparent", alignItems: "center", justifyContent: "center" }}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: isActive ? "#FFFFFF" : "#8A8A82" }}>{tab.label}</Text></View></Pressable>); })}
              </View>
            </View>
          </View>
        } ListFooterComponent={hasMore ? <Pressable onPress={loadMore} style={{ alignItems: "center", paddingVertical: 16 }}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FF5A1F" }}>Load More</Text></Pressable> : null} onRefresh={refetchRecs} refreshing={isLoading} contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false} />
        <View style={{ position: "absolute", bottom: insets.bottom + 20, right: 20 }}>
          <Pressable onPress={() => setShowGive(true)} style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1, width: 56, height: 56, borderRadius: 28, backgroundColor: "#FF5A1F", alignItems: "center", justifyContent: "center" })}>
            <Text style={{ fontSize: 24, color: "#FFFFFF" }}>+</Text>
          </Pressable>
        </View>
      </View>
      <GiveRecognitionSheet isOpen={showGive} onOpenChange={setShowGive} users={users.filter((u) => u.$id !== userId)} companyId={companyId} fromUserId={userId} />
    </View>
  );
}

function GiveRecognitionSheet({ isOpen, onOpenChange, users, companyId, fromUserId }: { isOpen: boolean; onOpenChange: (o: boolean) => void; users: any[]; companyId: string; fromUserId: string }) {
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");
  const [selectedUserId, setSelectedUserId] = React.useState("");
  const [selectedType, setSelectedType] = React.useState("star");
  const [message, setMessage] = React.useState("");
  const [query, setQuery] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  React.useEffect(() => { if (!isOpen) { setSelectedUserId(""); setSelectedType("star"); setMessage(""); setQuery(""); } }, [isOpen]);
  const filtered = query.trim() ? users.filter((u) => u.full_name.toLowerCase().includes(query.trim().toLowerCase())) : users;
  const tc = REC_TYPES.find((t) => t.id === selectedType) || REC_TYPES[0];
  const handleSubmit = async () => {
    if (!selectedUserId) { Alert.alert("Pick a colleague."); return; }
    setSaving(true);
    try { await tablesDB.createRow({ databaseId: DATABASE_ID, tableId: "recognitions", rowId: ID.unique(), data: { company_id: companyId, from_user_id: fromUserId, to_user_id: selectedUserId, type: selectedType, message: message.trim(), points: tc.points, like_count: 0, liked_by: "[]", created_at: new Date().toISOString() }, permissions: [Permission.read(Role.team(companyId)), ...teamPermission("update", companyId, teamAllRoles())] }); await invalidateCacheForTable("recognitions"); onOpenChange(false); } catch (err: any) { Alert.alert("Error", err.message); }
    setSaving(false);
  };
  const inputStyle = { paddingVertical: 12, paddingHorizontal: 14, borderWidth: 1, borderColor: surfaceSecondary, borderRadius: 12, fontFamily: "Inter-Regular" as const, fontSize: 14, color: foreground, backgroundColor: surface };
  return (
    <DetachedBottomSheet isOpen={isOpen} onOpenChange={onOpenChange}>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 20, color: foreground, marginBottom: 18 }}>Give Recognition</Text>
        <View style={{ gap: 14 }}>
          <View><Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground, marginBottom: 6 }}>Type</Text><View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>{REC_TYPES.map((t) => { const active = selectedType === t.id; return <Pressable key={t.id} onPress={() => setSelectedType(t.id)} style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 16, borderWidth: 1.5, borderColor: active ? t.color : surfaceSecondary, backgroundColor: active ? t.color + "15" : surface })}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: active ? t.color : foreground }}>{t.emoji} {t.label}</Text></Pressable>; })}</View></View>
          <View><Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground, marginBottom: 6 }}>Colleague</Text><TextInput value={query} onChangeText={setQuery} placeholder="Search..." placeholderTextColor="#C4C4BE" style={inputStyle} /><ScrollView style={{ maxHeight: 200 }} showsVerticalScrollIndicator={false}>{filtered.slice(0, 10).map((u) => { const active = selectedUserId === u.$id; return <Pressable key={u.$id} onPress={() => setSelectedUserId(u.$id)} style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1.5, borderColor: active ? "#FF5A1F" : surfaceSecondary, backgroundColor: active ? "rgba(255,90,31,0.08)" : surface, marginBottom: 6, flexDirection: "row", alignItems: "center", gap: 10 })}><View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: "#FF5A1F", alignItems: "center", justifyContent: "center" }}><Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 11, color: "#FFFFFF" }}>{computeInitials(u.full_name)}</Text></View><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground }}>{u.full_name}</Text></Pressable>; })}</ScrollView></View>
          <View><Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground, marginBottom: 6 }}>Message</Text><TextInput value={message} onChangeText={setMessage} placeholder="Write a message..." placeholderTextColor="#C4C4BE" multiline style={[inputStyle, { minHeight: 60, textAlignVertical: "top" }]} /></View>
        </View>
        <Pressable onPress={handleSubmit} disabled={saving || !selectedUserId} style={({ pressed }) => ({ marginTop: 22, paddingVertical: 14, borderRadius: 16, backgroundColor: "#FF5A1F", alignItems: "center", opacity: pressed ? 0.92 : (saving || !selectedUserId) ? 0.5 : 1 })}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 15, color: "#FFFFFF" }}>{saving ? "Sending..." : "Send Recognition"}</Text></Pressable>
      </ScrollView>
    </DetachedBottomSheet>
  );
}
