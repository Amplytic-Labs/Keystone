import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { LeaveRequest } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type LeaveRequestItemProps = {
  request: LeaveRequest;
  onApprove: (request: LeaveRequest) => void;
  onReject: (request: LeaveRequest) => void;
};

const LeaveRequestItem = ({ request, onApprove, onReject }: LeaveRequestItemProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const border = useThemeColor("border");
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: border,
      }}
    >
      <View style={{ flex: 1, marginRight: 12 }}>
        <Text
          style={{
            fontFamily: "Inter-Medium",
            fontSize: 14,
            color: foreground,
          }}
          numberOfLines={1}
        >
          {request.name}
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 12,
            color: mutedForeground,
            marginTop: 2,
          }}
        >
          {request.type} ({request.days} {request.days === 1 ? "day" : "days"})
        </Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <Pressable
          onPress={() => onApprove(request)}
          hitSlop={6}
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        >
          <View
            style={{
              width: 28,
              height: 28,
              borderRadius: 14,
              backgroundColor: "rgba(16, 185, 129, 0.10)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name="check-circle" size={16} color="#10B981" />
          </View>
        </Pressable>
        <Pressable
          onPress={() => onReject(request)}
          hitSlop={6}
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        >
          <View
            style={{
              width: 28,
              height: 28,
              borderRadius: 14,
              backgroundColor: "rgba(239, 68, 68, 0.10)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name="x-circle" size={16} color="#EF4444" />
          </View>
        </Pressable>
      </View>
    </View>
  );
};

type LeaveRequestsCardProps = {
  requests: LeaveRequest[];
  onApprove: (request: LeaveRequest) => void;
  onReject: (request: LeaveRequest) => void;
  onViewAll: () => void;
};

const LeaveRequestsCard = ({
  requests,
  onApprove,
  onReject,
  onViewAll,
}: LeaveRequestsCardProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const accent = useThemeColor("accent");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  return (
    <View
      style={{
        backgroundColor: surface,
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: border,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 12,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flex: 1 }}>
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              backgroundColor: "rgba(59, 130, 246, 0.10)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name="calendar" size={16} color="#3B82F6" />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 14,
                color: foreground,
              }}
            >
              Leave Requests
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 12,
                color: mutedForeground,
              }}
            >
              {requests.length} pending approval
            </Text>
          </View>
        </View>
        <StyledFeather name="chevron-right" size={16} color="#8A8A82" />
      </View>

      <View>
        {requests.map((request, idx) => (
          <View key={request.id}>
            <LeaveRequestItem
              request={request}
              onApprove={onApprove}
              onReject={onReject}
            />
            {idx === requests.length - 1 && (
              <View style={{ height: 0, borderBottomWidth: 0 }} />
            )}
          </View>
        ))}
      </View>

      <Pressable
        onPress={onViewAll}
        hitSlop={6}
        style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
            marginTop: 12,
          }}
        >
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 12,
              color: accent,
            }}
          >
            View All Requests
          </Text>
          <StyledFeather name="arrow-right" size={14} color="#FF5A1F" />
        </View>
      </Pressable>
    </View>
  );
};

export default LeaveRequestsCard;
