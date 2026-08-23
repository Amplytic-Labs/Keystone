import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { MARKETPLACE_STATS } from "./data";
import type { IconName } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type StatCardProps = {
  iconName: IconName;
  value: string | number;
  label: string;
  color: string;
  trend?: string;
};

const StatCard = ({ iconName, value, label, color, trend }: StatCardProps) => {
  const foreground = useThemeColor("foreground");
  return (
    <View
      className="bg-surface rounded-[14px] p-[14px]"
      style={{ flex: 1, gap: 8 }}
    >
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 10,
          backgroundColor: `${color}1F`,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <StyledFeather name={iconName} size={16} color={color} />
      </View>

      <View style={{ flexDirection: "row", alignItems: "baseline", gap: 6 }}>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 22,
            fontWeight: 700,
            color: foreground,
            lineHeight: 26,
          }}
        >
          {value}
        </Text>
        {trend && (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
            <StyledFeather name="arrow-up-right" size={10} color="#22C55E" />
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 11,
                fontWeight: 600,
                color: "#22C55E",
              }}
            >
              {trend}
            </Text>
          </View>
        )}
      </View>

      <Text
        className="text-[11px] text-muted-foreground"
        style={{ fontFamily: "Inter-Medium", fontWeight: 500 }}
      >
        {label}
      </Text>
    </View>
  );
};

const StatsRow = () => {
  return (
    <View style={{ paddingHorizontal: 24, marginTop: 8 }}>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <StatCard
          iconName="layers"
          value={MARKETPLACE_STATS.totalSkills}
          label="Total Skills"
          color="#6366F1"
        />
        <StatCard
          iconName="star"
          value={MARKETPLACE_STATS.endorsementsReceived}
          label="Endorsements"
          color="#F59E0B"
          trend="+12"
        />
        <StatCard
          iconName="award"
          value={`${MARKETPLACE_STATS.skillScore}%`}
          label="Skill Score"
          color="#22C55E"
          trend={`Top ${MARKETPLACE_STATS.rankPercentile}%`}
        />
      </View>
    </View>
  );
};

export default StatsRow;
