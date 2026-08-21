import React from "react";
import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { BackButton } from "@/components/common/BackButton";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type HeaderProps = {
  onDownload: () => void;
};

const Header = ({ onDownload }: HeaderProps) => {
  const foreground = useThemeColor("foreground");
  const surface = useThemeColor("surface");
  const router = useRouter();
  return (
    <View style={{ paddingHorizontal: 24, paddingTop: 12 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          marginBottom: 4,
        }}
      >
        <BackButton onPress={() => router.back()} />
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 26,
              fontWeight: 700,
              lineHeight: 32,
              color: foreground,
              letterSpacing: -0.5,
            }}
          >
            People Analytics
          </Text>
        </View>
        <Pressable
          onPress={onDownload}
          hitSlop={8}
          style={({ pressed }) => ({
            opacity: pressed ? 0.9 : 1,
            width: 44,
            height: 44,
            borderRadius: 12,
            backgroundColor: surface,
            alignItems: "center",
            justifyContent: "center",
            shadowColor: "rgba(14, 15, 12, 0.08)",
            shadowOpacity: 1,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 2 },
            elevation: 4,
          })}
        >
          <StyledFeather name="download" size={18} color="#0E0F0C" />
        </Pressable>
      </View>

      <Text
        className="text-[14px] text-muted-foreground"
        style={{ marginLeft: 56 }}
      >
        Advanced workforce insights & predictions
      </Text>
    </View>
  );
};

export default Header;
