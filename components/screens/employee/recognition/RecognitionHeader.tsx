import React from "react";
import { View, Text } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { BackButton } from "@/components/common/BackButton";
import { MY_STATS } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type RecognitionHeaderProps = {
  onBackPress: () => void;
};

const RecognitionHeader = ({ onBackPress }: RecognitionHeaderProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <View
      style={{
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 16,
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
        <BackButton onPress={onBackPress} />
        <View style={{ marginLeft: 12, flexShrink: 1 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Text
              numberOfLines={1}
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 28,
                lineHeight: 34,
                color: foreground,
                letterSpacing: -0.5,
              }}
            >
              Recognition
            </Text>
            <Text style={{ fontSize: 22 }}>🏆</Text>
          </View>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 14,
              color: mutedForeground,
              marginTop: 2,
            }}
          >
            Celebrate amazing work!
          </Text>
        </View>
      </View>
      <LinearGradient
        colors={["#FF5A1F", "#FF8A5C"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          borderRadius: 14,
          paddingHorizontal: 14,
          paddingVertical: 10,
          flexDirection: "row",
          alignItems: "center",
        }}
      >
        <StyledFeather name="star" size={16} color="#FFFFFF" />
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 16,
            color: "#FFFFFF",
            marginLeft: 6,
          }}
        >
          {MY_STATS.pointsThisMonth}
        </Text>
      </LinearGradient>
    </View>
  );
};

export default RecognitionHeader;
