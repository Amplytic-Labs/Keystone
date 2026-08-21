import React from "react";
import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

const HelpdeskPreviewCard = () => {
  const router = useRouter();
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const accent = useThemeColor("accent");

  return (
    <View style={{ paddingHorizontal: 20, paddingBottom: 20 }}>
      <Pressable
        onPress={() => router.push("/(advanced)/helpdesk")}
        style={({ pressed }) => ({
          backgroundColor: surface,
          borderRadius: 20,
          padding: 16,
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          opacity: pressed ? 0.95 : 1,
        })}
      >
        <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: "rgba(255, 90, 31, 0.1)", alignItems: "center", justifyContent: "center" }}>
          <StyledFeather name="help-circle" size={20} color={accent} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: foreground }}>
            Help & Support
          </Text>
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: mutedForeground, marginTop: 2 }}>
            5 open tickets · 2 resolved this week
          </Text>
        </View>
        <View style={{ backgroundColor: "rgba(255, 90, 31, 0.1)", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
          <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 11, color: accent }}>
            5
          </Text>
        </View>
      </Pressable>
    </View>
  );
};

export default HelpdeskPreviewCard;
