import React from "react";
import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { BackButton } from "@/components/common/BackButton";

const StyledFeather = withUniwind(Feather);

type HeaderProps = {
  onBellPress: () => void;
};

const Header = ({ onBellPress }: HeaderProps) => {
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
              color: "#0E0F0C",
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
              backgroundColor: "#EBE8E0",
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
            backgroundColor: "#EBE8E0",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 14,
              fontWeight: 600,
              color: "#0E0F0C",
            }}
          >
            AR
          </Text>
        </View>
      </View>
    </View>
  );
};

export default Header;
