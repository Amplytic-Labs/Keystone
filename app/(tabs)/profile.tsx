import React, { useState } from "react";
import { View, Text, Pressable, ScrollView, TextInput, ActivityIndicator } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID, account } from "@/components/common/SessionProvider";
import { AppAvatar } from "@/components/common/AppAvatar";
import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { Query } from "react-native-appwrite";

const StyledFeather = withUniwind(Feather);

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { userId: queryUserId } = useLocalSearchParams<{ userId?: string }>();
  const { user, profile, company, isOwner, isAdministrator, isHR, isManager, signOut } = useSession();
  const [foreground, muted, surface, border, accent] = useThemeColor(["foreground", "muted", "surface", "border", "accent"]);

  const isOwnProfile = !queryUserId || queryUserId === user?.$id;
  const targetUserId = isOwnProfile ? user?.$id || "" : queryUserId!;
  const canSeeSensitive = isOwnProfile || isHR || isAdministrator || isOwner;
  const companyId = profile?.company_id || "";

  // ─── Target user's profile ───────────────────────────────
  const { data: targetProfile, isLoading } = useCachedQuery(
    "users",
    [Query.equal("$id", targetUserId), Query.equal("company_id", companyId), Query.limit(1)],
    { ttlMs: 5 * 60_000, limit: 1 }
  );

  // ─── Sensitive data (only if permitted) ───────────────────
  const { data: sensitiveData } = useCachedQuery(
    "users_sensitive",
    [Query.equal("user_id", targetUserId), Query.equal("company_id", companyId), Query.limit(1)],
    { ttlMs: 5 * 60_000, limit: 1, enabled: canSeeSensitive }
  );

  // ─── Target user's profile ───────────────────────────────
  // Do NOT fall back to session profile — that would show YOUR OWN data
  // when viewing another user whose profile query failed.
  const targetUser = (targetProfile?.[0] as any) || null;
  const deptId = targetUser?.department_id;
  const { data: department } = useCachedQuery(
    "departments",
    [Query.equal("$id", deptId || ""), Query.equal("company_id", companyId), Query.limit(1)],
    { ttlMs: 60 * 60_000, limit: 1, enabled: !!deptId }
  );

  // ─── Manager ──────────────────────────────────────────────
  const managerId = targetUser?.reports_to;
  const { data: manager } = useCachedQuery(
    "users",
    [Query.equal("$id", managerId || ""), Query.equal("company_id", companyId), Query.limit(1)],
    { ttlMs: 5 * 60_000, limit: 1, enabled: !!managerId }
  );

  const targetSensitive = sensitiveData?.[0] as any;
  const dept = department?.[0] as any;
  const mgr = manager?.[0] as any;

  if (isLoading) {
    return (
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
        <StatusBar />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#FF5A1F" size="large" />
        </View>
      </View>
    );
  }

  // Role label from session context — use useSession roles directly
  const { isOwner: _isOwner, isAdministrator: _isAdmin, isHR: _isHR, isManager: _isMgr, roles: _roles } = useSession();
  const roleLabel = isOwnProfile
    ? (_isOwner ? "Owner" : _isAdmin ? "Administrator" : _isHR ? "HR" : _isMgr ? "Manager" : "Employee")
    : (targetUser ? "Employee" : "—");

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
          {/* ─── Avatar + Name + Status ─────────────────────── */}
          <View className="items-center pt-6 pb-4 px-6">
            <View style={{ marginBottom: 12 }}>
              <AppAvatar
                userId={targetUserId}
                name={targetUser?.full_name ?? undefined}
                initials={(targetUser?.full_name || "?").charAt(0).toUpperCase()}
                bgColor="rgba(255, 90, 31, 0.1)"
                textColor="#FF5A1F"
                size={80}
              />
            </View>
            <Text className="text-[20px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold", letterSpacing: -0.3 }}>
              {targetUser?.full_name || "Unknown"}
            </Text>
            <Text className="text-[13px] text-muted-foreground mt-1" style={{ fontFamily: "Inter-Regular" }}>
              {targetUser?.email || user?.email}
            </Text>
            <View style={{
              marginTop: 8, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999,
              backgroundColor: targetUser?.employment_status === "active" ? "rgba(34, 197, 94, 0.15)" : "rgba(245, 158, 11, 0.15)",
            }}>
              <Text style={{
                fontFamily: "Inter-SemiBold", fontSize: 10,
                color: targetUser?.employment_status === "active" ? "#22C55E" : "#F59E0B",
                textTransform: "uppercase", letterSpacing: 0.5,
              }}>
                {targetUser?.employment_status || "Active"}
              </Text>
            </View>
          </View>

          {/* ─── Personal Info ─────────────────────────────── */}
          <View className="px-6 mb-5">
            <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[2px] mb-3" style={{ fontFamily: "Inter-SemiBold" }}>
              Personal Info
            </Text>
            <View style={{ backgroundColor: surface, borderRadius: 16, padding: 16, gap: 12 }}>
              {[
                { label: "Phone", value: targetSensitive?.phone || "—" },
                { label: "Address", value: targetSensitive?.address || "—" },
                { label: "Emergency Contact", value: targetSensitive?.emergency_contact_name ? `${targetSensitive.emergency_contact_name} (${targetSensitive.emergency_contact_phone || ""})` : "—" },
              ].map((item, i) => (
                <View key={i} className="flex-row justify-between">
                  <Text className="text-[13px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>{item.label}</Text>
                  <Text className="text-[14px] text-foreground" style={{ fontFamily: "Inter-Regular" }}>{item.value}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* ─── Work Info ─────────────────────────────────── */}
          <View className="px-6 mb-5">
            <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[2px] mb-3" style={{ fontFamily: "Inter-SemiBold" }}>
              Work Info
            </Text>
            <View style={{ backgroundColor: surface, borderRadius: 16, padding: 16, gap: 12 }}>
              {[
                { label: "Job Title", value: targetUser?.job_title || "—" },
                { label: "Department", value: dept?.name || "—" },
                { label: "Reports To", value: mgr?.full_name || "—" },
                { label: "Join Date", value: targetUser?.join_date ? new Date(targetUser.join_date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : "—" },
                { label: "Employment Type", value: targetUser?.employment_type ? targetUser.employment_type.replace("_", " ") : "—" },
              ].map((item, i) => (
                <View key={i} className="flex-row justify-between">
                  <Text className="text-[13px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>{item.label}</Text>
                  <Text className="text-[14px] text-foreground" style={{ fontFamily: "Inter-Regular" }}>{item.value}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* ─── Compensation (own profile or HR+) ────────── */}
          {canSeeSensitive && targetSensitive?.salary && (
            <View className="px-6 mb-5">
              <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[2px] mb-3" style={{ fontFamily: "Inter-SemiBold" }}>
                Compensation
              </Text>
              <View style={{ backgroundColor: surface, borderRadius: 16, padding: 16 }}>
                <View className="flex-row justify-between mb-2">
                  <Text className="text-[13px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>Salary</Text>
                  <Text className="text-[16px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold" }}>
                    {targetSensitive.salary_currency || "USD"} {(targetSensitive.salary / 100).toFixed(0)}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* ─── Quick Actions ─────────────────────────────── */}
          <View className="px-6 mb-5">
            <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[2px] mb-3" style={{ fontFamily: "Inter-SemiBold" }}>
              Quick Actions
            </Text>
            <View className="gap-2">
              {isOwnProfile && (
                <>
                  <Pressable onPress={() => router.push("/(settings)/settings")} style={({ pressed }) => ({ backgroundColor: surface, borderRadius: 12, padding: 14, flexDirection: "row", alignItems: "center", gap: 10, opacity: pressed ? 0.92 : 1 })}>
                    <StyledFeather name="settings" size={18} className="text-muted-foreground" />
                    <Text className="text-[14px] text-foreground" style={{ fontFamily: "Inter-Regular" }}>Settings</Text>
                  </Pressable>
                  <Pressable onPress={() => router.push("/(settings)/notifications")} style={({ pressed }) => ({ backgroundColor: surface, borderRadius: 12, padding: 14, flexDirection: "row", alignItems: "center", gap: 10, opacity: pressed ? 0.92 : 1 })}>
                    <StyledFeather name="bell" size={18} className="text-muted-foreground" />
                    <Text className="text-[14px] text-foreground" style={{ fontFamily: "Inter-Regular" }}>Notifications</Text>
                  </Pressable>
                  {isOwner && (
                    <Pressable onPress={() => router.push("/(settings)/billing")} style={({ pressed }) => ({ backgroundColor: surface, borderRadius: 12, padding: 14, flexDirection: "row", alignItems: "center", gap: 10, opacity: pressed ? 0.92 : 1 })}>
                      <StyledFeather name="credit-card" size={18} className="text-muted-foreground" />
                      <Text className="text-[14px] text-foreground" style={{ fontFamily: "Inter-Regular" }}>Billing & Plan</Text>
                    </Pressable>
                  )}
                  <Pressable onPress={signOut} style={({ pressed }) => ({ backgroundColor: surface, borderRadius: 12, padding: 14, flexDirection: "row", alignItems: "center", gap: 10, opacity: pressed ? 0.92 : 1 })}>
                    <StyledFeather name="log-out" size={18} color="#EF4444" />
                    <Text className="text-[14px]" style={{ fontFamily: "Inter-Regular", color: "#EF4444" }}>Sign Out</Text>
                  </Pressable>
                </>
              )}
              {!isOwnProfile && (isHR || isAdministrator || isOwner) && (
                <Pressable onPress={() => router.push(`/(admin)/company-settings?tab=general`)} style={({ pressed }) => ({ backgroundColor: surface, borderRadius: 12, padding: 14, flexDirection: "row", alignItems: "center", gap: 10, opacity: pressed ? 0.92 : 1 })}>
                  <StyledFeather name="edit" size={18} className="text-muted-foreground" />
                  <Text className="text-[14px] text-foreground" style={{ fontFamily: "Inter-Regular" }}>Edit Work Info</Text>
                </Pressable>
              )}
              {!isOwnProfile && (isHR || isAdministrator || isOwner) && (
                <Pressable onPress={() => router.push(`/(employee)/documents?userId=${targetUserId}`)} style={({ pressed }) => ({ backgroundColor: surface, borderRadius: 12, padding: 14, flexDirection: "row", alignItems: "center", gap: 10, opacity: pressed ? 0.92 : 1 })}>
                  <StyledFeather name="file-text" size={18} className="text-muted-foreground" />
                  <Text className="text-[14px] text-foreground" style={{ fontFamily: "Inter-Regular" }}>View Documents</Text>
                </Pressable>
              )}
            </View>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
