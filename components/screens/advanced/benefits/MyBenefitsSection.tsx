import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { IconName } from "./types";
import type { BenefitEnrollmentRow } from "./data";
import { statusLabel, statusColor, formatMonthlyCost, iconForBenefit } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type BenefitCardProps = {
  enrollment: BenefitEnrollmentRow;
  onPress?: () => void;
  onToggleAutoRenew?: () => void;
};

const BenefitCard = ({ enrollment, onPress, onToggleAutoRenew }: BenefitCardProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");
  const isActive = enrollment.status === "active" || !enrollment.status;
  const statusBg = isActive ? "rgba(34, 197, 94, 0.12)" : "rgba(239, 68, 68, 0.12)";
  const color = statusColor(enrollment.status || "active");
  const iconName = (iconForBenefit(enrollment.benefit_name) || "plus-circle") as IconName;

  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => ({
        opacity: pressed ? 0.95 : 1,
        flex: 1,
      })}
    >
      <View
        className="bg-surface rounded-[20px] p-4"
        style={{ gap: 12 }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              backgroundColor: background,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name={iconName} size={20} color="#0E0F0C" />
          </View>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: 9999,
              backgroundColor: statusBg,
            }}
          >
            <StyledFeather name="check-circle" size={10} color={color} />
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 10,
                fontWeight: 600,
                color: color,
                letterSpacing: 0.3,
              }}
            >
              {statusLabel(enrollment.status || "active")}
            </Text>
          </View>
        </View>

        <View>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-SemiBold",
              fontWeight: 600,
              fontSize: 14,
              lineHeight: 18,
              color: foreground,
              marginBottom: 4,
            }}
            numberOfLines={1}
          >
            {enrollment.benefit_name}
          </Text>
          <Text className="text-[12px] text-muted-foreground" style={{ lineHeight: 16 }} numberOfLines={1}>
            {enrollment.plan_name || "—"}
          </Text>
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "baseline",
            gap: 4,
          }}
        >
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontWeight: 700,
              fontSize: 16,
              color: foreground,
            }}
          >
            {formatMonthlyCost(enrollment.monthly_cost)}
          </Text>
          <Text className="text-[11px] text-muted-foreground">
            employee · {enrollment.plan_year}
          </Text>
        </View>

        {isActive ? (
          <Pressable
            onPress={onToggleAutoRenew}
            hitSlop={4}
            style={({ pressed }) => ({
              opacity: pressed ? 0.85 : 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingVertical: 8,
              paddingHorizontal: 10,
              backgroundColor: background,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: enrollment.auto_renew ? "#22C55E" : "#D5D3CC",
            })}
          >
            <Text className="text-[11px] text-muted-foreground" style={{ fontFamily: "Inter-Medium" }}>
              Auto-renew
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 11,
                  color: enrollment.auto_renew ? "#22C55E" : muted,
                }}
              >
                {enrollment.auto_renew ? "ON" : "OFF"}
              </Text>
              <StyledFeather
                name={enrollment.auto_renew ? "check-square" : "square"}
                size={14}
                color={enrollment.auto_renew ? "#22C55E" : "#8A8A82"}
              />
            </View>
          </Pressable>
        ) : null}
      </View>
    </Pressable>
  );
};

type MyBenefitsSectionProps = {
  enrollments: BenefitEnrollmentRow[];
  isLoading?: boolean;
  onViewAll?: () => void;
  onPressEnrollment?: (enrollment: BenefitEnrollmentRow) => void;
  onToggleAutoRenew?: (enrollment: BenefitEnrollmentRow) => void;
};

const MyBenefitsSection = ({
  enrollments,
  isLoading,
  onViewAll,
  onPressEnrollment,
  onToggleAutoRenew,
}: MyBenefitsSectionProps) => {
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const rows: BenefitEnrollmentRow[][] = [];
  for (let i = 0; i < enrollments.length; i += 2) {
    rows.push(enrollments.slice(i, i + 2));
  }

  return (
    <View style={{ paddingHorizontal: 24, paddingBottom: 24 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <View>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-SemiBold",
              fontWeight: 600,
              fontSize: 18,
              lineHeight: 24,
              color: foreground,
              marginBottom: 2,
            }}
          >
            My Benefits
          </Text>
          <Text className="text-[12px] text-muted-foreground">
            {enrollments.length} active enrollments
          </Text>
        </View>
        {onViewAll ? (
          <Pressable onPress={onViewAll} hitSlop={4}>
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 12,
                fontWeight: 600,
                color: "#FF5A1F",
              }}
            >
              View All
            </Text>
          </Pressable>
        ) : null}
      </View>

      {isLoading ? (
        <View style={{ alignItems: "center", paddingVertical: 24 }}>
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: muted }}>
            Loading enrollments…
          </Text>
        </View>
      ) : enrollments.length === 0 ? (
        <View
          style={{
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 28,
            backgroundColor: surface,
            borderRadius: 20,
          }}
        >
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted }}>
            No enrollments yet. Tap “Enroll Now” to add a benefit.
          </Text>
        </View>
      ) : (
        <View style={{ gap: 12 }}>
          {rows.map((row, rowIndex) => (
            <View key={rowIndex} style={{ flexDirection: "row", gap: 12 }}>
              {row.map((enrollment) => (
                <BenefitCard
                  key={enrollment.$id}
                  enrollment={enrollment}
                  onPress={() => onPressEnrollment?.(enrollment)}
                  onToggleAutoRenew={() => onToggleAutoRenew?.(enrollment)}
                />
              ))}
              {row.length === 1 && <View style={{ flex: 1 }} />}
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

export default MyBenefitsSection;
