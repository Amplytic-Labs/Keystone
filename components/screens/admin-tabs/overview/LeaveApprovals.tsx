import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

export type LeaveRequest = {
  id: string;
  name: string;
  type: string;
  days: number;
  initials: string;
};

type LeaveApprovalsProps = {
  requests: LeaveRequest[];
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
};

const LeaveApprovals = ({ requests, onApprove, onReject }: LeaveApprovalsProps) => {
  return (
    <View style={{ backgroundColor: "#FFFFFF", borderRadius: 16, padding: 16 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 15, color: "#0E0F0C" }}>
          Pending Approvals
        </Text>
        <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 11, color: "#FF5A1F" }}>
          {requests.length} pending
        </Text>
      </View>

      {requests.map((req, index) => (
        <View
          key={req.id}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingVertical: 10,
            borderBottomWidth: index < requests.length - 1 ? 1 : 0,
            borderBottomColor: "#F4F2EC",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flex: 1 }}>
            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: 10,
                backgroundColor: "rgba(255, 90, 31, 0.1)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 11, color: "#FF5A1F" }}>
                {req.initials}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: "#0E0F0C" }}>
                {req.name}
              </Text>
              <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: "#8A8A82" }}>
                {req.type} ({req.days} {req.days === 1 ? "day" : "days"})
              </Text>
            </View>
          </View>

          <View style={{ flexDirection: "row", gap: 6 }}>
            <Pressable
              onPress={() => onApprove?.(req.id)}
              hitSlop={6}
              style={({ pressed }) => ({
                width: 28,
                height: 28,
                borderRadius: 14,
                backgroundColor: "rgba(34, 197, 94, 0.1)",
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <StyledFeather name="check" size={14} color="#22C55E" />
            </Pressable>
            <Pressable
              onPress={() => onReject?.(req.id)}
              hitSlop={6}
              style={({ pressed }) => ({
                width: 28,
                height: 28,
                borderRadius: 14,
                backgroundColor: "rgba(239, 68, 68, 0.1)",
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <StyledFeather name="x" size={14} color="#EF4444" />
            </Pressable>
          </View>
        </View>
      ))}
    </View>
  );
};

export default LeaveApprovals;
