import React from "react";
import { View, Text, FlatList, ActivityIndicator, Alert, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { AdvancedHeader } from "@/components/screens/advanced/_shared";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { Query } from "react-native-appwrite";
import {
  ActiveSurveysSection, RespondSheet, CreateSurveySheet,
  type SurveyRow, type SurveyResponseRow,
} from "@/components/screens/advanced/surveys";

export default function SurveysScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, profile, isHR, isAdministrator, isOwner, enabledFeatures } = useSession();
  const [foreground, muted, surface, background] = useThemeColor(["foreground", "muted", "surface", "background"]);
  const companyId = profile?.company_id || "";
  const userId = user?.$id || "";
  const surveysEnabled = enabledFeatures.includes("surveys");
  const canCreate = isHR || isAdministrator || isOwner;
  const [respondSurvey, setRespondSurvey] = React.useState<SurveyRow | null>(null);
  const [showCreate, setShowCreate] = React.useState(false);

  const { data: surveysRaw, isLoading, hasMore, loadMore, refetch } = useCachedQuery("surveys", [Query.equal("company_id", companyId), Query.orderDesc("created_at"), Query.limit(25)], { ttlMs: 30_000, limit: 25 });
  const surveys = (surveysRaw || []) as SurveyRow[];

  // Survey responses are append-only; TTL bumped from 30s to 1h.
  // Higher limit for self-responses — needed for accurate hasResponded check.
  const { data: responsesRaw } = useCachedQuery("survey_responses", [Query.equal("company_id", companyId), Query.equal("user_id", userId), Query.limit(100)], { ttlMs: 60 * 60_000, limit: 100 });
  const responses = (responsesRaw || []) as SurveyResponseRow[];
  const hasResponded = (surveyId: string) => responses.some((r) => r.survey_id === surveyId);

  if (!surveysEnabled) { return (<View className="flex-1 bg-background"><StatusBar /><View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom, alignItems: "center", justifyContent: "center", paddingHorizontal: 32 }}><Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 20, color: foreground, marginBottom: 8 }}>Surveys is disabled</Text><Text style={{ fontFamily: "Inter-Regular", fontSize: 14, color: muted, textAlign: "center" }}>Enable from Company Settings.</Text></View></View>); }

  const Body = (
    <View>
      <ActiveSurveysSection surveys={surveys} hasResponded={hasResponded} onRespond={(s) => setRespondSurvey(s)} canCreate={canCreate} onCreate={() => setShowCreate(true)} />
      {isLoading && surveys.length === 0 ? <View style={{ paddingVertical: 40, alignItems: "center" }}><ActivityIndicator color="#FF5A1F" size="large" /></View> : null}
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList data={[1]} keyExtractor={() => "body"} renderItem={() => Body} ListHeaderComponent={<AdvancedHeader title="Surveys" subtitle="Pulse surveys & feedback" onBack={() => router.back()} />} ListFooterComponent={hasMore ? <Pressable onPress={loadMore} style={{ alignItems: "center", paddingVertical: 16 }}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FF5A1F" }}>Load More</Text></Pressable> : null} onRefresh={refetch} refreshing={isLoading} contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false} />
      </View>
      <RespondSheet isOpen={!!respondSurvey} onOpenChange={(o) => { if (!o) setRespondSurvey(null); }} survey={respondSurvey} hasResponded={respondSurvey ? hasResponded(respondSurvey.$id) : false} />
      <CreateSurveySheet isOpen={showCreate} onOpenChange={setShowCreate} />
    </View>
  );
}
