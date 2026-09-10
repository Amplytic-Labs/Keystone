import React from "react";
import { View, Text, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type EnrollmentBannerProps = {
  onEnroll: () => void;
};

const EnrollmentBanner = ({ onEnroll }: EnrollmentBannerProps) => {
  const foreground = useThemeColor("foreground");
  return (
    <View style={{ paddingHorizontal: 24, paddingBottom: 20 }}>
      <LinearGradient
        colors={["#FF5A1F", "#ff7a4d"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          borderRadius: 20,
          padding: 20,
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <View
          style={{
            position: "absolute",
            top: -20,
            right: -20,
            width: 80,
            height: 80,
            borderRadius: 40,
            backgroundColor: "rgba(255, 255, 255, 0.2)",
          }}
        />

        <View style={{ flex: 1, gap: 8 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <StyledFeather name="gift" size={14} color="#0E0F0C" />
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 11,
                fontWeight: 600,
                color: "rgba(14, 15, 12, 0.7)",
                letterSpacing: 0.5,
                textTransform: "uppercase",
              }}
            >
              Self-Service Enrollment
            </Text>
          </View>

          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 16,
              fontWeight: 700,
              color: foreground,
              lineHeight: 20,
            }}
          >
            Add a new benefit
          </Text>

          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 12,
              color: "rgba(14, 15, 12, 0.6)",
              lineHeight: 16,
            }}
          >
            Enroll yourself in coverage
          </Text>
        </View>

        <Pressable
          onPress={onEnroll}
          hitSlop={4}
          style={({ pressed }) => ({
            opacity: pressed ? 0.9 : 1,
            backgroundColor: "#0E0F0C",
            borderRadius: 12,
            paddingHorizontal: 18,
            paddingVertical: 12,
          })}
        >
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 12,
              fontWeight: 600,
              color: "#FFFFFF",
            }}
          >
            Enroll Now
          </Text>
        </Pressable>
      </LinearGradient>
    </View>
  );
};

export default EnrollmentBanner;
