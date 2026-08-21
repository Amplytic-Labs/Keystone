import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { MY_REQUESTS, type LeaveStatus } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type StatusPillStyle = {
  backgroundColor: string;
  color: string;
};

type MyRequestsListProps = {
  canApproveReject?: boolean;
  onApprove?: (id: number) => void;
  onReject?: (id: number) => void;
};

const MyRequestsList = ({
  canApproveReject = false,
  onApprove,
  onReject,
}: MyRequestsListProps) => {
  const accent = useThemeColor("accent");

  const STATUS_STYLES: Record<LeaveStatus, StatusPillStyle> = {
    approved: { backgroundColor: "rgba(34, 197, 94, 0.12)", color: "#16A34A" },
    pending: { backgroundColor: "rgba(255, 90, 31, 0.12)", color: accent },
    rejected: { backgroundColor: "rgba(239, 68, 68, 0.12)", color: "#DC2626" },
  };

  return (
    <View className="px-6 pb-5">
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-[17px] font-semibold text-foreground" style={{fontFamily: "Inter-SemiBold"}}>
          My Requests
        </Text>
        {canApproveReject && (
          <Text
            className="text-[11px] font-semibold text-accent"
            style={{fontFamily: "Inter-SemiBold", backgroundColor: "rgba(255, 90, 31, 0.1)",
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: 9999,
            }}
          >
            Manager View
          </Text>
        )}
      </View>

      <View className="gap-2.5">
        {MY_REQUESTS.map((request) => {
          const pillStyle = STATUS_STYLES[request.status];
          const showActions = canApproveReject && request.status === "pending";
          return (
            <View
              key={request.id}
              className="bg-surface rounded-[16px] px-4 py-3.5 flex-row items-center justify-between"
            >
              <View className="flex-1">
                <Text className="text-[14px] font-semibold text-foreground mb-1" style={{fontFamily: "Inter-SemiBold"}}>
                  {request.type}
                </Text>
                <Text className="text-[12px] font-normal text-muted-foreground" style={{fontFamily: "Inter-Regular"}}>
                  {request.dates} · {request.days}d
                </Text>
              </View>

              <View className="flex-row items-center gap-2">
                <Text
                  className="text-[11px] font-semibold uppercase"
                  style={{fontFamily: "Inter-SemiBold", color: pillStyle.color,
                    backgroundColor: pillStyle.backgroundColor,
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 9999,
                    letterSpacing: 0.5,
                  }}
                >
                  {request.status}
                </Text>

                {showActions && (
                  <View className="flex-row items-center gap-1.5 ml-1">
                    <Pressable
                      onPress={() => onApprove?.(request.id)}
                      hitSlop={6}
                      className="items-center justify-center"
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 10,
                        backgroundColor: "rgba(34, 197, 94, 0.15)",
                      }}
                    >
                      <StyledFeather
                        name="check"
                        size={16}
                        color="#16A34A"
                      />
                    </Pressable>
                    <Pressable
                      onPress={() => onReject?.(request.id)}
                      hitSlop={6}
                      className="items-center justify-center"
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 10,
                        backgroundColor: "rgba(239, 68, 68, 0.15)",
                      }}
                    >
                      <StyledFeather
                        name="x"
                        size={16}
                        color="#DC2626"
                      />
                    </Pressable>
                  </View>
                )}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default MyRequestsList;
