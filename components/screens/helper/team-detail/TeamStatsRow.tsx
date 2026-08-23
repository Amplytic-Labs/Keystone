import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { TEAM_STATS } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

const TeamStatsRow = () => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <View style={{ paddingHorizontal: 24, paddingBottom: 16 }}>
      <View style={{ flexDirection: "row", gap: 8 }}>
        {TEAM_STATS.map((stat) => (
          <View
            key={stat.label}
            className="bg-surface"
            style={{
              flex: 1,
              borderRadius: 14,
              paddingVertical: 12,
              paddingHorizontal: 8,
              alignItems: "center",
              gap: 4,
            }}
          >
            <StyledFeather name={stat.iconName} size={16} color="#8A8A82" />
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontWeight: "700",
                fontSize: 17,
                lineHeight: 20,
                color: foreground,
              }}
            >
              {stat.value}
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 9,
                fontWeight: "500",
                color: mutedForeground,
                textAlign: "center",
              }}
            >
              {stat.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

export default TeamStatsRow;
