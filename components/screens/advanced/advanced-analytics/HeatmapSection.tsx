import React from "react";
import { View, Text } from "react-native";
import type { HeatmapCell } from "./types";
import { useThemeColor } from "heroui-native";

const getRiskColor = (score: number): string => {
  if (score >= 70) return "#DC2626";
  if (score >= 50) return "#F97316";
  if (score >= 30) return "#FBBF24";
  return "#22C55E";
};

const getRiskBgColor = (score: number): string => {
  if (score >= 70) return "#FEE2E2";
  if (score >= 50) return "#FFF7ED";
  if (score >= 30) return "#FEFCE8";
  return "#DCFCE7";
};

type HeatmapCellViewProps = {
  cell: HeatmapCell;
};

const HeatmapCellView = ({ cell }: HeatmapCellViewProps) => {
  const riskColor = getRiskColor(cell.riskScore);
  return (
    <View
      style={{
        flex: 1,
        aspectRatio: 1,
        borderRadius: 8,
        backgroundColor: riskColor,
        opacity: 0.15 + (cell.riskScore / 100) * 0.85,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text
        style={{
          fontFamily: "SpaceGrotesk-Bold",
          fontSize: 11,
          fontWeight: 700,
          color: cell.riskScore > 40 ? "#FFFFFF" : "#0E0F0C",
        }}
      >
        {cell.riskScore}
      </Text>
    </View>
  );
};

type HeatmapSectionProps = {
  cells: HeatmapCell[];
};

const HeatmapSection = ({ cells }: HeatmapSectionProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const separator = useThemeColor("separator");

  if (cells.length === 0) {
    return (
      <View
        className="bg-surface rounded-[24px] p-5"
        style={{ marginHorizontal: 24, marginTop: 20 }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 17,
            color: foreground,
            marginBottom: 4,
          }}
        >
          Attrition Risk Heatmap
        </Text>
        <Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: mutedForeground }}>
          No data available yet. Heatmap populates once reviews are submitted.
        </Text>
      </View>
    );
  }

  const departments = Array.from(new Set(cells.map((h) => h.department))).slice(0, 5);
  const roles = Array.from(new Set(cells.map((h) => h.role))).slice(0, 4);

  let totalHeadcount = 0;
  let weightedRiskSum = 0;
  for (let i = 0; i < cells.length; i++) {
    totalHeadcount += cells[i].headcount;
    weightedRiskSum += cells[i].riskScore * cells[i].headcount;
  }
  const avgRiskScore = totalHeadcount > 0 ? Math.round(weightedRiskSum / totalHeadcount) : 0;

  return (
    <View
      className="bg-surface rounded-[24px] p-5"
      style={{ marginHorizontal: 24, marginTop: 20 }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: 16,
        }}
      >
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-SemiBold",
              fontSize: 17,
              fontWeight: 600,
              lineHeight: 22,
              color: foreground,
              marginBottom: 4,
            }}
          >
            Attrition Risk Heatmap
          </Text>
          <Text className="text-[12px] text-muted-foreground">
            Flight risk by department & role
          </Text>
        </View>

        <View
          style={{
            alignItems: "center",
            backgroundColor: getRiskBgColor(avgRiskScore),
            borderRadius: 12,
            paddingHorizontal: 12,
            paddingVertical: 8,
          }}
        >
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 20,
              fontWeight: 700,
              color: getRiskColor(avgRiskScore),
            }}
          >
            {`${avgRiskScore}%`}
          </Text>
          <Text className="text-[9px] text-muted-foreground" style={{ fontFamily: "Inter-Medium", fontWeight: 500 }}>
            AVG RISK
          </Text>
        </View>
      </View>

      <View style={{ marginBottom: 12 }}>
        <View style={{ flexDirection: "row", gap: 6, marginBottom: 6 }}>
          <View style={{ width: 90 }}>
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 10,
                fontWeight: 600,
                color: mutedForeground,
              }}
            >
              Dept \ Role
            </Text>
          </View>
          {roles.map((role) => (
            <View key={role} style={{ flex: 1, alignItems: "center" }}>
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 9,
                  fontWeight: 600,
                  color: mutedForeground,
                  textAlign: "center",
                }}
                numberOfLines={1}
              >
                {role.length > 10 ? `${role.substring(0, 8)}..` : role}
              </Text>
            </View>
          ))}
        </View>

        {departments.map((dept) => (
          <View key={dept} style={{ flexDirection: "row", gap: 6, marginBottom: 6 }}>
            <View style={{ width: 90, justifyContent: "center" }}>
              <Text
                style={{
                  fontFamily: "Inter-Medium",
                  fontSize: 11,
                  fontWeight: 500,
                  color: foreground,
                }}
                numberOfLines={1}
              >
                {dept}
              </Text>
            </View>
            {roles.map((role) => {
              const cell = cells.find((h) => h.department === dept && h.role === role);
              const cellData: HeatmapCell =
                cell || { department: dept, role, riskScore: 0, headcount: 0 };
              return <HeatmapCellView key={`${dept}-${role}`} cell={cellData} />;
            })}
          </View>
        ))}
      </View>

      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          paddingTop: 12,
          borderTopWidth: 1,
          borderTopColor: separator,
        }}
      >
        <Text className="text-[11px] text-muted-foreground">Risk Level</Text>
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          {[
            { label: "Low", color: "#22C55E" },
            { label: "Medium", color: "#FBBF24" },
            { label: "High", color: "#F97316" },
            { label: "Critical", color: "#DC2626" },
          ].map((item) => (
            <View
              key={item.label}
              style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
            >
              <View
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 3,
                  backgroundColor: item.color,
                }}
              />
              <Text className="text-[10px] text-muted-foreground">{item.label}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

export default HeatmapSection;
