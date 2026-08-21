import React from "react";
import { View, Text } from "react-native";
import { ProgressRing } from "@/components/common/charts";
import { LEAVE_BALANCES, type LeaveBalance } from "./data";

const RING_SIZE = 72;

const LeaveBalanceCard = ({ balance }: { balance: LeaveBalance }) => {
  const percentage = balance.total > 0 ? (balance.used / balance.total) * 100 : 0;
  const remaining = balance.total - balance.used;
  const remainingText = remaining.toFixed(balance.total > 20 ? 0 : 1);

  return (
    <View className="flex-1 items-center gap-2.5">
      <ProgressRing
        progress={percentage}
        size={RING_SIZE}
        strokeWidth={6}
        color={balance.color}
        trackColor="#EBE8E0"
        centerLabel={remainingText}
        centerLabelColor="#0E0F0C"
        centerSubLabel={`/ ${balance.total}d`}
      />
      <Text className="text-[10px] font-medium text-foreground text-center" style={{fontFamily: "Inter-Medium"}}>
        {balance.label}
      </Text>
    </View>
  );
};

const LeaveBalanceRow = () => {
  return (
    <View className="pt-2 px-6 pb-5">
      <View className="flex-row justify-between gap-2">
        {LEAVE_BALANCES.map((balance) => (
          <LeaveBalanceCard key={balance.id} balance={balance} />
        ))}
      </View>
    </View>
  );
};

export default LeaveBalanceRow;
