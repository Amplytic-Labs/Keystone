import React from "react";
import { View, Text, useWindowDimensions } from "react-native";
import { ProgressBar } from "@/components/common/charts";
import { useThemeColor } from "heroui-native";
import type { DepartmentStat } from "./data";

type DepartmentBreakdownProps = {
  departments: DepartmentStat[];
};

const DepartmentBreakdown = ({ departments }: DepartmentBreakdownProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const { width: screenWidth } = useWindowDimensions();
  const barWidth = Math.max(screenWidth - 80, 80);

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
          lineHeight: 22,
          marginBottom: 20,
        }}
      >
        Department Headcount
      </Text>

      {departments.length === 0 ? (
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 12,
            color: mutedForeground,
            textAlign: "center",
            paddingVertical: 16,
          }}
        >
          No active employees yet.
        </Text>
      ) : (
        <View style={{ gap: 14 }}>
          {departments.map((dept) => (
            <View key={dept.name}>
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
                  {dept.name}
                </Text>
                <Text
                  style={{
                    fontFamily: "SpaceGrotesk-SemiBold",
                    fontSize: 14,
                    color: foreground,
                  }}
                >
                  {dept.count}
                </Text>
              </View>

              <ProgressBar
                progress={dept.percentage}
                width={barWidth}
                height={10}
                color={dept.color}
                trackColor="#F4F2EC"
                radius={9999}
              />
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

export default DepartmentBreakdown;
