import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { getTripStatusBg, type TripStatus } from "./data";

const StyledFeather = withUniwind(Feather);

type StatusBadgeProps = {
  status: TripStatus;
  color: string;
};

const StatusBadge = ({ status, color }: StatusBadgeProps) => {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: getTripStatusBg(status),
        borderRadius: 9999,
        paddingHorizontal: 10,
        paddingVertical: 4,
      }}
    >
      {status === "Confirmed" ? (
        <View style={{ marginRight: 4 }}>
          <StyledFeather name="check-circle" size={10} color={color} />
        </View>
      ) : null}
      {status === "Pending Approval" ? (
        <View style={{ marginRight: 4 }}>
          <StyledFeather name="clock" size={10} color={color} />
        </View>
      ) : null}
      <Text
        style={{
          fontFamily: "Inter-SemiBold",
          fontSize: 10,
          color,
        }}
      >
        {status}
      </Text>
    </View>
  );
};

export default StatusBadge;
