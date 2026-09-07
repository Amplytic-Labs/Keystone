import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { DepartmentEngagement } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type EngagementRowProps = {
  dept: DepartmentEngagement;
};

const getEnpsColor = (eNPS: number): { bg: string; text: string } => {
  if (eNPS >= 50) return { bg: "#DCFCE7", text: "#16A34A" };
  if (eNPS >= 30) return { bg: "#FEFCE8", text: "#CA8A04" };
  return { bg: "#FEE2E2", text: "#DC2626" };
};

const EngagementRow = ({ dept }: EngagementRowProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const enps = getEnpsColor(dept.eNPS);
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Text
          style={{
            fontFamily: "Inter-Medium",
            fontSize: 12,
            fontWeight: 500,
            color: foreground,
            width: 80,
          }}
          numberOfLines={1}
        >
          {dept.name}
        </Text>
        <View style={{ flex: 1, height: 28, justifyContent: "center" }}>
          <View
            style={{
              height: 28,
              borderRadius: 8,
              backgroundColor: background,
              overflow: "hidden",
            }}
          >
            <View
              style={{
                height: 28,
                borderRadius: 8,
                backgroundColor: dept.color,
                width: `${dept.engagement}%`,
              }}
            />
          </View>
        </View>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 13,
            fontWeight: 600,
            color: foreground,
            width: 34,
            textAlign: "right",
          }}
        >
          {`${dept.engagement}%`}
        </Text>
        <View
          style={{
            backgroundColor: enps.bg,
            borderRadius: 8,
            paddingHorizontal: 6,
            paddingVertical: 3,
            minWidth: 44,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontFamily: "SpaceGrotesk-SemiBold",
              fontSize: 9,
              fontWeight: 600,
              color: enps.text,
            }}
          >
            {`eNPS ${dept.eNPS}`}
          </Text>
        </View>
      </View>
    </View>
  );
};

type EngagementSectionProps = {
  departments: DepartmentEngagement[];
};

const EngagementSection = ({ departments }: EngagementSectionProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const total = departments.length;
  const avg =
    total > 0
      ? Math.round(departments.reduce((sum, d) => sum + d.engagement, 0) / total)
      : 0;

  return (
    <View
      className="bg-surface rounded-[24px] p-5"
      style={{ marginHorizontal: 24, marginTop: 16, marginBottom: 8 }}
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
            Department Engagement
          </Text>
          <Text className="text-[12px] text-muted-foreground">
            Avg review rating by department
          </Text>
        </View>

        <View
          style={{
            backgroundColor: "#0E0F0C",
            borderRadius: 9999,
            paddingHorizontal: 12,
            paddingVertical: 6,
          }}
        >
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 12,
              fontWeight: 700,
              color: "#FFFFFF",
            }}
          >
            {`Avg: ${avg}%`}
          </Text>
        </View>
      </View>

      {departments.length === 0 ? (
        <View style={{ alignItems: "center", paddingVertical: 16 }}>
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: mutedForeground }}>
            No review data per department yet.
          </Text>
        </View>
      ) : (
        <View style={{ gap: 12 }}>
          {departments.map((dept) => (
            <EngagementRow key={dept.name} dept={dept} />
          ))}
        </View>
      )}

      <View
        style={{
          marginTop: 16,
          padding: 14,
          borderRadius: 14,
          backgroundColor: "#FFF7ED",
          flexDirection: "row",
          gap: 12,
          alignItems: "flex-start",
        }}
      >
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            backgroundColor: "#FF5A1F",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <StyledFeather name="cpu" size={18} color="#FFFFFF" />
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 12,
              fontWeight: 600,
              color: foreground,
              marginBottom: 4,
            }}
          >
            Insight
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 12,
              color: mutedForeground,
              lineHeight: 16,
            }}
          >
            Engagement scores are derived from average review ratings per department. Run more performance reviews to refine the data.
          </Text>
        </View>
      </View>
    </View>
  );
};

export default EngagementSection;
