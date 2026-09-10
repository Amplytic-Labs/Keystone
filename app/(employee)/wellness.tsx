import React from "react";
import { View, Text, FlatList, Pressable, ActivityIndicator, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { Query, ID, Permission, Role } from "react-native-appwrite";
import { selfPermission } from "@/lib/appwrite-helpers";

const MOOD_OPTIONS = [
  { score: 5, emoji: "😄", label: "Great", color: "#22C55E" },
  { score: 4, emoji: "🙂", label: "Good", color: "#84CC16" },
  { score: 3, emoji: "😐", label: "Okay", color: "#F59E0B" },
  { score: 2, emoji: "😕", label: "Low", color: "#F97316" },
  { score: 1, emoji: "😔", label: "Rough", color: "#EF4444" },
];

export default function WellnessScreen() {
  const insets = useSafeAreaInsets();
  const { user, profile, membershipId } = useSession();
  const [foreground, muted, surface, background] = useThemeColor(["foreground", "muted", "surface", "background"]);
  const companyId = profile?.company_id || "";
  const userId = user?.$id || "";
  const [selectedMood, setSelectedMood] = React.useState<number | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  // Mood check-ins are append-only; TTL bumped from 30s to 1h
  const { data: checkinsRaw, refetch: refetchCheckins } = useCachedQuery("mood_checkins", [Query.equal("company_id", companyId), Query.equal("user_id", userId), Query.orderDesc("created_at"), Query.limit(30)], { ttlMs: 60 * 60_000, limit: 30 });
  const checkins = (checkinsRaw || []) as any[];
  const weekCheckins = checkins.filter((c) => new Date(c.created_at) >= new Date(Date.now() - 7 * 86400000));
  const avgScore = weekCheckins.length > 0 ? Math.round((weekCheckins.reduce((s, c) => s + c.mood_score, 0) / weekCheckins.length) * 10) / 10 : 0;
  const todayCheckin = checkins.find((c) => { const d = new Date(c.created_at); const now = new Date(); return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate(); });

  const handleSubmit = async () => {
    if (selectedMood === null) return;
    setSubmitting(true);
    try {
      const moodOpt = MOOD_OPTIONS.find((m) => m.score === selectedMood);
      await tablesDB.createRow({ databaseId: DATABASE_ID, tableId: "mood_checkins", rowId: ID.unique(), data: { company_id: companyId, user_id: userId, mood_score: selectedMood, mood_label: moodOpt?.label || "—", note: null, created_at: new Date().toISOString() }, permissions: [...selfPermission("read", membershipId, userId), ...selfPermission("update", membershipId, userId), ...selfPermission("delete", membershipId, userId)] });
      await refetchCheckins();
      setSelectedMood(null);
    } catch (err: any) { Alert.alert("Error", err.message || "Failed to save mood check-in."); }
    setSubmitting(false);
  };

  const Body = (
    <View>
      <View style={{ marginHorizontal: 20, marginTop: 16 }}>
        <View style={{ backgroundColor: surface, borderRadius: 24, padding: 20, gap: 16, alignItems: "center" }}>
          <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 17, color: foreground }}>How are you feeling?</Text>
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted }}>{todayCheckin ? "You've checked in today." : "Tap your mood to check in."}</Text>
          <View style={{ flexDirection: "row", justifyContent: "center", gap: 12 }}>
            {MOOD_OPTIONS.map((opt) => {
              const isSelected = selectedMood === opt.score;
              return (
                <Pressable key={opt.score} onPress={() => !todayCheckin && setSelectedMood(opt.score)} disabled={!!todayCheckin} style={({ pressed }) => ({ opacity: pressed ? 0.8 : todayCheckin ? 0.5 : 1 })}>
                  <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: isSelected ? opt.color : "transparent", borderWidth: isSelected ? 0 : 2, borderColor: "#EBE8E0", alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ fontSize: 24 }}>{opt.emoji}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
          {!todayCheckin && selectedMood !== null && (
            <Pressable onPress={handleSubmit} disabled={submitting} style={({ pressed }) => ({ opacity: pressed ? 0.9 : submitting ? 0.5 : 1, backgroundColor: "#FF5A1F", borderRadius: 14, paddingVertical: 12, paddingHorizontal: 24 })}>
              <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FFFFFF" }}>{submitting ? "Saving..." : "Submit"}</Text>
            </Pressable>
          )}
        </View>
      </View>
      <View style={{ marginHorizontal: 20, marginTop: 16 }}>
        <View style={{ backgroundColor: surface, borderRadius: 20, padding: 16, flexDirection: "row", alignItems: "center", gap: 12 }}>
          <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: "rgba(255,90,31,0.1)", alignItems: "center", justifyContent: "center" }}><Text style={{ fontSize: 22 }}>🔥</Text></View>
          <View>
            <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 20, color: foreground }}>{weekCheckins.length} check-ins</Text>
            <Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: muted }}>This week · avg {avgScore}/5</Text>
          </View>
        </View>
      </View>
      {checkins.length > 0 && (
        <View style={{ marginHorizontal: 20, marginTop: 16 }}>
          <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 16, color: foreground, marginBottom: 10 }}>Recent Check-ins</Text>
          <View style={{ backgroundColor: surface, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 4 }}>
            {checkins.slice(0, 7).map((c) => {
              const opt = MOOD_OPTIONS.find((m) => m.score === c.mood_score);
              return (
                <View key={c.$id} style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#EBE8E0" }}>
                  <Text style={{ fontSize: 20 }}>{opt?.emoji || "😐"}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground }}>{c.mood_label || opt?.label || "—"}</Text>
                    <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted }}>{new Date(c.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList data={[1]} keyExtractor={() => "body"} renderItem={() => Body} ListHeaderComponent={<View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 }}><Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 24, color: foreground }}>Wellness</Text><Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, marginTop: 2 }}>Mood check-ins & wellbeing</Text></View>} contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false} />
      </View>
    </View>
  );
}
