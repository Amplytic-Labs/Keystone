import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type StatsRowProps = {
  totalCourses: number;
  avgCompletion: number;
  inProgress: number;
};

const StatsRow = ({ totalCourses, avgCompletion, inProgress }: StatsRowProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");

  const stats = [
    {
      value: String(totalCourses),
      label: "Courses",
      iconName: "book-open" as const,
      color: "#0E0F0C",
    },
    {
      value: `${avgCompletion}%`,
      label: "Avg Completion",
      iconName: "trending-up" as const,
      color: "#22C55E",
    },
    {
      value: String(inProgress),
      label: "In Progress",
      iconName: "users" as const,
      color: "#FF5A1F",
    },
  ];

  return (
    <View style={{ flexDirection: "row", gap: 12 }}>
      {stats.map((stat) => (
        <View
          key={stat.label}
          style={{
            flex: 1,
            backgroundColor: surface,
            borderRadius: 16,
            padding: 14,
            gap: 8,
          }}
        >
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              backgroundColor: `${stat.color}10`,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name={stat.iconName} size={16} color={stat.color} />
          </View>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 22,
              color: foreground,
              lineHeight: 26,
            }}
          >
            {stat.value}
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 11,
              color: mutedForeground,
            }}
          >
            {stat.label}
          </Text>
        </View>
      ))}
    </View>
  );
};

export default StatsRow;
