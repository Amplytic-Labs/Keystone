import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { AtRiskEmployee, RiskLevel } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

const getRiskColor = (score: number): string => {
  if (score >= 70) return "#DC2626";
  if (score >= 50) return "#F97316";
  if (score >= 30) return "#FBBF24";
  return "#22C55E";
};

const getRiskLabel = (level: RiskLevel): { text: string; bgColor: string; textColor: string } => {
  switch (level) {
    case "critical":
      return { text: "Critical", bgColor: "#FEE2E2", textColor: "#DC2626" };
    case "high":
      return { text: "High Risk", bgColor: "#FFF7ED", textColor: "#EA580C" };
    case "medium":
      return { text: "Medium", bgColor: "#FEFCE8", textColor: "#CA8A04" };
    default:
      return { text: "Low", bgColor: "#DCFCE7", textColor: "#16A34A" };
  }
};

const formatReviewDate = (iso: string): string => {
  try {
    const date = new Date(iso);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  } catch {
    return iso;
  }
};

type AtRiskCardProps = {
  employee: AtRiskEmployee;
};

const AtRiskCard = ({ employee }: AtRiskCardProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const separator = useThemeColor("separator");
  const riskColor = getRiskColor(employee.riskScore);
  const riskInfo = getRiskLabel(employee.riskLevel);
  const initials = employee.name
    .split(" ")
    .map((n) => n[0])
    .join("");

  const avatarBg = employee.riskScore >= 80 ? "#FEE2E2" : "#F4F2EC";
  const avatarTextColor = employee.riskScore >= 80 ? "#DC2626" : "#0E0F0C";

  return (
    <View
      style={{
        backgroundColor: surface,
        borderRadius: 16,
        padding: 16,
        gap: 12,
        borderLeftWidth: 4,
        borderLeftColor: riskColor,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <View style={{ flexDirection: "row", gap: 12, alignItems: "center", flex: 1 }}>
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              backgroundColor: avatarBg,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 16,
                fontWeight: 600,
                color: avatarTextColor,
              }}
            >
              {initials}
            </Text>
          </View>

          <View style={{ flex: 1, gap: 2 }}>
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 14,
                fontWeight: 600,
                color: foreground,
              }}
            >
              {employee.name}
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 12,
                color: mutedForeground,
              }}
            >
              {`${employee.role} • ${employee.department}`}
            </Text>
          </View>
        </View>

        <View style={{ alignItems: "flex-end", gap: 4 }}>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 22,
              fontWeight: 700,
              color: riskColor,
            }}
          >
            {employee.riskScore}
          </Text>
          <View
            style={{
              backgroundColor: riskInfo.bgColor,
              borderRadius: 9999,
              paddingHorizontal: 8,
              paddingVertical: 3,
            }}
          >
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 10,
                fontWeight: 600,
                color: riskInfo.textColor,
              }}
            >
              {riskInfo.text}
            </Text>
          </View>
        </View>
      </View>

      {employee.keyFactors.length > 0 ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {employee.keyFactors.map((factor) => (
            <View
              key={factor}
              style={{
                backgroundColor: background,
                borderRadius: 9999,
                paddingHorizontal: 10,
                paddingVertical: 4,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-Medium",
                  fontSize: 11,
                  fontWeight: 500,
                  color: foreground,
                }}
              >
                {factor}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          paddingTop: 8,
          borderTopWidth: 1,
          borderTopColor: separator,
        }}
      >
        <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: mutedForeground }}>
          {`Tenure: ${employee.tenureMonths}mo`}
        </Text>
        <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: mutedForeground }}>
          {`Last review: ${formatReviewDate(employee.lastReview)}`}
        </Text>
      </View>
    </View>
  );
};

type AtRiskEmployeesSectionProps = {
  employees: AtRiskEmployee[];
  onViewReport?: () => void;
};

const AtRiskEmployeesSection = ({ employees, onViewReport }: AtRiskEmployeesSectionProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");

  let criticalCount = 0;
  let highRiskCount = 0;
  for (let i = 0; i < employees.length; i++) {
    const level = employees[i].riskLevel;
    if (level === "critical") criticalCount++;
    else if (level === "high") highRiskCount++;
  }

  return (
    <View
      className="bg-surface rounded-[24px] p-5"
      style={{ marginHorizontal: 24, marginTop: 16 }}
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
            Flight Risk Alerts
          </Text>
          <Text className="text-[12px] text-muted-foreground">
            Employees with declining reviews or no recent review
          </Text>
        </View>

        <View style={{ flexDirection: "row", gap: 6 }}>
          <View
            style={{
              backgroundColor: "#FEE2E2",
              borderRadius: 9999,
              paddingHorizontal: 10,
              paddingVertical: 4,
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
            }}
          >
            <StyledFeather name="alert-triangle" size={12} color="#DC2626" />
            <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 12, fontWeight: 700, color: "#DC2626" }}>
              {criticalCount}
            </Text>
          </View>
          <View
            style={{
              backgroundColor: "#FFF7ED",
              borderRadius: 9999,
              paddingHorizontal: 10,
              paddingVertical: 4,
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
            }}
          >
            <StyledFeather name="shield" size={12} color="#EA580C" />
            <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 12, fontWeight: 700, color: "#EA580C" }}>
              {highRiskCount}
            </Text>
          </View>
        </View>
      </View>

      {employees.length === 0 ? (
        <View style={{ alignItems: "center", paddingVertical: 16 }}>
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: mutedForeground }}>
            No employees flagged for flight risk right now.
          </Text>
        </View>
      ) : (
        <View style={{ gap: 12 }}>
          {employees.slice(0, 5).map((emp) => (
            <AtRiskCard key={emp.id} employee={emp} />
          ))}
        </View>
      )}

      {onViewReport && employees.length > 5 ? (
        <Pressable
          onPress={onViewReport}
          style={({ pressed }) => ({
            marginTop: 16,
            padding: 14,
            backgroundColor: background,
            borderRadius: 14,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <StyledFeather name="eye" size={16} color="#0E0F0C" />
          <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, fontWeight: 600, color: foreground }}>
            View Full Risk Report
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
};

export default AtRiskEmployeesSection;
