import React from "react";
import { View, Text, FlatList, ActivityIndicator, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { Query } from "react-native-appwrite";

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, profile } = useSession();
  const [foreground, muted, surface, background] = useThemeColor(["foreground", "muted", "surface", "background"]);
  const companyId = profile?.company_id || "";
  const userId = user?.$id || "";
  const [activeFilter, setActiveFilter] = React.useState("all");

  const queries: any[] = [Query.equal("company_id", companyId), Query.equal("target_user_id", userId), Query.orderDesc("created_at"), Query.limit(25)];
  if (activeFilter === "unread") queries.push(Query.equal("is_read", false));
  else if (activeFilter === "read") queries.push(Query.equal("is_read", true));

  const { data: notifsRaw, isLoading, hasMore, loadMore, refetch: refetchNotifs } = useCachedQuery("notifications", queries, { ttlMs: 30_000, limit: 25 });
  const notifications = (notifsRaw || []) as any[];
  // NOTE: unreadCount is approximate — computed from the current page (25 rows).
  // For exact count, a server-side aggregation would be needed.
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const handleMarkRead = (notifId: string) => { tablesDB.updateRow({ databaseId: DATABASE_ID, tableId: "notifications", rowId: notifId, data: { is_read: true } }).then(() => refetchNotifs()).catch(() => {}); };
  const handleMarkAllRead = () => { notifications.filter((n) => !n.is_read).forEach((n) => tablesDB.updateRow({ databaseId: DATABASE_ID, tableId: "notifications", rowId: n.$id, data: { is_read: true } }).catch(() => {})); refetchNotifs(); };

  const handleBack = () => { if (router.canGoBack()) router.back(); else router.replace("/"); };

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList data={notifications} keyExtractor={(item) => item.$id} renderItem={({ item }) => (
          <View style={{ paddingHorizontal: 20 }}>
            <Pressable onPress={() => handleMarkRead(item.$id)} style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}>
              <View style={{ backgroundColor: item.is_read ? surface : "#FFF7ED", borderRadius: 14, padding: 14, gap: 6, marginBottom: 8 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  {!item.is_read && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: "#FF5A1F" }} />}
                  <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: foreground, flex: 1 }}>{item.title}</Text>
                  <Text style={{ fontFamily: "Inter-Regular", fontSize: 10, color: muted }}>{new Date(item.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</Text>
                </View>
                <Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: muted }}>{item.body}</Text>
              </View>
            </Pressable>
          </View>
        )} ListHeaderComponent={
          <View>
            <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <View><Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 24, color: foreground }}>Notifications</Text>{unreadCount > 0 && <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, marginTop: 2 }}>{unreadCount} unread</Text>}</View>
              {unreadCount > 0 && <Pressable onPress={handleMarkAllRead} hitSlop={8}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: "#FF5A1F" }}>Mark all read</Text></Pressable>}
            </View>
            <View style={{ paddingHorizontal: 20, paddingBottom: 16 }}>
              <View style={{ flexDirection: "row", backgroundColor: surface, borderRadius: 14, padding: 4, gap: 4 }}>
                {[{ id: "all", label: "All" }, { id: "unread", label: "Unread" }, { id: "read", label: "Read" }].map((tab) => { const isActive = activeFilter === tab.id; return <Pressable key={tab.id} onPress={() => setActiveFilter(tab.id)} style={{ flex: 1, opacity: 0.85 }}><View style={{ height: 40, borderRadius: 10, backgroundColor: isActive ? "#0E0F0C" : "transparent", alignItems: "center", justifyContent: "center" }}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: isActive ? "#FFFFFF" : "#8A8A82" }}>{tab.label}</Text></View></Pressable>; })}
              </View>
            </View>
            {isLoading && notifications.length === 0 ? <View style={{ paddingVertical: 32, alignItems: "center" }}><ActivityIndicator color="#FF5A1F" size="large" /></View> : null}
          </View>
        } ListEmptyComponent={!isLoading ? <View style={{ paddingVertical: 40, paddingHorizontal: 32, alignItems: "center" }}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: foreground, marginBottom: 4 }}>No notifications</Text><Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, textAlign: "center" }}>You're all caught up.</Text></View> : null} ListFooterComponent={
          hasMore ? (
            <Pressable onPress={loadMore} style={{ alignItems: "center", paddingVertical: 16 }}>
              <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FF5A1F" }}>Load More</Text>
            </Pressable>
          ) : null
        } onRefresh={refetchNotifs} refreshing={isLoading} contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false} />
      </View>
    </View>
  );
}
