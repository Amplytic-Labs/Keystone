import React from "react";
import { apiUrl } from "@/lib/api-url";
import { View, Text, FlatList, ActivityIndicator, Alert, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID, account } from "@/components/common/SessionProvider";
import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { Query } from "react-native-appwrite";
import {
  Header, ActiveOffboardingsCard, OffboardingPipeline, AssetChecklist,
  ExitInterviewCard, ActionButtons, InitiateOffboardingSheet,
  formatDate, computeInitials, type OffboardingCase, type OffboardingAsset,
} from "@/components/screens/advanced/offboarding";

export default function OffboardingScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, profile, isHR, isAdministrator, isOwner, enabledFeatures } = useSession();
  const [foreground, muted, surface, background] = useThemeColor(["foreground", "muted", "surface", "background"]);
  const companyId = profile?.company_id || "";
  const canManage = isHR || isAdministrator || isOwner;
  const canComplete = isAdministrator || isOwner;
  const offboardingEnabled = enabledFeatures.includes("offboarding");
  const [selectedCase, setSelectedCase] = React.useState<OffboardingCase | null>(null);
  const [showInitiate, setShowInitiate] = React.useState(false);
  const [busyAssetId, setBusyAssetId] = React.useState<string | null>(null);

  const { data: casesRaw, isLoading, hasMore, loadMore } = useCachedQuery("offboarding_cases", [Query.equal("company_id", companyId), Query.notEqual("status", "completed"), Query.orderDesc("created_at"), Query.limit(25)], { ttlMs: 30_000, limit: 25 });
  const cases = (casesRaw || []) as OffboardingCase[];

  // Load active employees with a higher limit so we don't miss users
  // beyond row 25. The general users query below uses Query.limit(100)
  // — this fixes the bug where the InitiateOffboardingSheet would show
  // "Unknown" for employees beyond row 25 of the alphabetically-sorted
  // active list (e.g. companies with > 25 employees, where everyone
  // whose last name starts with M-Z was invisible).
  const { data: usersRaw } = useCachedQuery("users", [Query.equal("company_id", companyId), Query.equal("employment_status", "active"), Query.orderAsc("full_name"), Query.limit(100)], { ttlMs: 60_000, limit: 100 });
  const users = (usersRaw || []) as Array<{ $id: string; full_name: string; job_title?: string | null; employment_status: string }>;
  const usersById = (id: string) => users.find((u) => u.$id === id) || null;
  // Offboarding should be initiated for ACTIVE employees (termination is
  // the OUTCOME of finalize, not a prerequisite). The InitiateOffboardingSheet
  // lists users eligible for offboarding = active employees not already
  // in an in-progress offboarding case.
  const activeUserIds = new Set(cases.map((c) => c.user_id));
  const offboardableUsers = users.filter((u) => !activeUserIds.has(u.$id));

  const { data: assetsRaw } = useCachedQuery("offboarding_assets", [Query.equal("company_id", companyId), ...(selectedCase ? [Query.equal("case_id", selectedCase.$id)] : []), Query.orderDesc("created_at"), Query.limit(25)], { ttlMs: 30_000, limit: 25, enabled: !!selectedCase });
  const assets = (assetsRaw || []) as OffboardingAsset[];

  const handleMarkReturned = async (a: OffboardingAsset) => {
    setBusyAssetId(a.$id);
    try {
      await tablesDB.updateRow({ databaseId: DATABASE_ID, tableId: "offboarding_assets", rowId: a.$id, data: { is_returned: true, returned_at: new Date().toISOString() } });
      if (selectedCase && assets.every((x) => x.$id === a.$id || x.is_returned)) {
        await tablesDB.updateRow({ databaseId: DATABASE_ID, tableId: "offboarding_cases", rowId: selectedCase.$id, data: { current_step: "exit_interview" } });
      }
    } catch (err: any) { Alert.alert("Error", err.message); }
    setBusyAssetId(null);
  };

  const handleScheduleExit = async () => {
    if (!selectedCase) return;
    const date = new Date(); date.setDate(date.getDate() + 3);
    try { await tablesDB.updateRow({ databaseId: DATABASE_ID, tableId: "offboarding_cases", rowId: selectedCase.$id, data: { exit_interview_at: date.toISOString(), exit_interview_with: user?.$id || "" } }); } catch (err: any) { Alert.alert("Error", err.message); }
  };

  const handleComplete = async () => {
    if (!selectedCase) return;
    // Per docs §2.4 + 08-screen-gaps.md §2.4, finalize must call the
    // /api/offboarding/:id/finalize Tier 1 endpoint — it does server-side
    // work the client can't: delete target user's sessions + rewrite RLS.
    try {
      const jwtRes = await account.createJWT();
      const response = await fetch(apiUrl(`/api/offboarding/${selectedCase.$id}/finalize`), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${jwtRes.jwt}`,
          "Content-Type": "application/json",
        },
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.message || errData.error || `Finalize failed (${response.status})`);
      }
      // Invalidate cache so the cases list refreshes
      await invalidateCacheForTable("offboarding_cases");
      setSelectedCase(null);
      Alert.alert("Done", "Offboarding finalized — access revoked.");
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to finalize offboarding.");
    }
  };

  if (!offboardingEnabled) { return (<View className="flex-1 bg-background"><StatusBar /><View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom, alignItems: "center", justifyContent: "center", paddingHorizontal: 32 }}><Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 20, color: foreground, marginBottom: 8 }}>Offboarding is disabled</Text><Text style={{ fontFamily: "Inter-Regular", fontSize: 14, color: muted, textAlign: "center" }}>Enable from Company Settings.</Text></View></View>); }

  const selectedUser = selectedCase ? usersById(selectedCase.user_id) : null;

  const Body = (
    <View>
      <ActiveOffboardingsCard cases={cases} usersById={usersById} selectedCaseId={selectedCase?.$id || null} onSelect={(c) => setSelectedCase(c)} />
      {selectedCase ? (
        <View>
          <View style={{ paddingHorizontal: 24, paddingBottom: 16 }}>
            <View style={{ backgroundColor: "#0E0F0C", borderRadius: 20, padding: 18, flexDirection: "row", alignItems: "center", gap: 14 }}>
              <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: "#FF5A1F", alignItems: "center", justifyContent: "center" }}><Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 16, color: "#FFFFFF" }}>{computeInitials(selectedUser?.full_name || "?")}</Text></View>
              <View style={{ flex: 1 }}><Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 16, color: "#FFFFFF" }}>{selectedUser?.full_name || "Unknown"}</Text><Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: "rgba(255,255,255,0.6)" }}>{selectedCase.reason} · Last day {formatDate(selectedCase.last_working_date)}</Text></View>
            </View>
          </View>
          <OffboardingPipeline currentStep={selectedCase.current_step} />
          <AssetChecklist assets={assets} onMarkReturned={handleMarkReturned} busyAssetId={busyAssetId} />
          <ExitInterviewCard caseRow={selectedCase} interviewerName={selectedCase.exit_interview_with ? usersById(selectedCase.exit_interview_with)?.full_name : null} onSchedule={handleScheduleExit} />
          {canComplete && <ActionButtons canComplete={true} onComplete={handleComplete} onInitiate={canManage ? () => setShowInitiate(true) : () => {}} canInitiate={canManage} />}
        </View>
      ) : <View style={{ paddingHorizontal: 24, paddingBottom: 20 }}><Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, textAlign: "center", paddingVertical: 24 }}>Select a case to view details.</Text></View>}
      {!selectedCase && canManage && <ActionButtons canComplete={false} onComplete={() => {}} onInitiate={() => setShowInitiate(true)} canInitiate={true} />}
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList data={[1]} keyExtractor={() => "body"} renderItem={() => Body} ListHeaderComponent={<Header onBack={() => router.back()} onBellPress={() => {}} />} ListFooterComponent={hasMore ? <Pressable onPress={loadMore} style={{ alignItems: "center", paddingVertical: 16 }}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FF5A1F" }}>Load More</Text></Pressable> : null} contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false} />
      </View>
      <InitiateOffboardingSheet isOpen={showInitiate} onOpenChange={setShowInitiate} terminatedUsers={offboardableUsers} />
    </View>
  );
}
