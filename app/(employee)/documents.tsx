import React from "react";
import { View, Text, FlatList, ActivityIndicator, Alert, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, storage, DATABASE_ID } from "@/components/common/SessionProvider";
import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { Query, ID, Permission, Role } from "react-native-appwrite";
import { teamPermission, teamAllRoles, teamAdminRoles, selfPermission } from "@/lib/appwrite-helpers";
import { File, Paths } from "expo-file-system";

export default function DocumentsScreen() {
  const insets = useSafeAreaInsets();
  const { user, profile, company, membershipId } = useSession();
  const [foreground, muted, surface, background] = useThemeColor(["foreground", "muted", "surface", "background"]);
  const companyId = profile?.company_id || "";
  const userId = user?.$id || "";

  const { data: docsRaw, isLoading, hasMore, loadMore, refetch } = useCachedQuery("documents", [Query.equal("company_id", companyId), Query.equal("user_id", userId), Query.orderDesc("created_at"), Query.limit(25)], { ttlMs: 30_000, limit: 25 });
  const documents = (docsRaw || []) as any[];

  const handleUpload = async () => {
    try {
      const result = await File.pickFileAsync({ mimeTypes: ["application/pdf", "image/*"] });
      if (result.canceled || !result.result) return;
      const f = result.result;
      const uploaded = await storage.createFile({ bucketId: "employee-documents", fileId: ID.unique(), file: { name: f.name, type: "application/octet-stream", size: 0, uri: f.uri }, permissions: [...selfPermission("read", membershipId, userId), ...teamPermission("read", companyId, teamAllRoles())] });
      await tablesDB.createRow({ databaseId: DATABASE_ID, tableId: "documents", rowId: ID.unique(), data: { company_id: companyId, user_id: userId, name: f.name, document_type: "other", file_id: uploaded.$id, mime_type: f.type || "application/octet-stream", size_bytes: f.size || 0, status: "pending_verification", uploaded_by: userId, created_at: new Date().toISOString() }, permissions: [...selfPermission("read", membershipId, userId), ...teamPermission("read", companyId, teamAllRoles()), ...selfPermission("update", membershipId, userId), ...selfPermission("delete", membershipId, userId), ...teamPermission("delete", companyId, teamAdminRoles())] });
      await refetch();
    } catch (err: any) { Alert.alert("Upload failed", err.message); }
  };

  const handleDelete = (doc: any) => Alert.alert("Delete", `Delete "${doc.name}"?`, [{ text: "Cancel", style: "cancel" }, { text: "Delete", style: "destructive", onPress: async () => { try { if (doc.file_id) { try { await storage.deleteFile({ bucketId: "employee-documents", fileId: doc.file_id }); } catch {} } await tablesDB.deleteRow({ databaseId: DATABASE_ID, tableId: "documents", rowId: doc.$id }); await refetch(); } catch (err: any) { Alert.alert("Error", err.message); } } }]);

  const formatSize = (bytes: number) => { if (!bytes) return "—"; const k = 1024; const i = Math.floor(Math.log(bytes) / Math.log(k)); return `${(bytes / Math.pow(k, i)).toFixed(1)} ${["B", "KB", "MB"][i]}`; };
  const docTypeIcon = (type: string) => { if (type === "contract") return "file-text"; if (type === "certificate") return "award"; if (type === "id_verification") return "shield"; return "file"; };

  const Body = (
    <View>
      {isLoading && documents.length === 0 ? <View style={{ paddingVertical: 32, alignItems: "center" }}><ActivityIndicator color="#FF5A1F" size="large" /></View> : null}
      {documents.length === 0 && !isLoading ? <View style={{ paddingHorizontal: 20, paddingVertical: 32, alignItems: "center" }}><Text style={{ fontFamily: "Inter-Regular", fontSize: 14, color: muted }}>No documents yet. Tap Upload to add one.</Text></View> : null}
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList data={documents} keyExtractor={(item) => item.$id} renderItem={({ item }) => (
          <View style={{ paddingHorizontal: 20 }}>
            <Pressable onPress={() => handleDelete(item)} style={({ pressed }) => ({ opacity: pressed ? 0.95 : 1 })}>
              <View style={{ backgroundColor: surface, borderRadius: 16, padding: 14, gap: 10 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: "#F4F2EC", alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ fontSize: 18 }}>📄</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: foreground }} numberOfLines={1}>{item.name}</Text>
                    <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted }}>{item.document_type} · {formatSize(item.size_bytes)} · {item.status}</Text>
                  </View>
                </View>
              </View>
            </Pressable>
          </View>
        )} ItemSeparatorComponent={() => <View style={{ height: 10 }} />} ListHeaderComponent={
          <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <View><Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 24, color: foreground }}>Documents</Text><Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, marginTop: 2 }}>{documents.length} document{documents.length === 1 ? "" : "s"}</Text></View>
            <Pressable onPress={handleUpload} style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1, backgroundColor: "#FF5A1F", borderRadius: 14, paddingVertical: 10, paddingHorizontal: 16 })}>
              <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: "#FFFFFF" }}>Upload</Text>
            </Pressable>
          </View>
        } ListFooterComponent={
          hasMore ? (
            <Pressable onPress={loadMore} style={{ alignItems: "center", paddingVertical: 16 }}>
              <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FF5A1F" }}>Load More</Text>
            </Pressable>
          ) : null
        } onRefresh={refetch} refreshing={isLoading} contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false} />
      </View>
    </View>
  );
}
