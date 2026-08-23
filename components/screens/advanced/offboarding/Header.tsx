import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { BackButton } from "@/components/common/BackButton";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type HeaderProps = {
  onBack: () => void;
  onBellPress: () => void;
};

const Header = ({ onBack, onBellPress }: HeaderProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surfaceSecondary = useThemeColor("surface-secondary");
  return (
    <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <BackButton onPress={onBack} />
          <View>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 24,
                color: foreground,
                lineHeight: 28,
                letterSpacing: -0.5,
              }}
            >
              Offboarding
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 12,
                color: mutedForeground,
                marginTop: 2,
              }}
            >
              Employee exit management
            </Text>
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
              backgroundColor: surfaceSecondary,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 14,
                fontWeight: 600,
                color: foreground,
              }}
            >
              AR
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default Header;
