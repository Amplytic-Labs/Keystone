import React from "react";
import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { BackButton } from "@/components/common/BackButton";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type HeaderProps = {
  onBellPress: () => void;
};

const Header = ({ onBellPress }: HeaderProps) => {
  const foreground = useThemeColor("foreground");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  const router = useRouter();
  return (
    <View style={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 16 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <BackButton onPress={() => router.back()} />
          <View>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 30,
                fontWeight: 700,
                lineHeight: 36,
                color: foreground,
                marginBottom: 4,
                letterSpacing: -0.5,
              }}
            >
              Surveys
            </Text>
            <Text
              className="text-[14px] text-muted-foreground"
            >
              Feedback & Insights
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
          <Pressable
            onPress={onBellPress}
            hitSlop={8}
            style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
          >
            <View
              style={{
                width: 42,
                height: 42,
                borderRadius: 14,
                backgroundColor: surface,
                borderWidth: 1,
                borderColor: border,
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
              width: 42,
              height: 42,
              borderRadius: 14,
              backgroundColor: "#0E0F0C",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 13,
                fontWeight: 700,
                color: "#FFFFFF",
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
