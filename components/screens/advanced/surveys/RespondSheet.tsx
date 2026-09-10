import React from "react";
import { View, Text, Pressable, ScrollView, ActivityIndicator, Alert, TextInput } from "react-native";
import { useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { DetachedBottomSheet } from "@/components/ui/DetachedBottomSheet";
import { useSession, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { ID, Permission, Role } from "react-native-appwrite";
import { teamPermission, teamAllRoles } from "@/lib/appwrite-helpers";
import { parseQuestions, type SurveyRow } from "./data";

const StyledFeather = withUniwind(Feather);

type Props = { isOpen: boolean; onOpenChange: (open: boolean) => void; survey: SurveyRow | null; onResponded?: () => void; hasResponded?: boolean };

const RespondSheet = ({ isOpen, onOpenChange, survey, onResponded, hasResponded }: Props) => {
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");
  const { user, profile } = useSession();
  const companyId = profile?.company_id || "";
  const [answers, setAnswers] = React.useState<Record<string, string>>({});
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => { if (!isOpen) setAnswers({}); }, [isOpen]);

  const questions = survey ? parseQuestions(survey.questions_json) : [];

  const handleSubmit = async () => {
    if (!survey) return;
    if (hasResponded) { Alert.alert("Already responded", "You have already responded to this survey."); return; }
    if (questions.some((_, i) => !answers[`q${i}`])) { Alert.alert("Incomplete", "Please answer all questions."); return; }
    setSaving(true);
    try {
      // Step 1: Create the response row (always succeeds — employee has create permission)
      // For anonymous surveys, do NOT store user_id — HR can't de-anonymize.
      const isAnonymous = survey.is_anonymous === true;
      await tablesDB.createRow({
        databaseId: DATABASE_ID, tableId: "survey_responses", rowId: ID.unique(),
        data: {
          company_id: companyId,
          survey_id: survey.$id,
          user_id: isAnonymous ? "" : (user?.$id || ""),
          answers_json: JSON.stringify(answers),
          submitted_at: new Date().toISOString(),
        },
        permissions: [
          // Self can read/update/delete (if not anonymous)
          ...(isAnonymous ? [] : [
            Permission.read(Role.user(user?.$id || "")),
            Permission.update(Role.user(user?.$id || "")),
            Permission.delete(Role.user(user?.$id || "")),
          ]),
          // HR/admin/owner can read for aggregate analytics
          ...teamPermission("read", companyId, teamAllRoles()),
        ],
      });

      // Step 2: Best-effort increment the survey's response_count.
      // This fails for regular employees because surveys table only allows
      // HR+ to update. The response itself is already saved (step 1).
      // The count will be corrected by a scheduled CF or when HR views the survey.
      try {
        await tablesDB.updateRow({ databaseId: DATABASE_ID, tableId: "surveys", rowId: survey.$id, data: { response_count: (survey.response_count || 0) + 1 } });
      } catch {
        // Expected for non-HR users — response is saved, count will be synced later
      }

      await invalidateCacheForTable("survey_responses");
      await invalidateCacheForTable("surveys");
      onOpenChange(false);
      onResponded?.();
    } catch (err: any) { Alert.alert("Error", err.message); }
    setSaving(false);
  };

  if (!survey) return null;
  const inputStyle = { paddingVertical: 12, paddingHorizontal: 14, borderWidth: 1, borderColor: surfaceSecondary, borderRadius: 12, fontFamily: "Inter-Regular" as const, fontSize: 14, color: foreground, backgroundColor: surface };

  return (
    <DetachedBottomSheet isOpen={isOpen} onOpenChange={onOpenChange}>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
          <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 20, color: foreground }}>{survey.title}</Text>
          <Pressable onPress={() => onOpenChange(false)} hitSlop={8}><StyledFeather name="x" size={22} color={muted} /></Pressable>
        </View>
        {survey.description ? <Text style={{ fontFamily: "Inter-Regular", fontSize: 14, color: muted, marginBottom: 16 }}>{survey.description}</Text> : null}
        <View style={{ gap: 16 }}>
          {questions.map((q, i) => (
            <View key={i}>
              <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: foreground, marginBottom: 8 }}>{i + 1}. {q.text}</Text>
              {q.options ? (
                <View style={{ gap: 8 }}>{q.options.map((opt) => { const active = answers[`q${i}`] === opt; return (
                  <Pressable key={opt} onPress={() => setAnswers((prev) => ({ ...prev, [`q${i}`]: opt }))} style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1.5, borderColor: active ? "#FF5A1F" : surfaceSecondary, backgroundColor: active ? "rgba(255,90,31,0.08)" : surface })}>
                    <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: active ? "#FF5A1F" : foreground }}>{opt}</Text>
                  </Pressable>
                ); })}</View>
              ) : <TextInput value={answers[`q${i}`] || ""} onChangeText={(t) => setAnswers((prev) => ({ ...prev, [`q${i}`]: t }))} placeholder="Your answer..." placeholderTextColor="#C4C4BE" multiline style={[inputStyle, { minHeight: 60, textAlignVertical: "top" }]} />}
            </View>
          ))}
        </View>
        <Pressable onPress={handleSubmit} disabled={saving} style={({ pressed }) => ({ marginTop: 22, paddingVertical: 14, borderRadius: 16, backgroundColor: "#FF5A1F", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, opacity: pressed ? 0.92 : saving ? 0.5 : 1 })}>
          {saving ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 15, color: "#FFFFFF" }}>Submit</Text>}
        </Pressable>
      </ScrollView>
    </DetachedBottomSheet>
  );
};
export default RespondSheet;
