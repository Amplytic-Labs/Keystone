import React from "react";
import { View, Text, useWindowDimensions } from "react-native";
import { ProgressBar } from "@/components/common/charts";
import { DEPARTMENTS } from "./data";
import { useThemeColor } from "heroui-native";

const DepartmentBreakdown = () => {
  const foreground = useThemeColor("foreground");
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

      <View style={{ gap: 14 }}>
        {DEPARTMENTS.map((dept) => (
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
              color={dept.bgColor || dept.color}
              trackColor="#F4F2EC"
              radius={9999}
            />
          </View>
        ))}
      </View>
    </View>
  );
};

export default DepartmentBreakdown;
