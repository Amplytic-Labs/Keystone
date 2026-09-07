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
import { computeInitials } from "./data";

const StyledFeather = withUniwind(Feather);

type Props = { isOpen: boolean; onOpenChange: (open: boolean) => void; terminatedUsers: Array<{ $id: string; full_name: string; job_title?: string | null }> };

const InitiateOffboardingSheet = ({ isOpen, onOpenChange, terminatedUsers }: Props) => {
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");
  const { user, profile } = useSession();
  const companyId = profile?.company_id || "";
  const [selectedUserId, setSelectedUserId] = React.useState("");
  const [reason, setReason] = React.useState("");
  const [lastDay, setLastDay] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => { if (!isOpen) { setSelectedUserId(""); setReason(""); setLastDay(""); } }, [isOpen]);

  const handleSubmit = async () => {
    if (!selectedUserId || !lastDay) { Alert.alert("Missing fields", "Employee and last working date are required."); return; }
    setSaving(true);
    try {
      await tablesDB.createRow({
        databaseId: DATABASE_ID, tableId: "offboarding_cases", rowId: ID.unique(),
        data: { company_id: companyId, user_id: selectedUserId, initiated_by: user?.$id || "", reason: reason.trim() || "Not specified", last_working_date: new Date(lastDay).toISOString(), status: "in_progress", current_step: "initiated", created_at: new Date().toISOString() },
        permissions: [Permission.read(Role.user(selectedUserId)), ...teamPermission("read", companyId, teamAllRoles()), ...teamPermission("update", companyId, teamAllRoles()), ...teamPermission("delete", companyId, ["administrator", "owner"])],
      });
      await invalidateCacheForTable("offboarding_cases");
      onOpenChange(false);
    } catch (err: any) { Alert.alert("Error", err.message); }
    setSaving(false);
  };

  const inputStyle = { paddingVertical: 12, paddingHorizontal: 14, borderWidth: 1, borderColor: surfaceSecondary, borderRadius: 12, fontFamily: "Inter-Regular" as const, fontSize: 14, color: foreground, backgroundColor: surface };

  return (
    <DetachedBottomSheet isOpen={isOpen} onOpenChange={onOpenChange}>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
          <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 20, color: foreground }}>Initiate Offboarding</Text>
          <Pressable onPress={() => onOpenChange(false)} hitSlop={8}><StyledFeather name="x" size={22} color={muted} /></Pressable>
        </View>
        <View style={{ gap: 14 }}>
          <View>
            <Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground, marginBottom: 6 }}>Employee *</Text>
            {terminatedUsers.length === 0 ? <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, paddingVertical: 16, textAlign: "center" }}>No terminated employees. Terminate from Employee Management first.</Text> : (
              <ScrollView style={{ maxHeight: 240 }} showsVerticalScrollIndicator={false}>
                {terminatedUsers.map((u) => { const active = selectedUserId === u.$id; return (
                  <Pressable key={u.$id} onPress={() => setSelectedUserId(u.$id)} style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1.5, borderColor: active ? "#FF5A1F" : surfaceSecondary, backgroundColor: active ? "rgba(255,90,31,0.08)" : surface, marginBottom: 8, flexDirection: "row", alignItems: "center", justifyContent: "space-between" })}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}><View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: "#FF5A1F", alignItems: "center", justifyContent: "center" }}><Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 13, color: "#FFFFFF" }}>{computeInitials(u.full_name)}</Text></View><View><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: foreground }}>{u.full_name}</Text><Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: muted }}>{u.job_title || "—"}</Text></View></View>
                    {active && <StyledFeather name="check-circle" size={20} color="#FF5A1F" />}
                  </Pressable>
                ); })}
              </ScrollView>
            )}
          </View>
          <View><Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground, marginBottom: 6 }}>Reason</Text><TextInput value={reason} onChangeText={setReason} placeholder="Resignation / New opportunity" placeholderTextColor="#C4C4BE" style={inputStyle} /></View>
          <View><Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground, marginBottom: 6 }}>Last Working Date *</Text><TextInput value={lastDay} onChangeText={setLastDay} placeholder="2026-03-28" placeholderTextColor="#C4C4BE" style={inputStyle} /></View>
        </View>
        <Pressable onPress={handleSubmit} disabled={saving || !selectedUserId || !lastDay} style={({ pressed }) => ({ marginTop: 22, paddingVertical: 14, borderRadius: 16, backgroundColor: "#0E0F0C", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, opacity: pressed ? 0.92 : (saving || !selectedUserId || !lastDay) ? 0.5 : 1 })}>
          {saving ? <ActivityIndicator color="#FFFFFF" size="small" /> : <><StyledFeather name="user-minus" size={18} color="#FFFFFF" /><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 15, color: "#FFFFFF" }}>Initiate</Text></>}
        </Pressable>
      </ScrollView>
    </DetachedBottomSheet>
  );
};
export default InitiateOffboardingSheet;
