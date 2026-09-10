import React from "react";
import { View, Text, Pressable, TextInput, ScrollView, ActivityIndicator, Alert } from "react-native";
import { useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { DetachedBottomSheet } from "@/components/ui/DetachedBottomSheet";
import { useSession, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { ID, Permission, Role } from "react-native-appwrite";
import { teamPermission, teamAllRoles, teamAdminRoles } from "@/lib/appwrite-helpers";

const StyledFeather = withUniwind(Feather);

type Props = { isOpen: boolean; onOpenChange: (open: boolean) => void; onCreated?: () => void };

type QuestionType = "text" | "multiple_choice";

type DraftQuestion = {
  text: string;
  type: QuestionType;
  options: string[]; // only used when type === "multiple_choice"
};

const CreateSurveySheet = ({ isOpen, onOpenChange, onCreated }: Props) => {
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");
  const { user, profile } = useSession();
  const companyId = profile?.company_id || "";
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [category, setCategory] = React.useState("engagement");
  const [startDate, setStartDate] = React.useState("");
  const [endDate, setEndDate] = React.useState("");
  // Multi-question draft list. Each question has a type (text or
  // multiple_choice) and (for multiple_choice) an options array.
  // Previously the sheet hardcoded a single text question — now it
  // supports any number of either type, and the resulting
  // questions_json is rendered correctly by RespondSheet (which
  // already supported q.options).
  const [questions, setQuestions] = React.useState<DraftQuestion[]>([
    { text: "", type: "text", options: [] },
  ]);
  const [isAnonymous, setIsAnonymous] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (!isOpen) {
      setTitle("");
      setDescription("");
      setCategory("engagement");
      setStartDate("");
      setEndDate("");
      setQuestions([{ text: "", type: "text", options: [] }]);
      setIsAnonymous(true);
    }
  }, [isOpen]);

  const updateQuestion = (i: number, patch: Partial<DraftQuestion>) => {
    setQuestions((prev) => prev.map((q, idx) => (idx === i ? { ...q, ...patch } : q)));
  };

  const addQuestion = () => {
    setQuestions((prev) => [...prev, { text: "", type: "text", options: [] }]);
  };

  const removeQuestion = (i: number) => {
    setQuestions((prev) => (prev.length === 1 ? prev : prev.filter((_, idx) => idx !== i)));
  };

  const addOption = (i: number) => {
    setQuestions((prev) => prev.map((q, idx) => (idx === i ? { ...q, options: [...q.options, ""] } : q)));
  };

  const updateOption = (qIdx: number, optIdx: number, value: string) => {
    setQuestions((prev) =>
      prev.map((q, idx) =>
        idx === qIdx ? { ...q, options: q.options.map((o, oi) => (oi === optIdx ? value : o)) } : q
      )
    );
  };

  const removeOption = (qIdx: number, optIdx: number) => {
    setQuestions((prev) =>
      prev.map((q, idx) =>
        idx === qIdx ? { ...q, options: q.options.filter((_, oi) => oi !== optIdx) } : q
      )
    );
  };

  const handleSubmit = async () => {
    if (!title.trim() || !startDate || !endDate) {
      Alert.alert("Missing fields", "Title and dates are required.");
      return;
    }
    // Validate questions: each must have text; multiple_choice needs >= 2 non-empty options
    const cleanQuestions = questions
      .map((q) => ({ ...q, text: q.text.trim(), options: q.options.map((o) => o.trim()).filter(Boolean) }))
      .filter((q) => q.text.length > 0);
    if (cleanQuestions.length === 0) {
      Alert.alert("Missing questions", "Add at least one question.");
      return;
    }
    const badMc = cleanQuestions.find((q) => q.type === "multiple_choice" && q.options.length < 2);
    if (badMc) {
      Alert.alert("Incomplete question", `"${badMc.text}" needs at least 2 options.`);
      return;
    }
    // Strip options from text-type questions (RespondSheet only reads q.options for multiple_choice)
    const serialized = cleanQuestions.map((q) => ({
      text: q.text,
      type: q.type,
      ...(q.type === "multiple_choice" ? { options: q.options } : {}),
    }));

    setSaving(true);
    try {
      await tablesDB.createRow({
        databaseId: DATABASE_ID, tableId: "surveys", rowId: ID.unique(),
        data: { company_id: companyId, title: title.trim(), description: description.trim() || null, category, status: "active", start_date: new Date(startDate).toISOString(), end_date: new Date(endDate).toISOString(), is_anonymous: isAnonymous, questions_json: JSON.stringify(serialized), response_count: 0, created_by: user?.$id || "", created_at: new Date().toISOString() },
        permissions: [Permission.read(Role.team(companyId)), ...teamPermission("update", companyId, teamAllRoles()), ...teamPermission("delete", companyId, teamAdminRoles())],
      });
      await invalidateCacheForTable("surveys");
      onOpenChange(false);
      onCreated?.();
    } catch (err: any) { Alert.alert("Error", err.message); }
    setSaving(false);
  };

  const inputStyle = { paddingVertical: 12, paddingHorizontal: 14, borderWidth: 1, borderColor: surfaceSecondary, borderRadius: 12, fontFamily: "Inter-Regular" as const, fontSize: 14, color: foreground, backgroundColor: surface };
  const categories = ["engagement", "satisfaction", "feedback", "onboarding", "wellness"];

  return (
    <DetachedBottomSheet isOpen={isOpen} onOpenChange={onOpenChange}>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
          <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 20, color: foreground }}>Create Survey</Text>
          <Pressable onPress={() => onOpenChange(false)} hitSlop={8}><StyledFeather name="x" size={22} color={muted} /></Pressable>
        </View>
        <View style={{ gap: 14 }}>
          <View><Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground, marginBottom: 6 }}>Title *</Text><TextInput value={title} onChangeText={setTitle} placeholder="Q1 Engagement Survey" placeholderTextColor="#C4C4BE" style={inputStyle} /></View>
          <View><Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground, marginBottom: 6 }}>Description</Text><TextInput value={description} onChangeText={setDescription} placeholder="Brief description" placeholderTextColor="#C4C4BE" multiline style={[inputStyle, { minHeight: 50, textAlignVertical: "top" }]} /></View>
          <View><Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground, marginBottom: 6 }}>Category</Text><View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>{categories.map((c) => { const active = category === c; return <Pressable key={c} onPress={() => setCategory(c)} style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 16, borderWidth: 1.5, borderColor: active ? "#FF5A1F" : surfaceSecondary, backgroundColor: active ? "rgba(255,90,31,0.08)" : surface })}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: active ? "#FF5A1F" : foreground }}>{c}</Text></Pressable>; })}</View></View>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <View style={{ flex: 1 }}><Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground, marginBottom: 6 }}>Start *</Text><TextInput value={startDate} onChangeText={setStartDate} placeholder="2026-01-01" placeholderTextColor="#C4C4BE" style={inputStyle} /></View>
            <View style={{ flex: 1 }}><Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground, marginBottom: 6 }}>End *</Text><TextInput value={endDate} onChangeText={setEndDate} placeholder="2026-01-31" placeholderTextColor="#C4C4BE" style={inputStyle} /></View>
          </View>

          {/* ─── Questions ───────────────────────────────────────── */}
          <View style={{ gap: 14 }}>
            <Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground }}>Questions *</Text>
            {questions.map((q, i) => (
              <View key={i} style={{ gap: 8, padding: 12, borderWidth: 1, borderColor: surfaceSecondary, borderRadius: 14, backgroundColor: surface }}>
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                  <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: muted }}>Question {i + 1}</Text>
                  {questions.length > 1 && (
                    <Pressable onPress={() => removeQuestion(i)} hitSlop={8}>
                      <StyledFeather name="trash-2" size={16} color="#EF4444" />
                    </Pressable>
                  )}
                </View>
                <TextInput
                  value={q.text}
                  onChangeText={(t) => updateQuestion(i, { text: t })}
                  placeholder="How satisfied are you with your role?"
                  placeholderTextColor="#C4C4BE"
                  multiline
                  style={[inputStyle, { minHeight: 50, textAlignVertical: "top" }]}
                />
                {/* Question type picker — text vs multiple choice */}
                <View style={{ flexDirection: "row", gap: 8, marginTop: 4 }}>
                  {(["text", "multiple_choice"] as const).map((t) => {
                    const active = q.type === t;
                    return (
                      <Pressable
                        key={t}
                        onPress={() => updateQuestion(i, { type: t })}
                        style={({ pressed }) => ({
                          opacity: pressed ? 0.9 : 1,
                          paddingVertical: 7,
                          paddingHorizontal: 12,
                          borderRadius: 12,
                          borderWidth: 1.5,
                          borderColor: active ? "#FF5A1F" : surfaceSecondary,
                          backgroundColor: active ? "rgba(255,90,31,0.08)" : surface,
                        })}
                      >
                        <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 11, color: active ? "#FF5A1F" : foreground }}>
                          {t === "text" ? "Text answer" : "Multiple choice"}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
                {/* Options editor — only for multiple_choice */}
                {q.type === "multiple_choice" && (
                  <View style={{ gap: 6, marginTop: 6 }}>
                    {q.options.map((opt, oi) => (
                      <View key={oi} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                        <TextInput
                          value={opt}
                          onChangeText={(v) => updateOption(i, oi, v)}
                          placeholder={`Option ${oi + 1}`}
                          placeholderTextColor="#C4C4BE"
                          style={[inputStyle, { flex: 1, minHeight: 40, paddingVertical: 8 }]}
                        />
                        {q.options.length > 2 && (
                          <Pressable onPress={() => removeOption(i, oi)} hitSlop={8}>
                            <StyledFeather name="x" size={16} color="#EF4444" />
                          </Pressable>
                        )}
                      </View>
                    ))}
                    <Pressable onPress={() => addOption(i)} style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 6 }}>
                      <StyledFeather name="plus" size={14} color="#FF5A1F" />
                      <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: "#FF5A1F" }}>Add option</Text>
                    </Pressable>
                    {q.options.length > 0 && q.options.length < 2 && (
                      <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: "#F59E0B" }}>Need at least 2 options.</Text>
                    )}
                  </View>
                )}
              </View>
            ))}
            <Pressable onPress={addQuestion} style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 10, borderWidth: 1.5, borderColor: surfaceSecondary, borderStyle: "dashed", borderRadius: 14 }}>
              <StyledFeather name="plus" size={16} color="#FF5A1F" />
              <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: "#FF5A1F" }}>Add question</Text>
            </Pressable>
          </View>

          <Pressable onPress={() => setIsAnonymous((v) => !v)} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <View style={{ width: 20, height: 20, borderRadius: 6, borderWidth: 2, borderColor: isAnonymous ? "#FF5A1F" : surfaceSecondary, alignItems: "center", justifyContent: "center" }}>
              {isAnonymous && <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: "#FF5A1F" }} />}
            </View>
            <Text style={{ fontFamily: "Inter-Regular", fontSize: 14, color: foreground }}>Anonymous responses</Text>
          </Pressable>
        </View>
        <Pressable onPress={handleSubmit} disabled={saving} style={({ pressed }) => ({ marginTop: 22, paddingVertical: 14, borderRadius: 16, backgroundColor: "#FF5A1F", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, opacity: pressed ? 0.92 : saving ? 0.5 : 1 })}>
          {saving ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 15, color: "#FFFFFF" }}>Create Survey</Text>}
        </Pressable>
      </ScrollView>
    </DetachedBottomSheet>
  );
};
export default CreateSurveySheet;
