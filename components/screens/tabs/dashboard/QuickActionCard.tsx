import React, { type ComponentProps } from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type IconName = ComponentProps<typeof Feather>["name"];

export type QuickAction = {
  id: number;
  label: string;
  iconName: IconName;
  bgColor: string;
  value: string;
  color: string;
};

type QuickActionCardProps = {
  action: QuickAction;
  onPress?: () => void;
};

const ACCENT_BG = "#FF5A1F";

const QuickActionCard = ({ action, onPress }: QuickActionCardProps) => {
  const accent = useThemeColor("accent");
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");
  const cardBackground = useThemeColor("surface");

  const isAccent = action.bgColor === ACCENT_BG || action.bgColor === accent;

  const iconContainerBg = isAccent
    ? "rgba(255, 255, 255, 0.22)"
    : cardBackground;

  const labelColor = isAccent ? "#FFFFFF" : action.color || foreground;
  const valueColor = isAccent ? "rgba(255, 255, 255, 0.75)" : muted;
  const iconColor = isAccent ? "#FFFFFF" : foreground;

  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => ({
        opacity: pressed ? 0.92 : 1,
      })}
    >
      <View
        style={{
          backgroundColor: action.bgColor,
          borderRadius: 20,
          padding: 16,
          minHeight: 130,
          justifyContent: "space-between",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.04,
          shadowRadius: 8,
          elevation: 2,
        }}
      >
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 14,
            backgroundColor: iconContainerBg,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <StyledFeather name={action.iconName} size={20} color={iconColor} />
        </View>

        <View>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 13,
              color: labelColor,
              marginBottom: 3,
              lineHeight: 18,
            }}
          >
            {action.label}
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 11,
              color: valueColor,
            }}
          >
            {action.value}
          </Text>
        </View>
      </View>
    </Pressable>
  );
};

export default QuickActionCard;
