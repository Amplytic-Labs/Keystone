import React, { useState } from "react";
import { View, Text, Pressable, FlatList, TextInput, ActivityIndicator, Alert, Share } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import { useSession, teams, account, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import { useMembershipCache } from "@/lib/membership-cache";
import { getMembershipId, invalidateMembershipCache } from "@/lib/membership-cache";
import { Query, ID, Permission, Role } from "react-native-appwrite";

const StyledFeather = withUniwind(Feather);

type FilterType = "all" | "active" | "probation" | "on_leave" | "terminated" | "invitations";

export default function EmployeeManagementScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { action } = useLocalSearchParams<{ action?: string }>();
  const { user, profile, company, isOwner, isAdministrator, isHR } = useSession();
  const [foreground, muted, surface, border, accent, background] = useThemeColor(["foreground", "muted", "surface", "border", "accent", "background"]);
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [searchInput, setSearchInput] = useState("");
  // Debounce the search query — without this, every keystroke triggered
  // a cloud sync via useCachedQuery. 300ms debounce lets the user type
  // a few chars before we hit the network.
  const searchQuery = useDebouncedValue(searchInput, 300);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showInvite, setShowInvite] = useState(action === "invite");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteRole, setInviteRole] = useState("employee");
  const [inviting, setInviting] = useState(false);

  const companyId = profile?.company_id || "";

  const queries: any[] = [Query.equal("company_id", companyId)];
  if (activeFilter === "active") queries.push(Query.equal("employment_status", "active"));
  else if (activeFilter === "probation") queries.push(Query.equal("employment_status", "probation"));
  else if (activeFilter === "on_leave") queries.push(Query.equal("employment_status", "on_leave"));
  else if (activeFilter === "terminated") queries.push(Query.equal("employment_status", "terminated"));
  // NOTE: Query.search requires a full-text index which may not be configured.
  // Using Query.startsWith instead — works without an index, but only matches
  // names that START with the search string. For better search, add a full-text
  // index on the 'full_name' column in the Appwrite console.
  if (searchQuery.trim()) queries.push(Query.startsWith("full_name", searchQuery.trim()));
  queries.push(Query.orderDesc("created_at"));

  // New pattern: the hook manages pagination internally via loadMore().
  // No external cursor state needed — the hook returns all loaded pages in `data`.
  const { data: allEmployees, isLoading, hasMore, loadMore } = useCachedQuery("users", queries, { ttlMs: 30_000, limit: 25 });

  const handleInvite = async () => {
    if (!inviteEmail.trim() || !inviteName.trim()) return;
    setInviting(true);
    try {
      await teams.createMembership({
        teamId: companyId,
        email: inviteEmail.trim(),
        roles: [inviteRole],
        name: inviteName.trim(),
        url: "keystone://accept-invite",
      });
      setShowInvite(false);
      setInviteEmail(""); setInviteName(""); setInviteRole("employee");
      Alert.alert("Success", "Invitation sent!");
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to send invitation.");
    } finally {
      setInviting(false);
    }
  };

  const handleTerminate = async (employeeId: string, employeeName: string) => {
    Alert.alert("Terminate Employee", `Are you sure you want to terminate ${employeeName}? This will remove them from the company team. Their session will remain active but they will see a terminated screen.`, [
      { text: "Cancel", style: "cancel" },
      { text: "Terminate", style: "destructive", onPress: async () => {
        try {
          // Use the shared membership cache instead of calling
          // teams.listMemberships for each terminate (N+1 pattern).
          const membershipId = await getMembershipId(companyId, employeeId);
          if (!membershipId) { Alert.alert("Error", "Could not find team membership."); return; }

          // We need the user's email for the termination record — fetch
          // via the membership list (single call, cached)
          const membershipList = await teams.listMemberships({ teamId: companyId });
          const membership = membershipList.memberships.find((m: any) => m.userId === employeeId);
          const targetUserEmail = (membership as any)?.userEmail || (membership as any)?.userEmailInternal || "";

          // Create termination record BEFORE removing from team (so per-row RLS still works)
          await tablesDB.createRow({
            databaseId: DATABASE_ID, tableId: "termination_records", rowId: ID.unique(),
            data: {
              target_user_id: employeeId,
              target_user_email: targetUserEmail,
              company_id: companyId,
              company_name: company?.name || "Keystone",
              terminated_by_user_id: user?.$id || "",
              terminated_by_name: profile?.full_name || "Owner",
              terminated_by_email: user?.email || "",
              hr_contact_email: "",
              reason: "Terminated by administrator",
              terminated_at: new Date().toISOString(),
              created_at: new Date().toISOString(),
            },
            permissions: [Permission.read(Role.user(employeeId))],
          });

          // Remove from team (does NOT kill sessions, does NOT rewrite RLS)
          // Role.member auto-revokes all self-only row access.
          await teams.deleteMembership({ teamId: companyId, membershipId });
          // Invalidate the membership cache so future lookups don't return
          // the terminated user's membership ID.
          invalidateMembershipCache(companyId);

          // Update employment_status
          await tablesDB.updateRow({
            databaseId: DATABASE_ID, tableId: "users", rowId: employeeId,
            data: { employment_status: "terminated", exit_date: new Date().toISOString() },
          });
          await invalidateCacheForTable("users");
          await invalidateCacheForTable("termination_records");

          Alert.alert("Done", `${employeeName} has been terminated. They will see a terminated screen on their next app open.`);
        } catch (err: any) {
          Alert.alert("Error", err.message || "Failed to terminate employee.");
        }
      }},
    ]);
  };

  const handleExport = async () => {
    const csv = ["full_name,email,job_title,department,level,employment_status"];
    allEmployees.forEach((emp: any) => {
      csv.push(`${emp.full_name || ""},${emp.email || ""},${emp.job_title || ""},${emp.department_id || ""},${emp.level || ""},${emp.employment_status || ""}`);
    });
    try {
      await Share.share({ message: csv.join("\n"), title: "Employee Export" });
    } catch {}
  };

  const renderEmployee = ({ item }: { item: any }) => (
    <View key={item.$id} style={{ backgroundColor: surface, borderRadius: 16, marginBottom: 8, overflow: "hidden" }}>
      <Pressable onPress={() => setExpandedId(expandedId === item.$id ? null : item.$id)} style={({ pressed }) => ({ padding: 14, flexDirection: "row", alignItems: "center", gap: 12, opacity: pressed ? 0.92 : 1 })}>
        <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: "rgba(255, 90, 31, 0.1)", alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 16, color: "#FF5A1F" }}>{(item.full_name || "?").charAt(0).toUpperCase()}</Text>
        </View>
        <View className="flex-1">
          <Text className="text-[15px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>{item.full_name || "Unknown"}</Text>
          <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>{item.job_title || "Employee"} · {item.email}</Text>
        </View>
        <View style={{ backgroundColor: item.employment_status === "active" ? "rgba(34, 197, 94, 0.1)" : "rgba(245, 158, 11, 0.1)", borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 }}>
          <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 9, color: item.employment_status === "active" ? "#22C55E" : "#F59E0B", textTransform: "uppercase" }}>{item.employment_status || "active"}</Text>
        </View>
      </Pressable>

      {expandedId === item.$id && (
        <View style={{ paddingHorizontal: 14, paddingBottom: 14, gap: 8 }}>
          <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
            <Pressable onPress={() => router.push(`/(tabs)/profile?userId=${item.$id}`)} style={({ pressed }) => ({ backgroundColor: surface, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: border, opacity: pressed ? 0.92 : 1 })}>
              <Text className="text-[12px] text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>View Profile</Text>
            </Pressable>
            <Pressable onPress={() => router.push(`/(employee)/documents?userId=${item.$id}`)} style={({ pressed }) => ({ backgroundColor: surface, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: border, opacity: pressed ? 0.92 : 1 })}>
              <Text className="text-[12px] text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>Documents</Text>
            </Pressable>
            {isOwner && item.employment_status === "active" && (
              <Pressable onPress={() => handleTerminate(item.$id, item.full_name)} style={({ pressed }) => ({ backgroundColor: "rgba(239, 68, 68, 0.1)", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: "#EF4444", opacity: pressed ? 0.92 : 1 })}>
                <Text className="text-[12px]" style={{ fontFamily: "Inter-SemiBold", color: "#EF4444" }}>Terminate</Text>
              </Pressable>
            )}
          </View>
        </View>
      )}
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top }}>
        {/* Header */}
        <View className="px-6 pt-4 pb-2 flex-row items-center justify-between">
          <Text className="text-[22px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold", letterSpacing: -0.5 }}>People</Text>
          <View className="flex-row gap-2">
            <Pressable onPress={handleExport} hitSlop={8}><StyledFeather name="download" size={20} className="text-muted-foreground" /></Pressable>
            <Pressable onPress={() => setShowInvite(true)} hitSlop={8}><StyledFeather name="user-plus" size={20} className="text-accent" /></Pressable>
          </View>
        </View>

        {/* Search */}
        <View className="px-6 mb-3">
          <View style={{ backgroundColor: surface, borderRadius: 12, flexDirection: "row", alignItems: "center", paddingHorizontal: 14, height: 44, borderWidth: 1.5, borderColor: border }}>
            <StyledFeather name="search" size={16} className="text-muted-foreground" />
            <TextInput value={searchInput} onChangeText={(v) => { setSearchInput(v); }} placeholder="Search employees..." style={{ flex: 1, marginLeft: 10, fontFamily: "Inter-Regular", fontSize: 14, color: foreground }} placeholderTextColor="#C4C4BE" autoCapitalize="none" autoCorrect={false} />
          </View>
        </View>

        {/* Filter tabs */}
        <View className="px-6 mb-3">
          <FlatList
            horizontal
            data={[{ id: "all", label: "All" }, { id: "active", label: "Active" }, { id: "probation", label: "Probation" }, { id: "on_leave", label: "On Leave" }, { id: "terminated", label: "Terminated" }] as { id: FilterType; label: string }[]}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            renderItem={({ item: filter }) => (
              <Pressable key={filter.id} onPress={() => { setActiveFilter(filter.id); }} style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12, backgroundColor: activeFilter === filter.id ? "#FF5A1F" : surface, borderWidth: 1.5, borderColor: activeFilter === filter.id ? "#FF5A1F" : border, marginRight: 8 }}>
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: activeFilter === filter.id ? "#FFFFFF" : foreground }}>{filter.label}</Text>
              </Pressable>
            )}
          />
        </View>

        {/* Employee list */}
        <FlatList
          data={allEmployees}
          keyExtractor={(item) => item.$id}
          renderItem={renderEmployee}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 120 }}
          removeClippedSubviews={true}
          ListEmptyComponent={isLoading ? <View className="items-center py-12"><ActivityIndicator color="#FF5A1F" size="large" /></View> : <View className="items-center py-12"><StyledFeather name="users" size={40} className="text-muted-foreground" /><Text className="text-[14px] text-muted-foreground mt-3" style={{ fontFamily: "Inter-Regular" }}>No employees found.</Text></View>}
          ListFooterComponent={hasMore && allEmployees.length > 0 ? <Pressable onPress={loadMore} style={{ alignItems: "center", paddingVertical: 16 }}><Text className="text-[14px] text-accent" style={{ fontFamily: "Inter-SemiBold" }}>Load More</Text></Pressable> : null}
        />
      </View>

      {/* Invite bottom sheet */}
      {showInvite && (
        <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: insets.bottom + 20, borderWidth: 1, borderColor: border }}>
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-[18px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold" }}>Invite Employee</Text>
            <Pressable onPress={() => setShowInvite(false)} hitSlop={8}><StyledFeather name="x" size={22} className="text-muted-foreground" /></Pressable>
          </View>
          <View className="gap-3">
            <View>
              <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-1.5" style={{ fontFamily: "Inter-SemiBold" }}>Full Name</Text>
              <TextInput value={inviteName} onChangeText={setInviteName} placeholder="John Doe" style={{ backgroundColor: background, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border }} placeholderTextColor="#C4C4BE" />
            </View>
            <View>
              <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-1.5" style={{ fontFamily: "Inter-SemiBold" }}>Email</Text>
              <TextInput value={inviteEmail} onChangeText={setInviteEmail} placeholder="john@company.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} style={{ backgroundColor: background, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border }} placeholderTextColor="#C4C4BE" />
            </View>
            <View>
              <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-1.5" style={{ fontFamily: "Inter-SemiBold" }}>Role</Text>
              <View className="flex-row gap-2">
                {["employee", "manager", "hr"].map(role => (
                  <Pressable key={role} onPress={() => setInviteRole(role)} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: inviteRole === role ? "#FF5A1F" : background, borderWidth: 1.5, borderColor: inviteRole === role ? "#FF5A1F" : border, marginRight: 8 }}>
                    <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: inviteRole === role ? "#FFFFFF" : foreground, textTransform: "capitalize" }}>{role}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
            <Pressable onPress={handleInvite} disabled={inviting} style={({ pressed }) => ({ backgroundColor: "#0E0F0C", borderRadius: 14, paddingVertical: 14, alignItems: "center", opacity: pressed ? 0.92 : inviting ? 0.5 : 1 })}>
              {inviting ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Text className="text-[15px] font-semibold text-white" style={{ fontFamily: "Inter-SemiBold" }}>Send Invitation</Text>}
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}
