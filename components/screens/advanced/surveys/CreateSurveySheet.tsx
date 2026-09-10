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
  const [question, setQuestion] = React.useState("");
  const [isAnonymous, setIsAnonymous] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => { if (!isOpen) { setTitle(""); setDescription(""); setCategory("engagement"); setStartDate(""); setEndDate(""); setQuestion(""); setIsAnonymous(true); } }, [isOpen]);

  const handleSubmit = async () => {
    if (!title.trim() || !startDate || !endDate || !question.trim()) { Alert.alert("Missing fields", "Title, dates, and at least one question are required."); return; }
    setSaving(true);
    try {
      const questions = [{ text: question.trim(), type: "text" }];
      await tablesDB.createRow({
        databaseId: DATABASE_ID, tableId: "surveys", rowId: ID.unique(),
        data: { company_id: companyId, title: title.trim(), description: description.trim() || null, category, status: "active", start_date: new Date(startDate).toISOString(), end_date: new Date(endDate).toISOString(), is_anonymous: isAnonymous, questions_json: JSON.stringify(questions), response_count: 0, created_by: user?.$id || "", created_at: new Date().toISOString() },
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
          <View><Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground, marginBottom: 6 }}>Question *</Text><TextInput value={question} onChangeText={setQuestion} placeholder="How satisfied are you with your role?" placeholderTextColor="#C4C4BE" multiline style={[inputStyle, { minHeight: 60, textAlignVertical: "top" }]} /></View>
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
