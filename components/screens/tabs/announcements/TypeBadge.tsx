import React from "react";
import { View, Text } from "react-native";
import type { AnnouncementType } from "./types";
import { useThemeColor } from "heroui-native";

type TypeBadgeProps = {
  type: AnnouncementType;
};

const TypeBadge = ({ type }: TypeBadgeProps) => {
  const foreground = useThemeColor("foreground");
  const accent = useThemeColor("accent");

  const TYPE_CONFIG: Record<
    AnnouncementType,
    { bg: string; color: string }
  > = {
    company: { bg: "rgba(14, 15, 12, 0.08)", color: foreground },
    hr: { bg: "rgba(255, 90, 31, 0.1)", color: accent },
    celebration: { bg: "rgba(34, 197, 94, 0.1)", color: "#22C55E" },
    benefits: { bg: "rgba(99, 102, 241, 0.1)", color: "#6366F1" },
  };

  const config = TYPE_CONFIG[type] ?? TYPE_CONFIG.company;

  return (
    <View
      className="self-start py-1 px-2.5 rounded-full"
      style={{ backgroundColor: config.bg }}
    >
      <Text
        className="text-[10px] font-semibold uppercase"
        style={{fontFamily: "Inter-SemiBold", color: config.color, letterSpacing: 0.5 }}
      >
        {type}
      </Text>
    </View>
  );
};

export default TypeBadge;
