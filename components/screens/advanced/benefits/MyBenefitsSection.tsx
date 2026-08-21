import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { Benefit, IconName } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type BenefitCardProps = {
  benefit: Benefit;
  onPress?: () => void;
};

const BenefitCard = ({ benefit, onPress }: BenefitCardProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const statusBg =
    benefit.status === "Enrolled"
      ? "rgba(34, 197, 94, 0.12)"
      : "rgba(138, 138, 130, 0.12)";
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
            <StyledFeather name={benefit.iconName as IconName} size={20} color="#0E0F0C" />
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
            <StyledFeather
              name="check-circle"
              size={10}
              color={benefit.statusColor}
            />
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 10,
                fontWeight: 600,
                color: benefit.statusColor,
                letterSpacing: 0.3,
              }}
            >
              {benefit.status}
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
          >
            {benefit.name}
          </Text>
          <Text
            className="text-[12px] text-muted-foreground"
            style={{ lineHeight: 16 }}
          >
            {benefit.plan}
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
            {benefit.cost}
          </Text>
          <Text className="text-[11px] text-muted-foreground">employee</Text>
        </View>
      </View>
    </Pressable>
  );
};

type MyBenefitsSectionProps = {
  benefits: Benefit[];
  onViewAll: () => void;
};

const MyBenefitsSection = ({ benefits, onViewAll }: MyBenefitsSectionProps) => {
  const foreground = useThemeColor("foreground");
  const accent = useThemeColor("accent");
  const rows: Benefit[][] = [];
  for (let i = 0; i < benefits.length; i += 2) {
    rows.push(benefits.slice(i, i + 2));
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
            {benefits.length} active enrollments
          </Text>
        </View>
        <Pressable onPress={onViewAll} hitSlop={4}>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 12,
              fontWeight: 600,
              color: accent,
            }}
          >
            View All
          </Text>
        </Pressable>
      </View>

      <View style={{ gap: 12 }}>
        {rows.map((row, rowIndex) => (
          <View key={rowIndex} style={{ flexDirection: "row", gap: 12 }}>
            {row.map((benefit) => (
              <BenefitCard key={benefit.id} benefit={benefit} />
            ))}
            {row.length === 1 && <View style={{ flex: 1 }} />}
          </View>
        ))}
      </View>
    </View>
  );
};

export default MyBenefitsSection;
