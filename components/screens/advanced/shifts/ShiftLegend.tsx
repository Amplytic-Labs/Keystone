import React from "react";
import { View, Text } from "react-native";
import { SHIFT_LEGEND } from "./data";
import { useThemeColor } from "heroui-native";

const ShiftLegend = () => {
  const mutedForeground = useThemeColor("muted");
  return (
    <View style={{ paddingHorizontal: 20, paddingBottom: 16 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "center",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        {SHIFT_LEGEND.map((item) => (
          <View
            key={item.type}
            style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
          >
            <View
              style={{
                width: 12,
                height: 12,
                borderRadius: 6,
                backgroundColor: item.color,
              }}
            />
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 11,
                color: item.textColor,
                textTransform: "capitalize",
              }}
            >
              {item.type}
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 10,
                color: mutedForeground,
              }}
            >
              {item.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

export default ShiftLegend;
