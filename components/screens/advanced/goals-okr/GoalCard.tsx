import React from "react";
import { View, Text, FlatList } from "react-native";
import { Card, useThemeColor } from "heroui-native";
import KeyResultItem from "./KeyResultItem";
import { getStatusStyle, formatDate, type Goal, type KeyResult } from "./data";

type GoalCardProps = {
  goal: Goal;
  keyResults: KeyResult[];
  isManagerView: boolean;
  onRateKr?: (krId: string, rating: number) => void;
};

const GoalCard = ({ goal, keyResults, isManagerView, onRateKr }: GoalCardProps) => {
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const statusStyle = getStatusStyle(goal.status);
  const totalWeight = keyResults.reduce((s, kr) => s + kr.weight, 0);
  return (
    <Card className="bg-surface" style={{ borderRadius: 20, padding: 18, gap: 14, marginBottom: 12 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
        <View style={{ flex: 1, paddingRight: 12 }}>
          <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 16, color: foreground }} numberOfLines={2}>{goal.title}</Text>
          {goal.description ? <Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: muted, marginTop: 4 }} numberOfLines={2}>{goal.description}</Text> : null}
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted, marginTop: 6 }}>Due {formatDate(goal.due_date)}</Text>
        </View>
        <View style={{ backgroundColor: statusStyle.bg, borderRadius: 9999, paddingHorizontal: 10, paddingVertical: 4 }}>
          <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 11, color: statusStyle.color }}>{statusStyle.text}</Text>
        </View>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: "#EBE8E0", overflow: "hidden" }}>
          <View style={{ height: "100%", width: `${Math.min(100, Math.round(goal.progress))}%`, backgroundColor: "#FF5A1F", borderRadius: 3 }} />
        </View>
        <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 14, color: foreground }}>{Math.round(goal.progress)}%</Text>
      </View>
      {goal.final_rating != null && <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: "#FF5A1F" }}>Final Rating: {(goal.final_rating ?? 0).toFixed(1)} / 5.0</Text>}
      {keyResults.length > 0 ? (
        <View style={{ gap: 4 }}>
          <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: muted, textTransform: "uppercase" }}>Key Results ({keyResults.length}) · weights {totalWeight}%</Text>
          {keyResults.map((kr, i) => <KeyResultItem key={kr.$id} kr={kr} index={i} total={keyResults.length} showRating={isManagerView || kr.rating != null} onRateChange={(r) => onRateKr?.(kr.$id, r)} />)}
        </View>
      ) : <Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: muted, paddingVertical: 8 }}>No key results yet.</Text>}
    </Card>
  );
};
export default GoalCard;
