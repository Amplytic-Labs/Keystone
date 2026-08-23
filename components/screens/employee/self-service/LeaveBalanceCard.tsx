import React from "react";
import { View, Text, Pressable } from "react-native";
import { LEAVE_BALANCES } from "./data";
import LeaveBalanceItem from "./LeaveBalanceItem";
import { useThemeColor } from "heroui-native";

type LeaveBalanceCardProps = {
  onApplyLeave?: () => void;
};

const LeaveBalanceCard = ({ onApplyLeave }: LeaveBalanceCardProps) => {
  const foreground = useThemeColor("foreground");
  const accent = useThemeColor("accent");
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
          marginBottom: 20,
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
          Leave Balance
        </Text>
        <Pressable onPress={onApplyLeave} hitSlop={8}>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 12,
              color: accent,
            }}
          >
            Apply Leave
          </Text>
        </Pressable>
      </View>
      <View style={{ flexDirection: "row", gap: 16 }}>
        {LEAVE_BALANCES.map((leave, index) => (
          <LeaveBalanceItem key={index} leave={leave} />
        ))}
      </View>
    </View>
  );
};

export default LeaveBalanceCard;
