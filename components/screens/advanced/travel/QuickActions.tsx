import React from "react";
import { View, Text, Pressable } from "react-native";
import { useThemeColor } from "heroui-native";

type QuickActionsProps = { onNewRequest?: () => void };
const QuickActions = ({ onNewRequest }: QuickActionsProps) => {
  const surface = useThemeColor("surface");
  const foreground = useThemeColor("foreground");
  return (
    <View style={{ paddingHorizontal: 24, paddingBottom: 16 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <Pressable onPress={onNewRequest} style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.9 : 1 })}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14, borderRadius: 14, backgroundColor: "#FF5A1F" }}>
            <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: "#FFFFFF" }}>New Request</Text>
          </View>
        </Pressable>
      </View>
    </View>
  );
};
export default QuickActions;
