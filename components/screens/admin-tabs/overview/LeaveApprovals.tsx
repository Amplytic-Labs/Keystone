import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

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
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const accent = useThemeColor("accent");
  const surface = useThemeColor("surface");
  const separator = useThemeColor("separator");
  return (
    <View style={{ backgroundColor: surface, borderRadius: 16, padding: 16 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 15, color: foreground }}>
          Pending Approvals
        </Text>
        <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 11, color: accent }}>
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
            borderBottomColor: separator,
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
              <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 11, color: accent }}>
                {req.initials}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground }}>
                {req.name}
              </Text>
              <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: mutedForeground }}>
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
