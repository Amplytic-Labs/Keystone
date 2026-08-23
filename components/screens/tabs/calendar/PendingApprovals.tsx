import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { PENDING_APPROVALS } from "./data";

const StyledFeather = withUniwind(Feather);

type PendingApprovalsProps = {
  onApprove?: (id: number) => void;
  onReject?: (id: number) => void;
};

const PendingApprovals = ({ onApprove, onReject }: PendingApprovalsProps) => {
  return (
    <View className="px-6 pb-5">
      <View className="flex-row items-center mb-3" style={{ gap: 8 }}>
        <Text className="text-[17px] font-semibold text-foreground" style={{fontFamily: "Inter-SemiBold"}}>
          Pending Approvals
        </Text>
        <Text
          className="text-[12px] font-bold"
          style={{fontFamily: "Inter-Bold", color: "#FFFFFF",
            backgroundColor: "#FF5A1F",
            paddingHorizontal: 8,
            paddingVertical: 2,
            borderRadius: 99,
          }}
        >
          {PENDING_APPROVALS.length}
        </Text>
      </View>

      <View style={{ gap: 10 }}>
        {PENDING_APPROVALS.map((approval) => (
          <View
            key={approval.id}
            className="bg-surface rounded-[14px] px-4 py-3.5 flex-row items-center"
            style={{ gap: 12 }}
          >
            <View
              className="items-center justify-center"
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                backgroundColor: approval.color + "20",
              }}
            >
              <Text
                className="text-[12px] font-bold"
                style={{fontFamily: "Inter-Bold", color: approval.color }}
              >
                {approval.avatar}
              </Text>
            </View>

            <View className="flex-1">
              <Text className="text-[14px] font-semibold text-foreground mb-0.5" style={{fontFamily: "Inter-SemiBold"}}>
                {approval.name}
              </Text>
              <Text className="text-[12px] font-normal text-muted-foreground" style={{fontFamily: "Inter-Regular"}}>
                {approval.type} · {approval.dates} ({approval.days}d)
              </Text>
            </View>

            <View className="flex-row items-center" style={{ gap: 6 }}>
              <Pressable
                onPress={() => onApprove?.(approval.id)}
                hitSlop={6}
                className="items-center justify-center"
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  backgroundColor: "rgba(34, 197, 94, 0.12)",
                }}
              >
                <StyledFeather name="check" size={18} color="#16A34A" />
              </Pressable>
              <Pressable
                onPress={() => onReject?.(approval.id)}
                hitSlop={6}
                className="items-center justify-center"
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  backgroundColor: "rgba(239, 68, 68, 0.12)",
                }}
              >
                <StyledFeather name="x" size={18} color="#DC2626" />
              </Pressable>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

export default PendingApprovals;
