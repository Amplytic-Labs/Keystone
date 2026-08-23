import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import ThemeToggle from "@/components/ThemeToggle";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type DemoHeaderProps = {
  onBack: () => void;
};

const DemoHeader = ({ onBack }: DemoHeaderProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  return (
    <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <Pressable
          onPress={onBack}
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 12,
            backgroundColor: surface,
            borderWidth: 1,
            borderColor: border,
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <StyledFeather name="chevron-left" size={16} color="#0E0F0C" />
          <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground }}>
            Back
          </Text>
        </Pressable>

        <ThemeToggle />
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 6 }}>
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: 12,
            backgroundColor: "#FF5A1F",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <StyledFeather name="grid" size={18} color="#FFFFFF" />
        </View>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 24,
            color: foreground,
            letterSpacing: -0.5,
          }}
        >
          Demo Menu
        </Text>
      </View>

      <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: mutedForeground }}>
        Tap any screen to navigate to it for UI testing.
      </Text>
    </View>
  );
};

export default DemoHeader;
