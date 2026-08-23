import React from "react";
import { View, Text, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { BackButton } from "@/components/common/BackButton";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type HeaderProps = {
  greeting: string;
  name: string;
  workplace: string;
  formattedDate: string;
  notificationCount: number;
  onBellPress: () => void;
};

const Header = ({
  greeting,
  name,
  workplace,
  formattedDate,
  notificationCount,
  onBellPress,
}: HeaderProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View
      style={{
        paddingHorizontal: 16,
        paddingTop: Math.max(12, insets.top + 8),
        paddingBottom: 20,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "flex-start",
          justifyContent: "space-between",
        }}
      >
        <View style={{ flex: 1, flexDirection: "row", alignItems: "center" }}>
          <BackButton onPress={() => router.back()} />
          <View style={{ marginLeft: 12, flex: 1 }}>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 20,
                color: foreground,
                lineHeight: 26,
              }}
              numberOfLines={2}
            >
              {greeting},
              {"\n"}
              {name}
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                marginTop: 8,
              }}
            >
              <View
                style={{
                  backgroundColor: "#0E0F0C",
                  borderRadius: 999,
                  paddingVertical: 4,
                  paddingHorizontal: 10,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Inter-Medium",
                    fontSize: 11,
                    color: "#FFFFFF",
                  }}
                >
                  {workplace}
                </Text>
              </View>
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 12,
                  color: mutedForeground,
                }}
              >
                {formattedDate}
              </Text>
            </View>
          </View>
        </View>

        <Pressable
          onPress={onBellPress}
          hitSlop={8}
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        >
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              backgroundColor: surface,
              borderWidth: 1,
              borderColor: border,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name="bell" size={20} color="#0E0F0C" />
            <View
              style={{
                position: "absolute",
                top: -4,
                right: -4,
                minWidth: 20,
                height: 20,
                paddingHorizontal: 4,
                borderRadius: 10,
                backgroundColor: "#FF5A1F",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-Bold",
                  fontSize: 10,
                  color: "#FFFFFF",
                }}
              >
                {notificationCount}
              </Text>
            </View>
          </View>
        </Pressable>
      </View>
    </View>
  );
};

export default Header;
