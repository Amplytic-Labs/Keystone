import React, { useMemo, useState } from "react";
import { View, Text, FlatList, ActivityIndicator, Alert, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { Query, ID, Permission, Role } from "react-native-appwrite";
import { teamPermission, teamAllRoles, teamAdminRoles, selfPermission } from "@/lib/appwrite-helpers";

import {
  TrainingHeader,
  StatsRow,
  UpcomingSessions,
  CategoryFilter,
  CourseCard,
  BrowseLibraryButton,
  AddCourseSheet,
  AssignCourseSheet,
  CourseDetailSheet,
  EmptyTrainingState,
  DEFAULT_CATEGORIES,
  type CourseRow,
  type CourseAssignmentRow,
  type TrainingSessionRow,
  type UserProfileRow,
} from "@/components/screens/hr/training";

const FEATURE_KEY = "training";

export default function TrainingScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, profile, isHR, isAdministrator, isOwner, enabledFeatures, membershipId } = useSession();
  const [foreground, muted, surface] = useThemeColor(["foreground", "muted", "surface"]);

  const companyId = profile?.company_id || "";
  const canManage = isHR || isAdministrator || isOwner;
  const canDelete = isAdministrator || isOwner;
  const featureEnabled = enabledFeatures.includes(FEATURE_KEY);

  const [activeCategory, setActiveCategory] = useState("All");
  const [addOpen, setAddOpen] = useState(false);
  const [detailCourse, setDetailCourse] = useState<CourseRow | null>(null);
  const [assignForCourse, setAssignForCourse] = useState<CourseRow | null>(null);

  const { data: courses, isLoading: coursesLoading, hasMore, loadMore, refetch } = useCachedQuery<CourseRow>(
    "courses",
    [Query.equal("company_id", companyId), Query.orderDesc("created_at"), Query.limit(25)],
    { ttlMs: 24 * 60 * 60_000, limit: 25 }
  );

  const { data: assignments, isLoading: assignmentsLoading } = useCachedQuery<CourseAssignmentRow>(
    "course_assignments",
    [Query.equal("company_id", companyId), Query.orderDesc("created_at"), Query.limit(25)],
    { ttlMs: 30_000, limit: 25 }
  );

  const { data: sessions, isLoading: sessionsLoading } = useCachedQuery<TrainingSessionRow>(
    "training_sessions",
    [
      Query.equal("company_id", companyId),
      Query.orderAsc("scheduled_at"),
      Query.limit(50),
    ],
    { ttlMs: 24 * 60 * 60_000, limit: 50 }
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

  const categories = useMemo(() => {
    const set = new Set<string>(["All"]);
    (courses || []).forEach((c) => {
      if (c.category) set.add(c.category);
    });
    return Array.from(set);
  }, [courses]);

  const filteredCourses = useMemo(() => {
    if (activeCategory === "All") return courses || [];
    return (courses || []).filter((c) => c.category === activeCategory);
  }, [courses, activeCategory]);

  const progressByCourse = useMemo(() => {
    const map: Record<string, { avg: number; isCompleted: boolean }> = {};
    (courses || []).forEach((c) => {
      const courseAssignments = (assignments || []).filter((a) => a.course_id === c.$id);
      if (courseAssignments.length === 0) {
        map[c.$id] = { avg: 0, isCompleted: false };
      } else {
        const avg = Math.round(
          courseAssignments.reduce((sum, a) => sum + (a.progress || 0), 0) /
            courseAssignments.length
        );
        const allComplete = courseAssignments.every((a) => a.status === "completed");
        map[c.$id] = { avg, isCompleted: allComplete };
      }
    });
    return map;
  }, [courses, assignments]);

  const stats = useMemo(() => {
    const totalCourses = (courses || []).length;
    const totalAssignments = (assignments || []).length;
    const completedCount = (assignments || []).filter((a) => a.status === "completed").length;
    const inProgressCount = (assignments || []).filter(
      (a) => a.status === "in_progress"
    ).length;
    const avgCompletion =
      totalAssignments === 0
        ? 0
        : Math.round((completedCount / totalAssignments) * 100);
    return { totalCourses, avgCompletion, inProgress: inProgressCount };
  }, [courses, assignments]);

  const handleCreateCourse = async (payload: {
    title: string;
    description: string;
    category: string;
    durationHours: number;
    contentUrl: string;
  }) => {
    if (!canManage) {
      Alert.alert("Permission denied", "Only HR+ can create courses.");
      return;
    }
    try {
      await tablesDB.createRow({
        databaseId: DATABASE_ID,
        tableId: "courses",
        rowId: ID.unique(),
        data: {
          company_id: companyId,
          title: payload.title,
          description: payload.description || null,
          category: payload.category,
          duration_hours: payload.durationHours,
          content_url: payload.contentUrl || null,
          thumbnail_file_id: null,
          is_active: true,
          enrolled_count: 0,
          created_at: new Date().toISOString(),
        },
        permissions: [
          ...teamPermission("read", companyId, ["employee", "manager", "hr", "administrator", "owner"]),
          ...teamPermission("update", companyId, teamAllRoles()),
          ...teamPermission("delete", companyId, teamAdminRoles()),
        ],
      });
      await invalidateCacheForTable("courses");
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to create course.");
      throw err;
    }
  };

  const handleEditCourse = (course: CourseRow) => {
    Alert.alert("Edit Course", "Course editing will be available in a future update. Use delete + re-create for now.");
  };

  const handleDeleteCourse = async (course: CourseRow) => {
    if (!canDelete) {
      Alert.alert("Permission denied", "Only admin+ can delete courses.");
      return;
    }
    try {
      // Delete all course_assignments for this course first (best-effort)
      const courseAssignments = (assignments || []).filter((a: CourseAssignmentRow) => a.course_id === course.$id);
      await Promise.all(
        courseAssignments.map((a: CourseAssignmentRow) =>
          tablesDB.deleteRow({ databaseId: DATABASE_ID, tableId: "course_assignments", rowId: a.$id })
            .catch(() => {})
        )
      );
      // Then delete the course itself
      await tablesDB.deleteRow({
        databaseId: DATABASE_ID,
        tableId: "courses",
        rowId: course.$id,
      });
      await invalidateCacheForTable("courses");
      await invalidateCacheForTable("course_assignments");
      setDetailCourse(null);
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to delete course.");
    }
  };

  const handleAssign = async (userIds: string[]) => {
    if (!assignForCourse) return;
    if (!canManage) {
      Alert.alert("Permission denied", "Only HR+ can assign courses.");
      return;
    }
    try {
      // Assign the course to all selected users in PARALLEL.
      // react-native-appwrite (client SDK) doesn't have createRows batch
      // method — only node-appwrite does. So we fire N createRow calls in
      // parallel via Promise.all. Same write quota cost as sequential, but
      // N× faster (200ms total vs 200ms × N).
      await Promise.all(
        userIds.map((userId) =>
          tablesDB.createRow({
            databaseId: DATABASE_ID,
            tableId: "course_assignments",
            rowId: ID.unique(),
            data: {
              company_id: companyId,
              course_id: assignForCourse.$id,
              user_id: userId,
              assigned_by: user?.$id || "",
              status: "not_started",
              progress: 0,
              assigned_at: new Date().toISOString(),
              completed_at: null,
              created_at: new Date().toISOString(),
            },
            permissions: [
              ...selfPermission("read", membershipId, userId),
              ...teamPermission("read", companyId, teamAllRoles()),
              ...selfPermission("update", membershipId, userId),
              ...teamPermission("update", companyId, teamAllRoles()),
              ...selfPermission("delete", membershipId, userId),
            ],
          })
        )
      );
      await tablesDB.updateRow({
        databaseId: DATABASE_ID,
        tableId: "courses",
        rowId: assignForCourse.$id,
        data: {
          enrolled_count: (assignForCourse.enrolled_count || 0) + userIds.length,
        },
      });
      await invalidateCacheForTable("course_assignments");
      await invalidateCacheForTable("courses");
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to assign course.");
      throw err;
    }
  };

  const alreadyAssignedUserIds = useMemo(() => {
    if (!detailCourse) return [];
    return (assignments || [])
      .filter((a) => a.course_id === detailCourse.$id)
      .map((a) => a.user_id);
  }, [assignments, detailCourse]);

  const renderCourse = ({ item }: { item: CourseRow }) => {
    const meta = progressByCourse[item.$id] || { avg: 0, isCompleted: false };
    return (
      <View style={{ paddingHorizontal: 20 }}>
        <CourseCard
          course={item}
          avgProgress={meta.avg}
          isCompleted={meta.isCompleted}
          onPress={() => setDetailCourse(item)}
        />
      </View>
    );
  };

  if (!featureEnabled) {
    return (
      <View className="flex-1 bg-background">
        <StatusBar />
        <View style={{ flex: 1, paddingTop: insets.top }}>
          <TrainingHeader onBack={() => router.back()} canManage={false} />
          <EmptyTrainingState featureDisabled />
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList
          data={filteredCourses}
          keyExtractor={(item) => item.$id}
          renderItem={renderCourse}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          ListHeaderComponent={
            <View>
              <TrainingHeader
                onBack={() => router.back()}
                onAddCourse={() => setAddOpen(true)}
                canManage={canManage}
              />
              <View style={{ paddingHorizontal: 20, marginTop: 8 }}>
                <StatsRow
                  totalCourses={stats.totalCourses}
                  avgCompletion={stats.avgCompletion}
                  inProgress={stats.inProgress}
                />
                {/* Partial-data disclaimer: training stats reflect the first
                    25 courses + 25 assignments. For companies with more,
                    tap Load More. */}
                {((hasMore) || (courses?.length || 0) >= 25) && (
                  <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted, textAlign: "center", marginTop: 6 }}>
                    Stats reflect the first {courses?.length || 0} courses — tap Load More for the rest.
                  </Text>
                )}
              </View>
              <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
                <UpcomingSessions sessions={sessions || []} isLoading={sessionsLoading} />
              </View>
              <View style={{ marginTop: 16 }}>
                <CategoryFilter
                  categories={categories.length > 0 ? categories : DEFAULT_CATEGORIES}
                  activeCategory={activeCategory}
                  onChange={setActiveCategory}
                />
              </View>
              <View style={{ paddingHorizontal: 20, marginTop: 16, marginBottom: 12 }}>
                <Text
                  style={{
                    fontFamily: "SpaceGrotesk-SemiBold",
                    fontSize: 17,
                    color: foreground,
                  }}
                >
                  Course Catalog ({filteredCourses.length})
                </Text>
                <Text
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 12,
                    color: muted,
                    marginTop: 4,
                  }}
                >
                  Tap a course to view assignments, edit, or assign.
                </Text>
              </View>
              {coursesLoading ? (
                <View style={{ alignItems: "center", paddingVertical: 20 }}>
                  <ActivityIndicator color="#FF5A1F" size="large" />
                </View>
              ) : null}
            </View>
          }
          ListEmptyComponent={
            !coursesLoading ? <EmptyTrainingState /> : null
          }
          ListFooterComponent={
            <>
              {hasMore ? (
                <Pressable onPress={loadMore} style={{ alignItems: "center", paddingVertical: 16 }}>
                  <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FF5A1F" }}>Load More</Text>
                </Pressable>
              ) : null}
              <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
                <BrowseLibraryButton onPress={() => canManage && setAddOpen(true)} />
              </View>
            </>
          }
          onRefresh={refetch}
          refreshing={coursesLoading}
          contentContainerStyle={{ paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
        />
      </View>

      <AddCourseSheet
        isOpen={addOpen}
        onOpenChange={setAddOpen}
        onSubmit={handleCreateCourse}
      />

      <CourseDetailSheet
        course={detailCourse}
        isOpen={!!detailCourse}
        onOpenChange={(open) => {
          if (!open) setDetailCourse(null);
        }}
        assignments={assignments || []}
        userMap={userMap}
        isLoading={assignmentsLoading}
        canManage={canManage}
        canDelete={canDelete}
        onAssign={() => {
          if (detailCourse) {
            setAssignForCourse(detailCourse);
            setDetailCourse(null);
          }
        }}
        onEdit={() => detailCourse && handleEditCourse(detailCourse)}
        onDelete={() => detailCourse && handleDeleteCourse(detailCourse)}
      />

      <AssignCourseSheet
        isOpen={!!assignForCourse}
        onOpenChange={(open) => {
          if (!open) setAssignForCourse(null);
        }}
        users={users || []}
        usersLoading={usersLoading}
        alreadyAssignedUserIds={alreadyAssignedUserIds}
        onSubmit={handleAssign}
      />
    </View>
  );
}
