import React from "react";
import { View, Text, Pressable, TextInput, ScrollView, ActivityIndicator, Alert } from "react-native";
import { useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { DetachedBottomSheet } from "@/components/ui/DetachedBottomSheet";
import { useSession, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { ID, Permission, Role } from "react-native-appwrite";
import { teamPermission, teamAllRoles } from "@/lib/appwrite-helpers";
import { CURRENCIES } from "./data";

const StyledFeather = withUniwind(Feather);

type NewTripSheetProps = { isOpen: boolean; onOpenChange: (open: boolean) => void; onCreated?: () => void };

const NewTripSheet = ({ isOpen, onOpenChange, onCreated }: NewTripSheetProps) => {
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");
  const { user, profile } = useSession();
  const companyId = profile?.company_id || "";
  const [title, setTitle] = React.useState("");
  const [destination, setDestination] = React.useState("");
  const [purpose, setPurpose] = React.useState("");
  const [startDate, setStartDate] = React.useState("");
  const [endDate, setEndDate] = React.useState("");
  const [estimatedCost, setEstimatedCost] = React.useState("");
  const [currency, setCurrency] = React.useState("USD");
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => { if (!isOpen) { setTitle(""); setDestination(""); setPurpose(""); setStartDate(""); setEndDate(""); setEstimatedCost(""); setCurrency("USD"); } }, [isOpen]);

  const inputStyle = { paddingVertical: 12, paddingHorizontal: 14, borderWidth: 1, borderColor: surfaceSecondary, borderRadius: 12, fontFamily: "Inter-Regular" as const, fontSize: 14, color: foreground, backgroundColor: surface };

  const handleSubmit = async () => {
    if (!title.trim() || !destination.trim() || !startDate || !endDate) { Alert.alert("Missing fields", "Title, destination, and dates are required."); return; }
    setSaving(true);
    try {
      await tablesDB.createRow({
        databaseId: DATABASE_ID, tableId: "travel_trips", rowId: ID.unique(),
        data: { company_id: companyId, user_id: user?.$id || "", title: title.trim(), destination: destination.trim(), purpose: purpose.trim() || "Other", start_date: new Date(startDate).toISOString(), end_date: new Date(endDate).toISOString(), estimated_cost: estimatedCost ? Math.round(parseFloat(estimatedCost) * 100) : 0, currency, status: "pending", created_at: new Date().toISOString() },
        permissions: [
          Permission.read(Role.user(user?.$id || "")),
          Permission.update(Role.user(user?.$id || "")),
          // All company members can read travel trips — managers need to
          // see their direct reports' trips for approval. Previously only
          // granted read to hr/admin/owner, blocking managers from the
          // Pending tab.
          Permission.read(Role.team(companyId)),
          ...teamPermission("update", companyId, teamAllRoles()),
          ...teamPermission("delete", companyId, teamAllRoles()),
        ],
      });
      await invalidateCacheForTable("travel_trips");
      onOpenChange(false);
      onCreated?.();
    } catch (err: any) { Alert.alert("Error", err.message); }
    setSaving(false);
  };

  return (
    <DetachedBottomSheet isOpen={isOpen} onOpenChange={onOpenChange}>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
          <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 20, color: foreground }}>New Travel Request</Text>
          <Pressable onPress={() => onOpenChange(false)} hitSlop={8}><StyledFeather name="x" size={22} color={muted} /></Pressable>
        </View>
        <View style={{ gap: 14 }}>
          <View><Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground, marginBottom: 6 }}>Title *</Text><TextInput value={title} onChangeText={setTitle} placeholder="SF Client Presentation" placeholderTextColor="#C4C4BE" style={inputStyle} /></View>
          <View><Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground, marginBottom: 6 }}>Destination *</Text><TextInput value={destination} onChangeText={setDestination} placeholder="San Francisco" placeholderTextColor="#C4C4BE" style={inputStyle} /></View>
          <View><Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground, marginBottom: 6 }}>Purpose</Text><TextInput value={purpose} onChangeText={setPurpose} placeholder="Client meeting" placeholderTextColor="#C4C4BE" style={inputStyle} /></View>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <View style={{ flex: 1 }}><Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground, marginBottom: 6 }}>Start *</Text><TextInput value={startDate} onChangeText={setStartDate} placeholder="2026-03-15" placeholderTextColor="#C4C4BE" style={inputStyle} /></View>
            <View style={{ flex: 1 }}><Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground, marginBottom: 6 }}>End *</Text><TextInput value={endDate} onChangeText={setEndDate} placeholder="2026-03-18" placeholderTextColor="#C4C4BE" style={inputStyle} /></View>
          </View>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <View style={{ flex: 1 }}><Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground, marginBottom: 6 }}>Est. Cost</Text><TextInput value={estimatedCost} onChangeText={setEstimatedCost} placeholder="2500" keyboardType="numeric" placeholderTextColor="#C4C4BE" style={inputStyle} /></View>
            <View style={{ flex: 1 }}><Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground, marginBottom: 6 }}>Currency</Text><View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>{CURRENCIES.slice(0, 4).map((c) => { const active = currency === c; return <Pressable key={c} onPress={() => setCurrency(c)} style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1.5, borderColor: active ? "#FF5A1F" : surfaceSecondary, backgroundColor: active ? "rgba(255,90,31,0.08)" : surface })}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: active ? "#FF5A1F" : foreground }}>{c}</Text></Pressable>; })}</View></View>
          </View>
        </View>
        <Pressable onPress={handleSubmit} disabled={saving} style={({ pressed }) => ({ marginTop: 22, paddingVertical: 14, borderRadius: 16, backgroundColor: "#FF5A1F", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, opacity: pressed ? 0.92 : saving ? 0.5 : 1 })}>
          {saving ? <ActivityIndicator color="#FFFFFF" size="small" /> : <><StyledFeather name="send" size={18} color="#FFFFFF" /><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 15, color: "#FFFFFF" }}>Submit</Text></>}
        </Pressable>
      </ScrollView>
    </DetachedBottomSheet>
  );
};
export default NewTripSheet;
