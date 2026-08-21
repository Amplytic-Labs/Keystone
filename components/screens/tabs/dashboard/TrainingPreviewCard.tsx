import React from "react";
import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";
import { ProgressBar } from "@/components/common/charts";

const StyledFeather = withUniwind(Feather);

const TrainingPreviewCard = () => {
  const router = useRouter();
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const accent = useThemeColor("accent");

  return (
    <View style={{ paddingHorizontal: 20, paddingBottom: 20 }}>
      <Pressable
        onPress={() => router.push("/(hr)/training")}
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
              <StyledFeather name="book-open" size={16} color={accent} />
            </View>
            <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 15, color: foreground }}>
              Training
            </Text>
          </View>
          <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 11, color: accent }}>
            1 active
          </Text>
        </View>

        <View style={{ marginBottom: 10 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground }}>
              React Native Advanced
            </Text>
            <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: accent }}>
              65%
            </Text>
          </View>
          <ProgressBar progress={65} width={280} height={6} color={accent} trackColor="rgba(255, 90, 31, 0.1)" />
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 }}>
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: mutedForeground }}>
            2 modules left
          </Text>
          <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 11, color: accent }}>
            · Continue
          </Text>
          <StyledFeather name="arrow-right" size={11} color={accent} />
        </View>
      </Pressable>
    </View>
  );
};

export default TrainingPreviewCard;
