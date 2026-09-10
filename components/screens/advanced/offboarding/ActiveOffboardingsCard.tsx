import React from "react";
import { View, Text, Pressable } from "react-native";
import { useThemeColor } from "heroui-native";
import { computeInitials, daysUntil, type OffboardingCase } from "./data";

type Props = {
  cases: OffboardingCase[];
  usersById: (id: string) => { full_name: string; job_title?: string | null } | null;
  selectedCaseId?: string | null;
  onSelect: (c: OffboardingCase) => void;
};

const ActiveOffboardingsCard = ({ cases, usersById, selectedCaseId, onSelect }: Props) => {
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");
  const surface = useThemeColor("surface");
  if (cases.length === 0) return <View style={{ paddingHorizontal: 24, paddingBottom: 20 }}><Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 17, color: foreground, marginBottom: 12 }}>Active Offboardings</Text><View style={{ backgroundColor: surface, borderRadius: 20, padding: 24, alignItems: "center" }}><Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted }}>No active offboarding cases.</Text></View></View>;
  return (
    <View style={{ paddingHorizontal: 24, paddingBottom: 20 }}>
      <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 17, color: foreground, marginBottom: 12 }}>Active Offboardings ({cases.length})</Text>
      <View style={{ gap: 10 }}>
        {cases.map((c) => {
          const u = usersById(c.user_id);
          const days = daysUntil(c.last_working_date);
          const isSelected = selectedCaseId === c.$id;
          return (
            <Pressable key={c.$id} onPress={() => onSelect(c)} style={({ pressed }) => ({ opacity: pressed ? 0.95 : 1 })}>
              <View style={{ backgroundColor: isSelected ? "#0E0F0C" : surface, borderRadius: 16, padding: 14, flexDirection: "row", alignItems: "center", gap: 12, borderWidth: isSelected ? 0 : 1, borderColor: "#EBE8E0" }}>
                <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: "#FF5A1F", alignItems: "center", justifyContent: "center" }}><Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 13, color: "#FFFFFF" }}>{computeInitials(u?.full_name || "?")}</Text></View>
                <View style={{ flex: 1 }}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: isSelected ? "#FFFFFF" : foreground }} numberOfLines={1}>{u?.full_name || "Unknown"}</Text><Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: isSelected ? "rgba(255,255,255,0.6)" : muted }}>{days > 0 ? `${days} days left` : "Last day passed"}</Text></View>
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 11, color: isSelected ? "#FF5A1F" : "#8A8A82", textTransform: "capitalize" }}>{c.current_step.replace(/_/g, " ")}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};
export default ActiveOffboardingsCard;
