import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { BackButton } from "@/components/common/BackButton";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type HeaderProps = {
  onBack: () => void;
  onMarkAllRead: () => void;
};

export function Header({ onBack, onMarkAllRead }: HeaderProps) {
  const foreground = useThemeColor("foreground");
  const accent = useThemeColor("accent");
  return (
    <View
      style={{
        paddingHorizontal: 24,
        paddingTop: 12,
        paddingBottom: 24,
        flexDirection: "row",
        alignItems: "center",
      }}
    >
      <BackButton onPress={onBack} />
      <Text
        style={{
          marginLeft: 12,
          fontFamily: "SpaceGrotesk-Bold",
          fontSize: 30,
          fontWeight: "700",
          lineHeight: 38,
          color: foreground,
          letterSpacing: -0.5,
        }}
      >
        Notifications
      </Text>
      <View style={{ flex: 1 }} />
      <Pressable
        onPress={onMarkAllRead}
        hitSlop={8}
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
          opacity: pressed ? 0.7 : 1,
        })}
      >
        <StyledFeather name="check" size={16} className="text-accent" />
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 13,
            fontWeight: "600",
            color: accent,
          }}
        >
          Mark all read
        </Text>
      </Pressable>
    </View>
  );
}

export default Header;
