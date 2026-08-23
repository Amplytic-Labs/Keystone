import React from "react";
import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";
import { ProgressRing } from "@/components/common/charts";

const StyledFeather = withUniwind(Feather);

const WellbeingCard = () => {
  const router = useRouter();
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const accent = useThemeColor("accent");

  return (
    <View style={{ paddingHorizontal: 20, paddingBottom: 20 }}>
      <Pressable
        onPress={() => router.push("/(employee)/wellness")}
        style={({ pressed }) => ({
          backgroundColor: "#0E0F0C",
          borderRadius: 24,
          padding: 20,
          opacity: pressed ? 0.95 : 1,
        })}
      >
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: "rgba(255, 90, 31, 0.2)", alignItems: "center", justifyContent: "center" }}>
              <StyledFeather name="heart" size={18} color="#FF5A1F" />
            </View>
            <View>
              <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 15, color: "#FFFFFF" }}>
                Wellbeing
              </Text>
              <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: "rgba(244, 242, 236, 0.5)" }}>
                Your mental health score
              </Text>
            </View>
          </View>
          <ProgressRing
            progress={78}
            size={48}
            strokeWidth={4}
            color="#FF5A1F"
            trackColor="rgba(244, 242, 236, 0.15)"
            centerLabel="78"
            centerLabelColor="#FFFFFF"
            centerSubLabelColor="rgba(244, 242, 236, 0.5)"
          />
        </View>

        <View style={{ flexDirection: "row", gap: 8 }}>
          <View style={{ flex: 1, backgroundColor: "rgba(244, 242, 236, 0.06)", borderRadius: 12, padding: 10 }}>
            <Text style={{ fontFamily: "Inter-Regular", fontSize: 10, color: "rgba(244, 242, 236, 0.5)", letterSpacing: 0.5, textTransform: "uppercase" }}>
              STREAK
            </Text>
            <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 18, color: "#FFFFFF", marginTop: 2 }}>
              12 days
            </Text>
          </View>
          <View style={{ flex: 1, backgroundColor: "rgba(244, 242, 236, 0.06)", borderRadius: 12, padding: 10 }}>
            <Text style={{ fontFamily: "Inter-Regular", fontSize: 10, color: "rgba(244, 242, 236, 0.5)", letterSpacing: 0.5, textTransform: "uppercase" }}>
              MOOD
            </Text>
            <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 18, color: "#22C55E", marginTop: 2 }}>
              Good
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 14 }}>
          <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: "#FF5A1F" }}>
            View wellbeing hub
          </Text>
          <StyledFeather name="arrow-right" size={12} color="#FF5A1F" />
        </View>
      </Pressable>
    </View>
  );
};

export default WellbeingCard;
