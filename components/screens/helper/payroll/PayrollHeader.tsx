import React from "react";
import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { BackButton } from "@/components/common/BackButton";
import { CURRENT_PAYROLL_MONTH } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type PayrollHeaderProps = {
  onMonthPress?: () => void;
};

const PayrollHeader = ({ onMonthPress }: PayrollHeaderProps) => {
  const foreground = useThemeColor("foreground");
  const router = useRouter();

  return (
    <View
      style={{
        paddingTop: 12,
        paddingBottom: 16,
        paddingHorizontal: 24,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
        }}
      >
        <BackButton onPress={() => router.back()} />

        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 30,
            fontWeight: "700",
            color: foreground,
            letterSpacing: -0.75,
            lineHeight: 36,
          }}
        >
          Payroll
        </Text>
      </View>

      <Pressable
        onPress={onMonthPress}
        hitSlop={8}
        style={({ pressed }) => ({
          opacity: pressed ? 0.7 : 1,
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 12,
        })}
      >
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 14,
            fontWeight: "600",
            color: foreground,
          }}
        >
          {CURRENT_PAYROLL_MONTH}
        </Text>
        <StyledFeather name="chevron-down" size={16} color="#0E0F0C" />
      </Pressable>
    </View>
  );
};

export default PayrollHeader;
