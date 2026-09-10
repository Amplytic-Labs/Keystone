import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { BackButton } from "@/components/common/BackButton";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type OnboardingHeaderProps = {
  onBack: () => void;
  onAssignTemplate?: () => void;
  canManage: boolean;
};

const OnboardingHeader = ({ onBack, onAssignTemplate, canManage }: OnboardingHeaderProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <View
      style={{
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 20,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, flex: 1 }}>
        <BackButton onPress={onBack} />
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 24,
              color: foreground,
              lineHeight: 30,
              letterSpacing: -0.5,
            }}
          >
            Onboarding
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 13,
              color: mutedForeground,
              marginTop: 2,
            }}
          >
            Track new hire progress
          </Text>
        </View>
      </View>

      {canManage && (
        <Pressable
          onPress={onAssignTemplate}
          style={({ pressed }) => ({
            opacity: pressed ? 0.9 : 1,
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            paddingVertical: 10,
            paddingHorizontal: 16,
            backgroundColor: "#0E0F0C",
            borderRadius: 24,
          })}
        >
          <StyledFeather name="plus" size={16} color="#FFFFFF" />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 13,
              color: "#FFFFFF",
            }}
          >
            Assign
          </Text>
        </Pressable>
      )}
    </View>
  );
};

export default OnboardingHeader;
