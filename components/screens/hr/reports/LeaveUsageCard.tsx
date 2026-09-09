import React from "react";
import { View, Text, useWindowDimensions } from "react-native";
import { ProgressBar } from "@/components/common/charts";
import { useThemeColor } from "heroui-native";
import type { LeaveRequestRow } from "./data";

type LeaveUsageCardProps = {
  leaveRequests: LeaveRequestRow[];
  totalEmployees: number;
};

const LeaveUsageCard = ({ leaveRequests, totalEmployees }: LeaveUsageCardProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");

  const total = leaveRequests.length;
  const approved = leaveRequests.filter((r) => r.status === "approved").length;
  const pending = leaveRequests.filter((r) => r.status === "pending").length;
  const rejected = leaveRequests.filter((r) => r.status === "rejected").length;
  const totalDays = leaveRequests.reduce((sum, r) => sum + (r.total_days || 0), 0);

  const bars = [
    { label: "Approved", count: approved, color: "#22C55E" },
    { label: "Pending", count: pending, color: "#F59E0B" },
    { label: "Rejected", count: rejected, color: "#EF4444" },
  ];

  return (
    <View
      style={{
        backgroundColor: surface,
        borderRadius: 24,
        padding: 20,
      }}
    >
      <Text
        style={{
          fontFamily: "SpaceGrotesk-SemiBold",
          fontSize: 17,
          color: foreground,
          marginBottom: 14,
        }}
      >
        Leave Usage ({total} requests)
      </Text>

      {total === 0 ? (
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 12,
            color: mutedForeground,
            textAlign: "center",
            paddingVertical: 16,
          }}
        >
          No leave requests in this period.
        </Text>
      ) : (
        <View style={{ gap: 10 }}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 6,
            }}
          >
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 13,
                color: foreground,
              }}
            >
              Total Days: {totalDays}
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 11,
                color: mutedForeground,
              }}
            >
              {totalEmployees} active employees
            </Text>
          </View>

          {bars.map((b) => {
            const pct = total === 0 ? 0 : Math.round((b.count / total) * 100);
            return (
              <View key={b.label}>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 4,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Inter-Medium",
                      fontSize: 12,
                      color: foreground,
                    }}
                  >
                    {b.label}
                  </Text>
                  <Text
                    style={{
                      fontFamily: "SpaceGrotesk-SemiBold",
                      fontSize: 12,
                      color: foreground,
                    }}
                  >
                    {b.count} ({pct}%)
                  </Text>
                </View>
                <ProgressBar
                  progress={pct}
                  width={Math.max(220, 0)}
                  height={8}
                  color={b.color}
                  trackColor="#F4F2EC"
                  radius={9999}
                />
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
};

export default LeaveUsageCard;
