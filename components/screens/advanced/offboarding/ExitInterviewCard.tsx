import React from "react";
import { View, Text, Pressable } from "react-native";
import { useThemeColor } from "heroui-native";
import { formatDate, type OffboardingCase } from "./data";

type Props = { caseRow: OffboardingCase | null; interviewerName?: string | null; onSchedule: () => void };

const ExitInterviewCard = ({ caseRow, interviewerName, onSchedule }: Props) => {
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const scheduled = !!caseRow?.exit_interview_at;
  return (
    <View style={{ paddingHorizontal: 24, paddingBottom: 20 }}>
      <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 17, color: foreground, marginBottom: 12 }}>Exit Interview</Text>
      <View style={{ backgroundColor: surface, borderRadius: 20, padding: 16, gap: 12 }}>
        {scheduled ? (<><View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: foreground }}>{formatDate(caseRow!.exit_interview_at)}</Text></View><Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: muted }}>With {interviewerName || "HR"}</Text><Pressable onPress={onSchedule} hitSlop={8}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: "#FF5A1F" }}>Reschedule</Text></Pressable></>) : (<><Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted }}>Not scheduled yet.</Text><Pressable onPress={onSchedule} style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1, paddingVertical: 10, borderRadius: 12, backgroundColor: "#FF5A1F", alignItems: "center" })}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: "#FFFFFF" }}>Schedule</Text></Pressable></>)}
      </View>
    </View>
  );
};
export default ExitInterviewCard;
