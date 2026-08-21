import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { type Template } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type StatsSummaryProps = {
  templates: Template[];
};

const StatsSummary = ({ templates }: StatsSummaryProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const accent = useThemeColor("accent");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  const activeCount = templates.filter((t) => t.status === "active").length;
  const totalUses = templates.reduce((sum, t) => sum + t.usedCount, 0);

  return (
    <View style={{ flexDirection: "row", gap: 12, paddingHorizontal: 24, marginTop: 20 }}>
      <View
        style={{
          flex: 1,
          backgroundColor: "#0E0F0C",
          borderRadius: 16,
          padding: 16,
          gap: 6,
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 28,
            color: accent,
          }}
        >
          {templates.length}
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 12,
            color: "rgba(255, 255, 255, 0.6)",
          }}
        >
          Total Templates
        </Text>
      </View>

      <View
        style={{
          flex: 1,
          backgroundColor: surface,
          borderRadius: 16,
          padding: 16,
          gap: 6,
          borderWidth: 1,
          borderColor: border,
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 28,
            color: "#22C55E",
          }}
        >
          {activeCount}
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 12,
            color: mutedForeground,
          }}
        >
          Active
        </Text>
      </View>

      <View
        style={{
          flex: 1,
          backgroundColor: surface,
          borderRadius: 16,
          padding: 16,
          gap: 6,
          borderWidth: 1,
          borderColor: border,
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 28,
            color: foreground,
          }}
        >
          {totalUses}
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 12,
            color: mutedForeground,
          }}
        >
          Total Uses
        </Text>
      </View>
    </View>
  );
};

export default StatsSummary;
