import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { Payslip } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type PayslipRowProps = {
  payslip: Payslip;
  isLast: boolean;
};

const PayslipRow = ({ payslip, isLast }: PayslipRowProps) => {
  const foreground = useThemeColor("foreground");
  const border = useThemeColor("border");

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingTop: 14,
        paddingBottom: 14,
        borderBottomWidth: isLast ? 0 : 1,
        borderBottomColor: border,
      }}
    >
      <Text
        style={{
          fontFamily: "Inter-Medium",
          fontSize: 14,
          color: foreground,
        }}
      >
        {payslip.month}
      </Text>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 14,
            color: foreground,
          }}
        >
          {payslip.amount}
        </Text>
        <StyledFeather name="chevron-right" size={16} color="#8A8A82" />
      </View>
    </View>
  );
};

export default PayslipRow;
