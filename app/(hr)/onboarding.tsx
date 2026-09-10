import React, { useMemo, useState } from "react";
import { View, Text, FlatList, ActivityIndicator, Alert, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { Query, ID, Permission, Role } from "react-native-appwrite";
import { teamPermission, teamAllRoles, selfPermission } from "@/lib/appwrite-helpers";
import { useMembershipCache } from "@/lib/membership-cache";

import {
  OnboardingHeader,
  ProgressOverview,
  CaseCard,
  TaskRow,
  AssignTemplateSheet,
  EmptyOnboardingState,
  type OnboardingCaseRow,
  type OnboardingTaskRow,
  type OnboardingTemplateRow,
  type OnboardingTemplateTaskRow,
  type UserProfileRow,
  computeDueDate,
} from "@/components/screens/hr/onboarding";

const FEATURE_KEY = "onboarding";

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, profile, isHR, isAdministrator, isOwner, enabledFeatures } = useSession();
  const [foreground, muted, surface, background] = useThemeColor(["foreground", "muted", "surface", "background"]);

  const companyId = profile?.company_id || "";
  const { lookupMembership } = useMembershipCache(companyId);
  const canManage = isHR || isAdministrator || isOwner;
  const featureEnabled = enabledFeatures.includes(FEATURE_KEY);

  const [expandedCaseId, setExpandedCaseId] = useState<string | null>(null);
  const [assignOpen, setAssignOpen] = useState(false);

  const { data: cases, isLoading: casesLoading, hasMore, loadMore, refetch } = useCachedQuery<OnboardingCaseRow>(
    "onboarding_cases",
    [
      Query.equal("company_id", companyId),
      Query.orderDesc("created_at"),
      Query.limit(25),
    ],
    { ttlMs: 30_000, limit: 25 }
  );

  const { data: caseTasks } = useCachedQuery<OnboardingTaskRow>(
    "onboarding_tasks",
    [
      Query.equal("company_id", companyId),
      Query.equal("case_id", expandedCaseId || ""),
      Query.orderAsc("sort_order"),
      Query.limit(25),
    ],
    { ttlMs: 30_000, limit: 25, enabled: !!expandedCaseId }
  );

  const { data: templates, isLoading: templatesLoading } = useCachedQuery<OnboardingTemplateRow>(
    "onboarding_templates",
    [
      Query.equal("company_id", companyId),
      Query.equal("is_active", true),
      Query.orderDesc("created_at"),
      Query.limit(25),
    ],
    { ttlMs: 24 * 60 * 60_000, limit: 25 }
  );

  const { data: users, isLoading: usersLoading } = useCachedQuery<UserProfileRow>(
    "users",
    [
      Query.equal("company_id", companyId),
      Query.equal("employment_status", "active"),
      Query.orderAsc("full_name"),
      Query.limit(100),
    ],
    { limit: 100 }
  );

  const userMap = useMemo(() => {
    const m: Record<string, UserProfileRow> = {};
    (users || []).forEach((u) => {
      m[u.$id] = u;
    });
    return m;
  }, [users]);

  const overallCompleted = useMemo(() => {
    const completed = (cases || []).reduce((sum, c) => {
      if (c.status === "completed") return sum + (c.total_tasks_count || 0);
      return sum + Math.round(((c.progress_percent || 0) / 100) * (c.total_tasks_count || 0));
    }, 0);
    const total = (cases || []).reduce((sum, c) => sum + (c.total_tasks_count || 0), 0);
    return { completed, total };
  }, [cases]);

  const handleToggleCase = (id: string) => {
    setExpandedCaseId(expandedCaseId === id ? null : id);
  };

  const recomputeCaseProgress = async (caseId: string) => {
    try {
      // Fetch ALL tasks for this case — limit raised from 25 to 200 because
      // long templates (e.g. 30-task exec onboarding) would silently
      // compute wrong progress when tasks beyond row 25 fell off.
      const allTasksResp = await tablesDB.listRows({
        databaseId: DATABASE_ID,
        tableId: "onboarding_tasks",
        queries: [
          Query.equal("company_id", companyId),
          Query.equal("case_id", caseId),
          Query.limit(200),
        ],
      });
      const rows = allTasksResp.rows as any[];
      const total = rows.length;
      // Count both completed AND skipped tasks as "done" — skipped tasks
      // should not permanently block case completion at <100%.
      const doneCount = rows.filter((r) => r.status === "completed" || r.status === "skipped").length;
      const completedCount = rows.filter((r) => r.status === "completed").length;
      const progressPercent = total === 0 ? 0 : Math.round((doneCount / total) * 100);
      const isComplete = doneCount === total && total > 0;
      await tablesDB.updateRow({
        databaseId: DATABASE_ID,
        tableId: "onboarding_cases",
        rowId: caseId,
        data: {
          progress_percent: progressPercent,
          completed_tasks_count: completedCount,
          total_tasks_count: total,
          status: isComplete ? "completed" : "in_progress",
          completed_at: isComplete ? new Date().toISOString() : null,
        },
      });
      await invalidateCacheForTable("onboarding_cases");
    } catch (err: any) { console.warn("Progress recompute failed:", err?.message); }
  };

  const handleToggleTask = async (task: OnboardingTaskRow) => {
    try {
      await tablesDB.updateRow({
        databaseId: DATABASE_ID,
        tableId: "onboarding_tasks",
        rowId: task.$id,
        data: {
          status: "completed",
          completed_at: new Date().toISOString(),
          completed_by: user?.$id || "",
        },
      });
      await invalidateCacheForTable("onboarding_tasks");
      await recomputeCaseProgress(task.case_id);
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to complete task.");
    }
  };

  const handleSkipTask = async (task: OnboardingTaskRow) => {
    try {
      await tablesDB.updateRow({
        databaseId: DATABASE_ID,
        tableId: "onboarding_tasks",
        rowId: task.$id,
        data: {
          status: "skipped",
          completed_at: new Date().toISOString(),
          completed_by: user?.$id || "",
        },
      });
      await invalidateCacheForTable("onboarding_tasks");
      await recomputeCaseProgress(task.case_id);
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to skip task.");
    }
  };

  const handleAssign = async (payload: { userId: string; templateId: string }) => {
    if (!canManage) {
      Alert.alert("Permission denied", "Only HR+ can assign templates.");
      return;
    }
    try {
      const newCase = await tablesDB.createRow({
        databaseId: DATABASE_ID,
        tableId: "onboarding_cases",
        rowId: ID.unique(),
        data: {
          company_id: companyId,
          user_id: payload.userId,
          template_id: payload.templateId,
          start_date: new Date().toISOString(),
          current_day: 0,
          total_days: templates?.find((t) => t.$id === payload.templateId)?.duration_days || 30,
          completed_tasks_count: 0,
          total_tasks_count: 0,
          progress_percent: 0,
          status: "in_progress",
          completed_at: null,
          created_at: new Date().toISOString(),
        },
        permissions: [
          ...selfPermission("read", lookupMembership(payload.userId), payload.userId),
          ...teamPermission("read", companyId, teamAllRoles()),
          ...selfPermission("update", lookupMembership(payload.userId), payload.userId),
          ...teamPermission("update", companyId, teamAllRoles()),
        ],
      });

      const templateTasksResp = await tablesDB.listRows({
        databaseId: DATABASE_ID,
        tableId: "onboarding_template_tasks",
        queries: [
          Query.equal("template_id", payload.templateId),
          Query.orderAsc("sort_order"),
          Query.limit(25),
        ],
      });
      const templateTasks = templateTasksResp.rows as any[];
      const startDate = new Date();
      // Create all onboarding tasks in PARALLEL.
      // react-native-appwrite doesn't have createRows batch — use Promise.all
      // for N× speedup vs sequential loop. Same write quota cost.
      await Promise.all(
        templateTasks.map((task) =>
          tablesDB.createRow({
            databaseId: DATABASE_ID,
            tableId: "onboarding_tasks",
            rowId: ID.unique(),
            data: {
              company_id: companyId,
              case_id: newCase.$id,
              user_id: payload.userId,
              template_task_id: task.$id,
              phase: task.phase,
              title: task.title,
              description: task.description || "",
              is_required: task.is_required ?? false,
              status: "pending",
              // task_type doesn't exist on onboarding_tasks table — only on
              // onboarding_template_tasks. Removed.
              assigned_to: payload.userId,
              assigned_to_role: "employee",
              sort_order: task.sort_order || 0,
              due_date: computeDueDate(task.phase, startDate),
              completed_at: null,
              completed_by: null,
              timing_label: task.timing_label || null,
              created_at: new Date().toISOString(),
            },
            permissions: [
              ...selfPermission("read", lookupMembership(payload.userId), payload.userId),
              ...teamPermission("read", companyId, teamAllRoles()),
              ...selfPermission("update", lookupMembership(payload.userId), payload.userId),
              ...teamPermission("update", companyId, teamAllRoles()),
            ],
          })
        )
      );

      await tablesDB.updateRow({
        databaseId: DATABASE_ID,
        tableId: "onboarding_cases",
        rowId: newCase.$id,
        data: { total_tasks_count: templateTasks.length },
      });

      await tablesDB.updateRow({
        databaseId: DATABASE_ID,
        tableId: "onboarding_templates",
        rowId: payload.templateId,
        data: { used_count: (templates?.find((t) => t.$id === payload.templateId)?.used_count || 0) + 1 },
      });

      await invalidateCacheForTable("onboarding_cases");
      await invalidateCacheForTable("onboarding_tasks");
      await invalidateCacheForTable("onboarding_templates");
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to assign template.");
      throw err;
    }
  };

  const renderItem = ({ item }: { item: OnboardingCaseRow }) => {
    const caseUser = userMap[item.user_id];
    const expanded = expandedCaseId === item.$id;
    return (
      <View style={{ paddingHorizontal: 20 }}>
        <CaseCard
          caseRow={item}
          user={caseUser}
          expanded={expanded}
          onToggle={() => handleToggleCase(item.$id)}
          onViewEmployee={
            canManage
              ? () => router.push(`/(tabs)/profile?userId=${item.user_id}`)
              : undefined
          }
        />
        {expanded && (
          <View style={{ marginTop: 12, gap: 10, paddingBottom: 16 }}>
            {casesLoading || (caseTasks || []).length === 0 ? (
              <View style={{ alignItems: "center", paddingVertical: 20 }}>
                <ActivityIndicator color="#FF5A1F" size="small" />
              </View>
            ) : (
              (caseTasks || []).map((task) => (
                <TaskRow
                  key={task.$id}
                  task={task}
                  isComplete={task.status === "completed"}
                  canManage={canManage}
                  onToggle={() => handleToggleTask(task)}
                  onSkip={() => handleSkipTask(task)}
                />
              ))
            )}
          </View>
        )}
      </View>
    );
  };

  if (!featureEnabled) {
    return (
      <View className="flex-1 bg-background">
        <StatusBar />
        <View style={{ flex: 1, paddingTop: insets.top }}>
          <OnboardingHeader onBack={() => router.back()} canManage={false} />
          <EmptyOnboardingState featureDisabled />
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList
          data={cases || []}
          keyExtractor={(item) => item.$id}
          renderItem={renderItem}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          ListHeaderComponent={
            <View>
              <OnboardingHeader
                onBack={() => router.back()}
                onAssignTemplate={() => setAssignOpen(true)}
                canManage={canManage}
              />
              <View style={{ paddingHorizontal: 20, marginTop: 8, marginBottom: 12 }}>
                <ProgressOverview
                  completedTasks={overallCompleted.completed}
                  totalTasks={overallCompleted.total}
                />
              </View>
              <View style={{ paddingHorizontal: 20, marginBottom: 12 }}>
                <View
                  style={{
                    backgroundColor: surface,
                    borderRadius: 14,
                    padding: 12,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <View>
                    <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: foreground }}>
                      Active Cases
                    </Text>
                    <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted, marginTop: 2 }}>
                      {(cases || []).length} onboarding {(cases || []).length === 1 ? "case" : "cases"}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          }
          ListEmptyComponent={
            casesLoading ? (
              <View style={{ alignItems: "center", paddingVertical: 40 }}>
                <ActivityIndicator color="#FF5A1F" size="large" />
              </View>
            ) : (
              <EmptyOnboardingState />
            )
          }
          ListFooterComponent={
            hasMore ? (
              <Pressable onPress={loadMore} style={{ alignItems: "center", paddingVertical: 16 }}>
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FF5A1F" }}>Load More</Text>
              </Pressable>
            ) : null
          }
          onRefresh={refetch}
          refreshing={casesLoading}
          contentContainerStyle={{ paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
        />
      </View>

      <AssignTemplateSheet
        isOpen={assignOpen}
        onOpenChange={setAssignOpen}
        users={users || []}
        templates={templates || []}
        usersLoading={usersLoading}
        templatesLoading={templatesLoading}
        onSubmit={handleAssign}
      />
    </View>
  );
}
