import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { SALARY_SUMMARY } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type SalarySummaryCardProps = {
  onDownload?: () => void;
};

const SalarySummaryCard = ({ onDownload }: SalarySummaryCardProps) => {
  const accent = useThemeColor("accent");
  return (
    <View style={{ paddingHorizontal: 24, marginTop: 4 }}>
      <View
        style={{
          backgroundColor: "#0E0F0C",
          borderRadius: 32,
          paddingVertical: 28,
          paddingHorizontal: 24,
          gap: 20,
        }}
      >
        <Text
          style={{
            fontFamily: "Inter-Medium",
            fontSize: 11,
            fontWeight: "500",
            letterSpacing: 2,
            textTransform: "uppercase",
            color: "rgba(244, 242, 236, 0.5)",
          }}
        >
          Net Pay This Month
        </Text>

        <View style={{ gap: 4 }}>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 52,
              fontWeight: "700",
              color: accent,
              lineHeight: 56,
              letterSpacing: -1.56,
            }}
          >
            {SALARY_SUMMARY.netPay}
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 13,
              fontWeight: "400",
              color: "rgba(244, 242, 236, 0.6)",
            }}
          >
            {SALARY_SUMMARY.subtitle}
          </Text>
        </View>

        <Pressable
          onPress={onDownload}
          hitSlop={8}
          style={({ pressed }) => ({
              opacity: pressed ? 0.92 : 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              backgroundColor: "#FF5A1F",
              borderRadius: 9999,
              paddingVertical: 14,
              paddingHorizontal: 24,
              alignSelf: "flex-start",
            })}
        >
          <StyledFeather name="download" size={18} color="#FFFFFF" />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 13,
              fontWeight: "600",
              color: "#FFFFFF",
              letterSpacing: 0.5,
            }}
          >
            DOWNLOAD PAYSLIP
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

export default SalarySummaryCard;
