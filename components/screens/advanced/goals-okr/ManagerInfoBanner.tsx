import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type ManagerInfoBannerProps = {
  visible: boolean;
};

const ManagerInfoBanner = ({ visible }: ManagerInfoBannerProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  if (!visible) return null;
  return (
    <View style={{ paddingHorizontal: 24, marginTop: 12 }}>
      <View
        style={{
          backgroundColor: "rgba(255, 90, 31, 0.08)",
          borderRadius: 12,
          paddingHorizontal: 14,
          paddingVertical: 12,
          flexDirection: "row",
          alignItems: "flex-start",
          gap: 10,
        }}
      >
        <StyledFeather name="star" size={18} color="#FF5A1F" />
        <View style={{ gap: 4, flex: 1 }}>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 12,
              color: foreground,
            }}
          >
            Manager Rating Mode Active
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 11,
              color: mutedForeground,
              lineHeight: 15,
            }}
          >
            You can now rate each Key Result from 1-5 stars. The final rating is calculated as a weighted average.
          </Text>
        </View>
      </View>
    </View>
  );
};

export default ManagerInfoBanner;
