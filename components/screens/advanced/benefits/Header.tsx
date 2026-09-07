import React from "react";
import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { BackButton } from "@/components/common/BackButton";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type HeaderProps = {
  onBellPress?: () => void;
  avatarText?: string;
};

const Header = ({ onBellPress, avatarText = "?" }: HeaderProps) => {
  const foreground = useThemeColor("foreground");
  const surfaceSecondary = useThemeColor("surface-secondary");
  const router = useRouter();
  return (
    <View
      style={{
        paddingTop: 16,
        paddingBottom: 16,
        paddingHorizontal: 24,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <BackButton onPress={() => router.back()} />
        <View style={{ gap: 2 }}>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 24,
              fontWeight: 700,
              color: foreground,
              letterSpacing: -0.5,
              lineHeight: 28,
            }}
          >
            Benefits
          </Text>
          <Text
            className="text-[12px] text-muted-foreground"
            style={{ lineHeight: 16 }}
          >
            Your benefits hub
          </Text>
        </View>
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        {onBellPress ? (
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
            </View>
          </Pressable>
        ) : null}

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
            {avatarText}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default Header;
