import React from "react";
import { View, Text, Pressable } from "react-native";
import { RECENT_PAYSLIPS } from "./data";
import PayslipRow from "./PayslipRow";
import { useThemeColor } from "heroui-native";

type PayslipsCardProps = {
  onSeeAll?: () => void;
};

const PayslipsCard = ({ onSeeAll }: PayslipsCardProps) => {
  const muted = useThemeColor("muted");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");

  return (
    <View
      style={{
        marginHorizontal: 20,
        marginTop: 16,
        backgroundColor: surface,
        borderRadius: 24,
        padding: 20,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 4,
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 16,
            lineHeight: 22,
            color: foreground,
          }}
        >
          Recent Payslips
        </Text>
        <Pressable onPress={onSeeAll} hitSlop={8}>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 12,
              color: mutedForeground,
            }}
          >
            See All
          </Text>
        </Pressable>
      </View>
      <View>
        {RECENT_PAYSLIPS.map((payslip, index) => (
          <PayslipRow
            key={payslip.id}
            payslip={payslip}
            isLast={index === RECENT_PAYSLIPS.length - 1}
          />
        ))}
      </View>
    </View>
  );
};

export default PayslipsCard;
