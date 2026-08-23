import React from "react";
import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

const RecognitionPreviewCard = () => {
  const router = useRouter();
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const accent = useThemeColor("accent");

  return (
    <View style={{ paddingHorizontal: 20, paddingBottom: 20 }}>
      <Pressable
        onPress={() => router.push("/(employee)/recognition")}
        style={({ pressed }) => ({
          backgroundColor: surface,
          borderRadius: 20,
          padding: 16,
          opacity: pressed ? 0.95 : 1,
        })}
      >
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: "rgba(255, 90, 31, 0.1)", alignItems: "center", justifyContent: "center" }}>
              <StyledFeather name="award" size={16} color={accent} />
            </View>
            <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 15, color: foreground }}>
              Recognition
            </Text>
          </View>
          <View style={{ backgroundColor: "rgba(255, 90, 31, 0.1)", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 9999 }}>
            <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: accent }}>
              1,250 pts
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: "row", gap: 8 }}>
          <View style={{ flex: 1, backgroundColor: "rgba(255, 90, 31, 0.06)", borderRadius: 12, padding: 10, alignItems: "center" }}>
            <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 18, color: accent }}>
              3
            </Text>
            <Text style={{ fontFamily: "Inter-Regular", fontSize: 10, color: mutedForeground, marginTop: 2 }}>
              Badges
            </Text>
          </View>
          <View style={{ flex: 1, backgroundColor: "rgba(34, 197, 94, 0.06)", borderRadius: 12, padding: 10, alignItems: "center" }}>
            <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 18, color: "#22C55E" }}>
              12
            </Text>
            <Text style={{ fontFamily: "Inter-Regular", fontSize: 10, color: mutedForeground, marginTop: 2 }}>
              Given
            </Text>
          </View>
          <View style={{ flex: 1, backgroundColor: "rgba(168, 85, 247, 0.06)", borderRadius: 12, padding: 10, alignItems: "center" }}>
            <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 18, color: "#A855F7" }}>
              #5
            </Text>
            <Text style={{ fontFamily: "Inter-Regular", fontSize: 10, color: mutedForeground, marginTop: 2 }}>
              Rank
            </Text>
          </View>
        </View>
      </Pressable>
    </View>
  );
};

export default RecognitionPreviewCard;
