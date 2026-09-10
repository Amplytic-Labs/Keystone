import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { HelpStat } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type StatsRowProps = {
  stats: HelpStat[];
};

const StatsRow = ({ stats }: StatsRowProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  return (
    <View style={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 20 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {stats.map((stat) => (
          <View key={stat.label} style={{ width: "31.5%" }}>
            <View
              style={{
                backgroundColor: surface,
                borderRadius: 16,
                paddingHorizontal: 8,
                paddingVertical: 14,
                alignItems: "center",
                gap: 8,
              }}
            >
              <View
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  backgroundColor: stat.bgColor,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <StyledFeather name={stat.icon as any} size={16} color={stat.color} />
              </View>
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-Bold",
                  fontSize: 18,
                  lineHeight: 22,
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
