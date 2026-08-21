import React from "react";
import { View, Text } from "react-native";
import { Slider } from "heroui-native";
import { DEPARTMENTS } from "./data";

const DepartmentBreakdown = () => {
  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 24,
        padding: 20,
      }}
    >
      <Text
        style={{
          fontFamily: "SpaceGrotesk-SemiBold",
          fontSize: 17,
          color: "#0E0F0C",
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
                  color: "#0E0F0C",
                }}
              >
                {dept.name}
              </Text>
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-SemiBold",
                  fontSize: 14,
                  color: "#0E0F0C",
                }}
              >
                {dept.count}
              </Text>
            </View>

            <View
              style={{
                height: 10,
                backgroundColor: "#F4F2EC",
                borderRadius: 9999,
                overflow: "hidden",
              }}
            >
              <View
                style={{
                  width: `${dept.percentage}%`,
                  height: "100%",
                  backgroundColor: dept.bgColor || dept.color,
                  borderRadius: 9999,
                }}
              />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

export default DepartmentBreakdown;
