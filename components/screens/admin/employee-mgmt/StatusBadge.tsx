import React from "react";
import { View, Text } from "react-native";
import type { EmployeeStatus } from "./types";
import { STATUS_META } from "./data";

type StatusBadgeProps = {
  status: EmployeeStatus;
};

const StatusBadge = ({ status }: StatusBadgeProps) => {
  const config = STATUS_META[status];
  return (
    <View
      style={{
        backgroundColor: config.bgColor,
        borderRadius: 999,
        paddingVertical: 4,
        paddingHorizontal: 10,
      }}
    >
      <Text
        style={{
          fontFamily: "Inter-SemiBold",
          fontSize: 11,
          color: config.color,
        }}
      >
        {config.text}
      </Text>
    </View>
  );
};

export default StatusBadge;
