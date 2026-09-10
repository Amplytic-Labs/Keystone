import React, { useMemo, useState } from "react";
import { View, Text, FlatList, ActivityIndicator, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { AdvancedHeader } from "@/components/screens/advanced/_shared";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { Query } from "react-native-appwrite";

import {
  ViewToggle,
  OrgTreeCard,
  DepartmentListView,
  DepartmentStats,
  EmployeeSheet,
  EditManagerSheet,
  type OrgUserRow,
  type DepartmentRow,
  findCeoId,
  buildDepartmentGroups,
  computeStats,
} from "@/components/screens/advanced/org-chart";

const FEATURE_KEY = "org_chart";

export default function OrgChartScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile, isHR, isAdministrator, isOwner, enabledFeatures } = useSession();
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");

  const companyId = profile?.company_id || "";
  const canManage = isHR || isAdministrator || isOwner;
  const featureEnabled = enabledFeatures.includes(FEATURE_KEY);

  const [viewMode, setViewMode] = useState<"hierarchy" | "list">("hierarchy");
  const [selectedUser, setSelectedUser] = useState<OrgUserRow | null>(null);
  const [editManagerOpen, setEditManagerOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<OrgUserRow | null>(null);

  const { data: users, isLoading: usersLoading } = useCachedQuery<OrgUserRow>(
    "users",
    [
      Query.equal("company_id", companyId),
      Query.equal("employment_status", "active"),
      Query.limit(25),
    ],
    { ttlMs: 24 * 60 * 60_000, limit: 25 }
  );

  const { data: departments, isLoading: departmentsLoading } = useCachedQuery<DepartmentRow>(
    "departments",
    [Query.equal("company_id", companyId), Query.orderAsc("name"), Query.limit(50)],
    { ttlMs: 24 * 60 * 60_000, limit: 50 }
  );

  const ceoId = useMemo(() => findCeoId(users || []), [users]);
  const groups = useMemo(
    () => buildDepartmentGroups(users || [], departments || [], ceoId),
    [users, departments, ceoId]
  );
  const stats = useMemo(() => computeStats(users || [], departments || []), [users, departments]);

  const handleSelectUser = (user: OrgUserRow) => setSelectedUser(user);

  const handleEditManagerOpen = () => {
    if (!selectedUser) return;
    setEditTarget(selectedUser);
    setEditManagerOpen(true);
  };

  const handleSubmitManager = async (managerId: string | null) => {
    if (!editTarget) return;
    try {
      await tablesDB.updateRow({
        databaseId: DATABASE_ID,
        tableId: "users",
        rowId: editTarget.$id,
        data: { reports_to: managerId || null },
      });
      await invalidateCacheForTable("users");
      setSelectedUser(null);
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to update reporting line.");
      throw err;
    }
  };

  if (!featureEnabled) {
    return (
      <View className="flex-1 bg-background">
        <StatusBar />
        <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
          <AdvancedHeader title="Organization" subtitle="Company Structure" onBack={() => router.back()} />
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 24 }}>
            <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 20, color: foreground, textAlign: "center" }}>
              Org Chart is disabled
            </Text>
            <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, textAlign: "center", marginTop: 8, lineHeight: 18 }}>
              Contact your company owner to enable the org chart feature.
            </Text>
          </View>
        </View>
      </View>
    );
  }

  const isLoading = usersLoading || departmentsLoading;

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList
          data={[{ id: "single" }]}
          keyExtractor={(item) => item.id}
          renderItem={() => (
            <View>
              <View style={{ paddingHorizontal: 20, paddingBottom: 16 }}>
                <ViewToggle value={viewMode} onChange={setViewMode} />
              </View>
              <View style={{ paddingHorizontal: 20, paddingBottom: 20 }}>
                {isLoading ? (
                  <View style={{ alignItems: "center", paddingVertical: 32 }}>
                    <ActivityIndicator color="#FF5A1F" size="large" />
                  </View>
                ) : (users || []).length === 0 ? (
                  <View style={{ alignItems: "center", paddingVertical: 32 }}>
                    <Text style={{ fontFamily: "Inter-Regular", fontSize: 14, color: muted, textAlign: "center" }}>
                      No employees found for your company yet.
                    </Text>
                  </View>
                ) : viewMode === "hierarchy" ? (
                  <OrgTreeCard
                    users={users || []}
                    departments={departments || []}
                    ceoId={ceoId}
                    groups={groups}
                    onSelectUser={handleSelectUser}
                  />
                ) : (
                  <DepartmentListView
                    users={users || []}
                    groups={groups}
                    onSelectUser={handleSelectUser}
                  />
                )}
              </View>
              <DepartmentStats stats={stats} />
              {/* Partial-data disclaimer: department count, manager count,
                  avg team size, and total employee count are computed from
                  the first 25 users + 50 departments loaded above. For
                  companies with more, these are approximate. */}
              <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: "#8A8A82", textAlign: "center", marginTop: 6, paddingHorizontal: 16 }}>
                Stats reflect the first {(users?.length || 0)} loaded employees. For larger companies, totals are approximate.
              </Text>
            </View>
          )}
          ListHeaderComponent={
            <AdvancedHeader title="Organization" subtitle="Company Structure" onBack={() => router.back()} />
          }
          contentContainerStyle={{ paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
        />
      </View>

      <EmployeeSheet
        isOpen={!!selectedUser}
        onOpenChange={(open) => {
          if (!open) setSelectedUser(null);
        }}
        user={selectedUser}
        canManage={canManage}
        onEditManager={handleEditManagerOpen}
      />

      <EditManagerSheet
        isOpen={editManagerOpen}
        onOpenChange={(open) => {
          if (!open) {
            setEditManagerOpen(false);
            setEditTarget(null);
          }
        }}
        user={editTarget}
        candidates={users || []}
        onSubmit={handleSubmitManager}
      />
    </View>
  );
}
