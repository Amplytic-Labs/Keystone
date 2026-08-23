import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { BackButton } from "@/components/common/BackButton";
import { EMPLOYEE_PROFILE } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type SelfServiceHeaderProps = {
  onBackPress: () => void;
  onBellPress?: () => void;
};

const SelfServiceHeader = ({ onBackPress, onBellPress }: SelfServiceHeaderProps) => {
  const background = useThemeColor("background");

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
      }}
    >
      <BackButton onPress={onBackPress} />
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: "#0E0F0C",
          alignItems: "center",
          justifyContent: "center",
          marginLeft: 12,
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 15,
            color: "#FFFFFF",
          }}
        >
          {EMPLOYEE_PROFILE.initials}
        </Text>
      </View>
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 20,
            lineHeight: 26,
            color: foreground,
          }}
        >
          {EMPLOYEE_PROFILE.greeting}
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 12,
            lineHeight: 16,
            color: mutedForeground,
            marginTop: 2,
          }}
        >
          {EMPLOYEE_PROFILE.subtitle}
        </Text>
      </View>
      <Pressable
        onPress={onBellPress}
        hitSlop={8}
        style={({ pressed }) => ({
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: background,
          alignItems: "center",
          justifyContent: "center",
          opacity: pressed ? 0.85 : 1,
        })}
      >
        <StyledFeather name="bell" size={18} color="#0E0F0C" />
        <View
          style={{
            position: "absolute",
            top: 8,
            right: 8,
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: "#FF5A1F",
          }}
        />
      </Pressable>
    </View>
  );
};

export default SelfServiceHeader;
