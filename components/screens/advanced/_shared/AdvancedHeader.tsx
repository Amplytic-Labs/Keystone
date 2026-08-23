import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { BackButton } from "@/components/common/BackButton";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type AdvancedHeaderProps = {
  title: string;
  subtitle?: string;
  onBack: () => void;
  onBellPress?: () => void;
  avatarText?: string;
  avatarBg?: string;
  avatarTextColor?: string;
  titleSize?: number;
};

const AdvancedHeader = ({
  title,
  subtitle,
  onBack,
  onBellPress,
  avatarText = "AR",
  avatarBg = "#EBE8E0",
  avatarTextColor = "#0E0F0C",
  titleSize = 24,
}: AdvancedHeaderProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surfaceSecondary = useThemeColor("surface-secondary");
  return (
    <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, flex: 1 }}>
          <BackButton onPress={onBack} />
          <View style={{ flexShrink: 1 }}>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: titleSize,
                color: foreground,
                lineHeight: titleSize + 4,
                letterSpacing: -0.5,
              }}
              numberOfLines={1}
            >
              {title}
            </Text>
            {subtitle ? (
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 12,
                  color: mutedForeground,
                  marginTop: 2,
                }}
                numberOfLines={1}
              >
                {subtitle}
              </Text>
            ) : null}
          </View>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Pressable
            onPress={onBellPress}
            hitSlop={8}
            style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
          >
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: surfaceSecondary,
                alignItems: "center",
                justifyContent: "center",
              }}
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
            </View>
          </Pressable>

          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: avatarBg,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 14,
                fontWeight: 600,
                color: avatarTextColor,
              }}
            >
              {avatarText}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default AdvancedHeader;
