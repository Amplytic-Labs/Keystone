import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { LinearGradient } from "expo-linear-gradient";
import RecognitionAvatar from "./RecognitionAvatar";
import { LEADERBOARD } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

const LeaderboardPodium = () => {
  const foreground = useThemeColor("foreground");
  const first = LEADERBOARD[0];
  const second = LEADERBOARD[1];
  const third = LEADERBOARD[2];

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "flex-end",
        justifyContent: "center",
        gap: 8,
        marginBottom: 24,
        paddingTop: 16,
      }}
    >
      <View style={{ alignItems: "center", gap: 8 }}>
        <RecognitionAvatar initials={second.initials} size={48} />
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 11,
            color: foreground,
          }}
        >
          {second.name.split(" ")[0]}
        </Text>
        <View
          style={{
            width: 60,
            height: 70,
            borderRadius: 12,
            overflow: "hidden",
            paddingTop: 8,
            alignItems: "center",
          }}
        >
          <LinearGradient
            colors={["#E8E6DE", "#D4D2CA"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              borderTopLeftRadius: 12,
              borderTopRightRadius: 12,
            }}
          />
          <StyledFeather name="award" size={20} color="#C0C0C0" />
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 14,
              color: "#5A5A54",
              marginTop: 4,
            }}
          >
            2nd
          </Text>
        </View>
      </View>

      <View style={{ alignItems: "center", gap: 8 }}>
        <View style={{ position: "relative" }}>
          <RecognitionAvatar initials={first.initials} size={56} />
          <Text
            style={{
              position: "absolute",
              top: -12,
              left: 0,
              right: 0,
              textAlign: "center",
              fontSize: 20,
            }}
          >
            👑
          </Text>
        </View>
        <Text
          style={{
            fontFamily: "Inter-Bold",
            fontSize: 12,
            color: foreground,
          }}
        >
          {first.name.split(" ")[0]}
        </Text>
        <View
          style={{
            width: 70,
            height: 90,
            borderRadius: 12,
            overflow: "hidden",
            paddingTop: 8,
            alignItems: "center",
          }}
        >
          <LinearGradient
            colors={["#FEF3C7", "#FCD34D"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              borderTopLeftRadius: 12,
              borderTopRightRadius: 12,
            }}
          />
          <StyledFeather name="star" size={22} color="#F59E0B" />
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 16,
              color: "#92400E",
              marginTop: 4,
            }}
          >
            1st
          </Text>
        </View>
      </View>

      <View style={{ alignItems: "center", gap: 8 }}>
        <RecognitionAvatar initials={third.initials} size={48} />
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 11,
            color: foreground,
          }}
        >
          {third.name.split(" ")[0]}
        </Text>
        <View
          style={{
            width: 60,
            height: 55,
            borderRadius: 12,
            overflow: "hidden",
            paddingTop: 8,
            alignItems: "center",
          }}
        >
          <LinearGradient
            colors={["#FED7AA", "#FDBA74"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              borderTopLeftRadius: 12,
              borderTopRightRadius: 12,
            }}
          />
          <StyledFeather name="award" size={18} color="#CD7F32" />
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 14,
              color: "#9A3412",
              marginTop: 4,
            }}
          >
            3rd
          </Text>
        </View>
      </View>
    </View>
  );
};

export default LeaderboardPodium;
