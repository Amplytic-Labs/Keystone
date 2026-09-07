import React, { useState } from "react";
import { View, Text, Pressable, FlatList, ActivityIndicator, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { getDb } from "@/lib/local-cache/db";
import { Query } from "react-native-appwrite";

const StyledFeather = withUniwind(Feather);

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "company_update", label: "Company" },
  { id: "event", label: "Events" },
  { id: "holiday", label: "Holidays" },
  { id: "achievement", label: "Recognition" },
  { id: "urgent", label: "Urgent" },
];

export default function AnnouncementsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, profile, isHR, isAdministrator, isOwner } = useSession();
  const [accent, background, foreground, muted, surface, border] = useThemeColor(["accent", "background", "foreground", "muted", "surface", "border"]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [localPinnedIds, setLocalPinnedIds] = useState<string[]>([]);
  const [cursor, setCursor] = useState<string | undefined>(undefined);
  const [allAnnouncements, setAllAnnouncements] = useState<any[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);

  const companyId = profile?.company_id || "";
  const canPinGlobally = isHR || isAdministrator || isOwner;

  // ─── Pinned announcements (global, carousel) ──────────────
  const pinnedQueries: any[] = [
    Query.equal("company_id", companyId),
    Query.equal("is_pinned", true),
    Query.orderDesc("pinned_at"),
    Query.limit(10),
  ];
  const { data: pinnedAnnouncements } = useCachedQuery("announcements", pinnedQueries, { ttlMs: 5 * 60_000, limit: 10 });

  // ─── Regular announcements (paginated, cursor) ────────────
  const listQueries: any[] = [
    Query.equal("company_id", companyId),
    Query.equal("is_pinned", false),
    ...(activeCategory !== "all" ? [Query.equal("category", activeCategory)] : []),
    Query.orderDesc("created_at"),
  ];
  const { data: pageData, isLoading, hasMore, loadMore } = useCachedQuery("announcements", listQueries, { ttlMs: 5 * 60_000, limit: 25, cursor });

  React.useEffect(() => {
    if (pageData && pageData.length > 0) {
      if (cursor) {
        setAllAnnouncements((prev) => [...prev, ...pageData]);
      } else {
        setAllAnnouncements(pageData);
      }
    }
  }, [pageData, cursor]);

  // ─── Load local pinned IDs ────────────────────────────────
  React.useEffect(() => {
    async function loadLocalPins() {
      try {
        const db = await getDb();
        const result = await db.getAllAsync<{ announcement_id: string }>(
          "SELECT announcement_id FROM local_pinned_announcements WHERE user_id = ?",
          [user?.$id || ""]
        );
        setLocalPinnedIds(result.map((r) => r.announcement_id));
      } catch {}
    }
    loadLocalPins();
  }, [user?.$id]);

  const toggleLocalPin = async (announcementId: string) => {
    const db = await getDb();
    const isPinned = localPinnedIds.includes(announcementId);
    if (isPinned) {
      await db.runAsync("DELETE FROM local_pinned_announcements WHERE user_id = ? AND announcement_id = ?", [user?.$id || "", announcementId]);
      setLocalPinnedIds((prev) => prev.filter((id) => id !== announcementId));
    } else {
      await db.runAsync("INSERT OR IGNORE INTO local_pinned_announcements (user_id, announcement_id, pinned_at) VALUES (?, ?, ?)", [user?.$id || "", announcementId, Date.now()]);
      setLocalPinnedIds((prev) => [...prev, announcementId]);
    }
  };

  const toggleGlobalPin = async (announcementId: string, currentlyPinned: boolean) => {
    try {
      await tablesDB.updateRow({
        databaseId: DATABASE_ID, tableId: "announcements", rowId: announcementId,
        data: {
          is_pinned: !currentlyPinned,
          pinned_at: !currentlyPinned ? new Date().toISOString() : null,
          pinned_by: !currentlyPinned ? user?.$id : null,
        },
      });
      await invalidateCacheForTable("announcements");
    } catch {}
  };

  const renderAnnouncement = (item: any, isPinned: boolean = false) => {
    const isLocallyPinned = localPinnedIds.includes(item.$id);
    return (
      <View key={item.$id} style={{ backgroundColor: surface, borderRadius: 16, padding: 16, marginBottom: 10 }}>
        <View className="flex-row items-center justify-between mb-2">
          <View className="flex-row items-center gap-2">
            {isPinned && (
              <View style={{ backgroundColor: "rgba(255, 90, 31, 0.15)", borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 }}>
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 10, color: "#FF5A1F", textTransform: "uppercase" }}>Pinned</Text>
              </View>
            )}
            <View style={{ backgroundColor: "rgba(107, 114, 128, 0.1)", borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 }}>
              <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 10, color: muted, textTransform: "uppercase" }}>
                {item.category?.replace("_", " ") || "Update"}
              </Text>
            </View>
          </View>
          <View className="flex-row items-center gap-2">
            {/* Local pin (all users) */}
            <Pressable onPress={() => toggleLocalPin(item.$id)} hitSlop={8}>
              <StyledFeather name={isLocallyPinned ? "star" : "star"} size={18} color={isLocallyPinned ? "#FF5A1F" : "#8A8A82"} className={isLocallyPinned ? "text-accent" : "text-muted-foreground"} />
            </Pressable>
            {/* Global pin (HR+ only) */}
            {canPinGlobally && (
              <Pressable onPress={() => toggleGlobalPin(item.$id, item.is_pinned)} hitSlop={8}>
                <StyledFeather name={item.is_pinned ? "bookmark" : "bookmark"} size={18} color={item.is_pinned ? "#FF5A1F" : "#8A8A82"} className={item.is_pinned ? "text-accent" : "text-muted-foreground"} />
              </Pressable>
            )}
          </View>
        </View>
        <Text className="text-[16px] font-bold text-foreground mb-1" style={{ fontFamily: "SpaceGrotesk-Bold" }}>
          {item.title}
        </Text>
        <Text className="text-[14px] text-muted-foreground" style={{ fontFamily: "Inter-Regular", lineHeight: 20 }} numberOfLines={3}>
          {item.body || item.excerpt || ""}
        </Text>
        <Text className="text-[11px] text-muted-foreground mt-2" style={{ fontFamily: "Inter-Regular" }}>
          {new Date(item.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
        </Text>
      </View>
    );
  };

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top }}>
        <FlatList
          data={allAnnouncements}
          keyExtractor={(item) => item.$id}
          renderItem={({ item }) => renderAnnouncement(item)}
          ItemSeparatorComponent={() => <View style={{ height: 4 }} />}
          ListHeaderComponent={
            <View>
              {/* Header */}
              <View className="px-6 pt-4 pb-3 flex-row items-center justify-between">
                <Text className="text-[22px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold", letterSpacing: -0.5 }}>
                  Announcements
                </Text>
                <Pressable onPress={() => router.push("/(settings)/notifications")} hitSlop={8}>
                  <StyledFeather name="bell" size={22} className="text-muted-foreground" />
                </Pressable>
              </View>

              {/* Pinned carousel */}
              {pinnedAnnouncements && pinnedAnnouncements.length > 0 && (
                <View className="mb-3">
                  <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.6px] px-6 mb-2" style={{ fontFamily: "Inter-SemiBold" }}>
                    📌 Pinned
                  </Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 24, gap: 12 }}>
                    {pinnedAnnouncements.map((item: any) => (
                      <View key={item.$id} style={{ width: 280, backgroundColor: surface, borderRadius: 16, padding: 16 }}>
                        <Text className="text-[14px] font-bold text-foreground mb-1" style={{ fontFamily: "SpaceGrotesk-Bold" }} numberOfLines={2}>
                          {item.title}
                        </Text>
                        <Text className="text-[13px] text-muted-foreground" style={{ fontFamily: "Inter-Regular", lineHeight: 18 }} numberOfLines={3}>
                          {item.body || item.excerpt || ""}
                        </Text>
                      </View>
                    ))}
                  </ScrollView>
                </View>
              )}

              {/* Category filters */}
              <View className="px-6 mb-3">
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                  {CATEGORIES.map((cat) => (
                    <Pressable
                      key={cat.id}
                      onPress={() => { setActiveCategory(cat.id); setCursor(undefined); setAllAnnouncements([]); }}
                      style={{
                        paddingHorizontal: 14,
                        paddingVertical: 8,
                        borderRadius: 12,
                        backgroundColor: activeCategory === cat.id ? "#FF5A1F" : surface,
                        borderWidth: 1.5,
                        borderColor: activeCategory === cat.id ? "#FF5A1F" : border,
                      }}
                    >
                      <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: activeCategory === cat.id ? "#FFFFFF" : foreground }}>
                        {cat.label}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            </View>
          }
          ListEmptyComponent={
            isLoading ? (
              <View className="items-center py-12">
                <ActivityIndicator color="#FF5A1F" size="large" />
              </View>
            ) : (
              <View className="items-center py-12 px-6">
                <StyledFeather name="bell-off" size={40} className="text-muted-foreground" />
                <Text className="text-[14px] text-muted-foreground mt-3 text-center" style={{ fontFamily: "Inter-Regular" }}>
                  No announcements yet.{"\n"}Check back later for company updates.
                </Text>
              </View>
            )
          }
          ListFooterComponent={
            hasMore ? (
              <Pressable
                onPress={() => { if (allAnnouncements.length > 0) setCursor(allAnnouncements[allAnnouncements.length - 1].$id); }}
                style={{ alignItems: "center", paddingVertical: 16 }}
              >
                <Text className="text-[14px] text-accent" style={{ fontFamily: "Inter-SemiBold" }}>Load More</Text>
              </Pressable>
            ) : null
          }
          contentContainerStyle={{ paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
}
