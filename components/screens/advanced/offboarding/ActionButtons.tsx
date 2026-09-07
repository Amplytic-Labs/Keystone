import React from "react";
import { View, Text, Pressable, Alert } from "react-native";
import { useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type Props = { canComplete: boolean; onComplete: () => void; onInitiate: () => void; canInitiate: boolean };

const ActionButtons = ({ canComplete, onComplete, onInitiate, canInitiate }: Props) => {
  return (
    <View style={{ paddingHorizontal: 24, paddingBottom: 24, gap: 10 }}>
      {canInitiate && <Pressable onPress={onInitiate} style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1, paddingVertical: 14, borderRadius: 14, backgroundColor: "#0E0F0C", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 })}><StyledFeather name="user-minus" size={18} color="#FFFFFF" /><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FFFFFF" }}>Initiate Offboarding</Text></Pressable>}
      {canComplete && <Pressable onPress={() => Alert.alert("Complete", "Mark as complete? This is irreversible.", [{ text: "Cancel", style: "cancel" }, { text: "Complete", style: "destructive", onPress: onComplete }])} style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1, paddingVertical: 14, borderRadius: 14, backgroundColor: "rgba(34,197,94,0.1)", borderWidth: 1, borderColor: "rgba(34,197,94,0.3)", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 })}><StyledFeather name="check-circle" size={18} color="#16A34A" /><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#16A34A" }}>Complete Offboarding</Text></Pressable>}
    </View>
  );
};
export default ActionButtons;
