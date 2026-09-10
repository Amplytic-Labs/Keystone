import React, { useState, useMemo } from "react";
import { View, Text, FlatList, ActivityIndicator, Alert, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID, teams } from "@/components/common/SessionProvider";
import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { Query, ID } from "react-native-appwrite";
import { teamPermission, teamAllRoles, teamAdminRoles } from "@/lib/appwrite-helpers";

import {
  RecruitmentHeader,
  PipelineStats,
  StageFilter,
  CandidateCard,
  OpenPositions,
  AddCandidateSheet,
  AdvanceCandidateSheet,
  type CandidateRow,
  type PositionRow,
  type StageHistoryRow,
} from "@/components/screens/hr/recruitment";

const FEATURE_KEY = "recruitment";

export default function RecruitmentScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, profile, isHR, isAdministrator, isOwner, enabledFeatures } = useSession();
  const [foreground, muted, surface] = useThemeColor(["foreground", "muted", "surface"]);

  const companyId = profile?.company_id || "";
  const canManage = isHR || isAdministrator || isOwner;
  const featureEnabled = enabledFeatures.includes(FEATURE_KEY);

  const [activeStage, setActiveStage] = useState("All Candidates");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [advanceCandidate, setAdvanceCandidate] = useState<CandidateRow | null>(null);

  const stageQueryValue = activeStage === "All Candidates"
    ? null
    : activeStage === "Rejected"
    ? "rejected"
    : activeStage.toLowerCase();

  const candidateQueries: any[] = [
    Query.equal("company_id", companyId),
    Query.orderDesc("applied_at"),
    Query.limit(25),
  ];
  if (stageQueryValue) candidateQueries.push(Query.equal("current_stage", stageQueryValue));

  const { data: candidates, isLoading: candidatesLoading, hasMore, loadMore, refetch } = useCachedQuery<CandidateRow>(
    "candidates",
    candidateQueries,
    { ttlMs: 30_000, limit: 25 }
  );

  const { data: positions, isLoading: positionsLoading, hasMore: positionsHasMore, loadMore: positionsLoadMore } = useCachedQuery<PositionRow>(
    "positions",
    [Query.equal("company_id", companyId), Query.orderDesc("created_at"), Query.limit(100)],
    { limit: 100 }
  );

  const { data: stageHistory } = useCachedQuery<StageHistoryRow>(
    "candidate_stage_history",
    [
      Query.equal("company_id", companyId),
      Query.equal("candidate_id", advanceCandidate?.$id || ""),
      Query.orderDesc("created_at"),
      Query.limit(50),
    ],
    { ttlMs: 30_000, limit: 50, enabled: !!advanceCandidate?.$id }
  );

  const pipelineCounts = useMemo(() => {
    const counts: Record<string, number> = {
      applied: 0,
      screening: 0,
      interviewed: 0,
      offered: 0,
      hired: 0,
    };
    (candidates || []).forEach((c) => {
      if (counts[c.current_stage] !== undefined) counts[c.current_stage] += 1;
    });
    return counts;
  }, [candidates]);

  const positionMap = useMemo(() => {
    const map: Record<string, PositionRow> = {};
    (positions || []).forEach((p) => {
      map[p.$id] = p;
    });
    return map;
  }, [positions]);

  const existingEmails = useMemo(
    () => (candidates || []).map((c) => (c.email || "").toLowerCase()).filter(Boolean),
    [candidates]
  );

  const handleToggle = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const persistNotes = async (candidate: CandidateRow, notes: string) => {
    try {
      await tablesDB.updateRow({
        databaseId: DATABASE_ID,
        tableId: "candidates",
        rowId: candidate.$id,
        data: { notes },
      });
      await invalidateCacheForTable("candidates");
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to save notes.");
    }
  };

  const handleNotesChange = (candidate: CandidateRow, notes: string) => {
    setNotesMap((prev) => ({ ...prev, [candidate.$id]: notes }));
  };

  const handleNotesBlur = (candidate: CandidateRow) => {
    const value = notesMap[candidate.$id] || "";
    if (value !== (candidate.notes || "")) persistNotes(candidate, value);
  };

  const handleAddCandidate = async (payload: {
    fullName: string;
    email: string;
    phone: string;
    appliedPosition: string;
    positionId: string | null;
    source: string;
    notes: string;
  }) => {
    try {
      await tablesDB.createRow({
        databaseId: DATABASE_ID,
        tableId: "candidates",
        rowId: ID.unique(),
        data: {
          company_id: companyId,
          full_name: payload.fullName,
          email: payload.email,
          phone: payload.phone || null,
          applied_position: payload.appliedPosition,
          position_id: payload.positionId || null,
          source: payload.source,
          current_stage: "applied",
          applied_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
          notes: payload.notes || "",
          resume_file_id: null,
          hired_at: null,
        },
        permissions: [
          ...teamPermission("read", companyId, teamAllRoles()),
          ...teamPermission("update", companyId, teamAllRoles()),
          ...teamPermission("delete", companyId, teamAdminRoles()),
        ],
      });
      if (payload.positionId) {
        const position = positionMap[payload.positionId];
        if (position) {
          await tablesDB.updateRow({
            databaseId: DATABASE_ID,
            tableId: "positions",
            rowId: payload.positionId,
            // Best-effort count increment — may have race condition under
            // concurrent adds. Count should be recomputed server-side.
            data: { candidate_count: (position?.candidate_count || 0) + 1 },
          });
          await invalidateCacheForTable("positions");
        }
      }
      await invalidateCacheForTable("candidates");
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to add candidate.");
      throw err;
    }
  };

  const recordStageHistory = async (candidate: CandidateRow, toStage: string, notes: string) => {
    try {
      await tablesDB.createRow({
        databaseId: DATABASE_ID,
        tableId: "candidate_stage_history",
        rowId: ID.unique(),
        data: {
          company_id: companyId,
          candidate_id: candidate.$id,
          from_stage: candidate.current_stage,
          to_stage: toStage,
          changed_by: user?.$id || "",
          notes: notes || "",
          created_at: new Date().toISOString(),
        },
        permissions: [
          ...teamPermission("read", companyId, teamAllRoles()),
          ...teamPermission("delete", companyId, teamAdminRoles()),
        ],
      });
      await invalidateCacheForTable("candidate_stage_history");
    } catch (err: any) { Alert.alert("Error", err?.message || "Failed to record stage change."); }
  };

  const handleAdvance = async (toStage: string, notes: string) => {
    if (!advanceCandidate) return;
    try {
      await tablesDB.updateRow({
        databaseId: DATABASE_ID,
        tableId: "candidates",
        rowId: advanceCandidate.$id,
        data: { current_stage: toStage },
      });
      await recordStageHistory(advanceCandidate, toStage, notes);
      if (notes) {
        await tablesDB.updateRow({
          databaseId: DATABASE_ID,
          tableId: "candidates",
          rowId: advanceCandidate.$id,
          data: { notes },
        });
      }
      await invalidateCacheForTable("candidates");
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to advance candidate.");
      throw err;
    }
  };

  const handleReject = async (notes: string) => {
    if (!advanceCandidate) return;
    try {
      await tablesDB.updateRow({
        databaseId: DATABASE_ID,
        tableId: "candidates",
        rowId: advanceCandidate.$id,
        data: { current_stage: "rejected" },
      });
      await recordStageHistory(advanceCandidate, "rejected", notes);
      if (notes) {
        await tablesDB.updateRow({
          databaseId: DATABASE_ID,
          tableId: "candidates",
          rowId: advanceCandidate.$id,
          data: { notes },
        });
      }
      await invalidateCacheForTable("candidates");
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to reject candidate.");
      throw err;
    }
  };

  const handleHire = async () => {
    if (!advanceCandidate) return;
    try {
      await tablesDB.updateRow({
        databaseId: DATABASE_ID,
        tableId: "candidates",
        rowId: advanceCandidate.$id,
        data: {
          current_stage: "hired",
          hired_at: new Date().toISOString(),
        },
      });
      await recordStageHistory(advanceCandidate, "hired", "Hired");
      try {
        await teams.createMembership({
          teamId: companyId,
          email: advanceCandidate.email,
          roles: ["employee"],
          name: advanceCandidate.full_name,
          url: "keystone://accept-invite",
        });
      } catch (inviteErr: any) {
        Alert.alert(
          "Hired — Invite Warning",
          `Candidate marked as hired, but invite failed: ${inviteErr.message || "unknown error"}. You can re-invite from the Employees screen.`
        );
      }
      await invalidateCacheForTable("candidates");
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to hire candidate.");
      throw err;
    }
  };

  const handleAddPosition = () => {
    Alert.alert("New Position", "Coming soon — use the onboarding builder to create positions.");
  };

  const renderItem = ({ item }: { item: CandidateRow }) => {
    const position = item.position_id ? positionMap[item.position_id] : null;
    return (
      <CandidateCard
        candidate={item}
        position={position}
        expanded={expandedId === item.$id}
        canManage={canManage}
        onToggle={() => handleToggle(item.$id)}
        onAdvance={() => setAdvanceCandidate(item)}
        onReject={() => setAdvanceCandidate(item)}
        onHire={() => {
          setAdvanceCandidate(item);
        }}
        notesInput={notesMap[item.$id] || ""}
        onNotesChange={(notes) => handleNotesChange(item, notes)}
        onNotesBlur={() => handleNotesBlur(item)}
      />
    );
  };

  if (!featureEnabled) {
    return (
      <View className="flex-1 bg-background">
        <StatusBar />
        <View style={{ flex: 1, paddingTop: insets.top }}>
          <RecruitmentHeader
            onBack={() => router.back()}
            showAddButton={false}
          />
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 24 }}>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 20,
                color: foreground,
                textAlign: "center",
              }}
            >
              Recruitment is disabled
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 13,
                color: muted,
                textAlign: "center",
                marginTop: 8,
                lineHeight: 18,
              }}
            >
              Contact your company owner to enable the recruitment feature.
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList
          data={candidates || []}
          keyExtractor={(item) => item.$id}
          renderItem={renderItem}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          ListHeaderComponent={
            <View>
              <RecruitmentHeader
                onBack={() => router.back()}
                onAddCandidate={() => setIsAddOpen(true)}
                showAddButton={canManage}
              />
              <PipelineStats counts={pipelineCounts} />
              {/* Partial-data disclaimer: pipeline counts reflect the first
                  25 candidates (the loaded page). For companies with more,
                  tap Load More. */}
              {hasMore && (candidates?.length || 0) > 0 && (
                <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted, textAlign: "center", marginTop: 6, paddingHorizontal: 20 }}>
                  Showing first {candidates?.length || 0} candidates — tap Load More for the rest.
                </Text>
              )}
              <StageFilter activeStage={activeStage} onChange={setActiveStage} />
              {candidatesLoading && (
                <View style={{ alignItems: "center", paddingVertical: 20 }}>
                  <ActivityIndicator color="#FF5A1F" size="large" />
                </View>
              )}
            </View>
          }
          ListEmptyComponent={
            !candidatesLoading ? (
              <View
                style={{
                  alignItems: "center",
                  paddingVertical: 40,
                  paddingHorizontal: 20,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 14,
                    color: muted,
                    textAlign: "center",
                    lineHeight: 20,
                  }}
                >
                  No candidates in this stage yet.
                </Text>
              </View>
            ) : null
          }
          ListFooterComponent={
            <>
              {hasMore ? (
                <Pressable onPress={loadMore} style={{ alignItems: "center", paddingVertical: 16 }}>
                  <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FF5A1F" }}>Load More</Text>
                </Pressable>
              ) : null}
              <OpenPositions
                positions={positions || []}
                onAddPosition={handleAddPosition}
                canManage={canManage}
                isLoading={positionsLoading}
                hasMore={positionsHasMore}
                onLoadMore={positionsLoadMore}
              />
            </>
          }
          onRefresh={refetch}
          refreshing={candidatesLoading}
          contentContainerStyle={{ paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
        />
      </View>

      <AddCandidateSheet
        isOpen={isAddOpen}
        onOpenChange={setIsAddOpen}
        positions={positions || []}
        onSubmit={handleAddCandidate}
        existingEmails={existingEmails}
      />

      <AdvanceCandidateSheet
        isOpen={!!advanceCandidate}
        onOpenChange={(open) => {
          if (!open) setAdvanceCandidate(null);
        }}
        candidate={advanceCandidate}
        history={stageHistory || []}
        onAdvance={handleAdvance}
        onReject={handleReject}
        onHire={handleHire}
      />
    </View>
  );
}
