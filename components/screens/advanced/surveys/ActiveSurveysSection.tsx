import React from "react";
import { View, Text, Pressable } from "react-native";
import { useThemeColor } from "heroui-native";
import { formatDate, isActive, type SurveyRow } from "./data";

type Props = { surveys: SurveyRow[]; hasResponded: (surveyId: string) => boolean; onRespond: (survey: SurveyRow) => void; canCreate: boolean; onCreate: () => void };

const ActiveSurveysSection = ({ surveys, hasResponded, onRespond, canCreate, onCreate }: Props) => {
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const active = surveys.filter(isActive);
  return (
    <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 17, color: foreground }}>Active Surveys</Text>
        {canCreate && <Pressable onPress={onCreate} hitSlop={8}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: "#FF5A1F" }}>Create</Text></Pressable>}
      </View>
      {active.length === 0 ? (
        <View style={{ backgroundColor: surface, borderRadius: 16, padding: 24, alignItems: "center" }}><Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted }}>No active surveys.</Text></View>
      ) : active.map((s) => (
        <View key={s.$id} style={{ backgroundColor: surface, borderRadius: 16, padding: 14, marginBottom: 10, gap: 8 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: foreground }} numberOfLines={2}>{s.title}</Text>
              {s.description ? <Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: muted }} numberOfLines={2}>{s.description}</Text> : null}
              <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted, marginTop: 4 }}>{formatDate(s.start_date)} – {formatDate(s.end_date)} · {s.response_count} response{s.response_count === 1 ? "" : "s"}{s.is_anonymous ? " · anonymous" : ""}</Text>
            </View>
          </View>
          {hasResponded(s.$id) ? <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: "#22C55E" }}>✓ Responded</Text> : <Pressable onPress={() => onRespond(s)} style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 10, backgroundColor: "#FF5A1F", alignSelf: "flex-start" })}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: "#FFFFFF" }}>Respond</Text></Pressable>}
        </View>
      ))}
    </View>
  );
};
export default ActiveSurveysSection;
