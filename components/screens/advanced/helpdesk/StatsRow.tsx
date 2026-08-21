import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { statsData } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

const StatsRow = () => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  return (
    <View style={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 20 }}>
      <View style={{ flexDirection: "row", gap: 10 }}>
        {statsData.map((stat) => (
          <View key={stat.label} style={{ flex: 1, minWidth: 80 }}>
            <View
              style={{
                backgroundColor: surface,
                borderRadius: 16,
                paddingHorizontal: 12,
                paddingVertical: 14,
                alignItems: "center",
                gap: 8,
              }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  backgroundColor: stat.bgColor,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <StyledFeather name={stat.icon as any} size={18} color={stat.color} />
              </View>
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-Bold",
                  fontSize: 18,
                  lineHeight: 24,
                  color: foreground,
                }}
              >
                {stat.value}
              </Text>
              <Text
                style={{
                  fontFamily: "Inter-Medium",
                  fontSize: 10,
                  color: mutedForeground,
                  textAlign: "center",
                  letterSpacing: 0.2,
                }}
              >
                {stat.label}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

export default StatsRow;
