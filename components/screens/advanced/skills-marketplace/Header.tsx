import React from "react";
import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { LinearGradient } from "expo-linear-gradient";
import { BackButton } from "@/components/common/BackButton";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

const Header = () => {
  const foreground = useThemeColor("foreground");
  const router = useRouter();
  return (
    <View style={{ paddingHorizontal: 24, paddingTop: 12, paddingBottom: 8 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          marginBottom: 4,
        }}
      >
        <BackButton onPress={() => router.back()} />

        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            overflow: "hidden",
            shadowColor: "rgba(255, 90, 31, 0.25)",
            shadowOpacity: 1,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 4 },
            elevation: 8,
          }}
        >
          <LinearGradient
            colors={["#FF5A1F", "#FF8A5C"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name="book-open" size={22} color="#FFFFFF" />
          </LinearGradient>
        </View>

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
            Skills Marketplace
          </Text>
          <Text className="text-[13px] text-muted-foreground">
            Grow your career, one skill at a time
          </Text>
        </View>
      </View>
    </View>
  );
};

export default Header;
