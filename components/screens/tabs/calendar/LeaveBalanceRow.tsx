import React from "react";
import { View, Text } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { LEAVE_BALANCES, type LeaveBalance } from "./data";

const RING_SIZE = 72;
const STROKE_WIDTH = 6;
const RADIUS = 34;
const VIEWBOX = 80;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const LeaveBalanceCard = ({ balance }: { balance: LeaveBalance }) => {
  const percentage = balance.total > 0 ? balance.used / balance.total : 0;
  const remaining = balance.total - balance.used;
  const remainingText = remaining.toFixed(balance.total > 20 ? 0 : 1);
  const dashLength = CIRCUMFERENCE * percentage;

  return (
    <View className="flex-1 items-center gap-2.5">
      <View style={{ width: RING_SIZE, height: RING_SIZE, position: "relative" }}>
        <Svg width={RING_SIZE} height={RING_SIZE} viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}>
          <Circle
            cx={VIEWBOX / 2}
            cy={VIEWBOX / 2}
            r={RADIUS}
            fill="none"
            stroke="#EBE8E0"
            strokeWidth={STROKE_WIDTH}
          />
          <Circle
            cx={VIEWBOX / 2}
            cy={VIEWBOX / 2}
            r={RADIUS}
            fill="none"
            stroke={balance.color}
            strokeWidth={STROKE_WIDTH}
            strokeDasharray={`${dashLength} ${CIRCUMFERENCE}`}
            strokeDashoffset={CIRCUMFERENCE * 0.25}
            strokeLinecap="round"
            transform={`rotate(-90 ${VIEWBOX / 2} ${VIEWBOX / 2})`}
          />
        </Svg>
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: RING_SIZE,
            height: RING_SIZE,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text
            className="font-bold text-foreground"
            style={{ fontSize: 13, lineHeight: 13 }}
          >
            {remainingText}
          </Text>
          <Text
            className="font-medium text-muted-foreground"
            style={{ fontSize: 8, marginTop: 1 }}
          >
            / {balance.total}d
          </Text>
        </View>
      </View>
      <Text className="text-[10px] font-medium text-foreground text-center">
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
