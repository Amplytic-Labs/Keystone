import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { BackButton } from "@/components/common/BackButton";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type WellnessHeaderProps = {
  onBackPress: () => void;
};

const WellnessHeader = ({ onBackPress }: WellnessHeaderProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <View
      style={{
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 16,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
        <BackButton onPress={onBackPress} />
        <View style={{ marginLeft: 12, flexShrink: 1 }}>
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 13,
              color: mutedForeground,
              marginBottom: 2,
            }}
          >
            Good Morning ✨
          </Text>
          <Text
            numberOfLines={1}
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 26,
              lineHeight: 30,
              color: foreground,
              letterSpacing: -0.5,
            }}
          >
            Wellness Hub
          </Text>
        </View>
      </View>
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: "#FF5A1F",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <StyledFeather name="feather" size={20} color="#FFFFFF" />
      </View>
    </View>
  );
};

export default WellnessHeader;
