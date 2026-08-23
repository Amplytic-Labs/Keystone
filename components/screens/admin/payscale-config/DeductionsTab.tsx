import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import DeductionItem from "./DeductionItem";
import { useThemeColor } from "heroui-native";
import {
  DEDUCTIONS_BENEFITS,
  EARNINGS_NAMES,
  DEDUCTIONS_NAMES,
  BENEFITS_NAMES,
  type DeductionBenefit,
} from "./data";

const StyledFeather = withUniwind(Feather);

type DeductionsTabProps = {
  benefits: DeductionBenefit[];
  onToggle: (id: number) => void;
};

const SectionLabel = ({ label }: { label: string }) => {
  const mutedForeground = useThemeColor("muted");
  return (
  <Text
    style={{
      fontFamily: "Inter-Bold",
      fontSize: 12,
      color: mutedForeground,
      textTransform: "uppercase",
      letterSpacing: 0.5,
      paddingLeft: 4,
    }}
  >
    {label}
  </Text>
  );
};

const DeductionsTab = ({ benefits, onToggle }: DeductionsTabProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const activeCount = benefits.filter((b) => b.active).length;
  const earnings = benefits.filter((b) => EARNINGS_NAMES.includes(b.name));
  const deductions = benefits.filter((b) => DEDUCTIONS_NAMES.includes(b.name));
  const otherBenefits = benefits.filter((b) => BENEFITS_NAMES.includes(b.name));

  return (
    <View style={{ gap: 12 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <View style={{ gap: 2 }}>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 18,
              color: foreground,
            }}
          >
            Pay Components
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 12,
              color: mutedForeground,
            }}
          >
            {activeCount} of {benefits.length} components active
          </Text>
        </View>
      </View>

      <View style={{ gap: 8 }}>
        <SectionLabel label="Earnings" />
        {earnings.map((item) => (
          <DeductionItem key={item.id} item={item} onToggle={onToggle} />
        ))}
      </View>

      <View style={{ gap: 8, marginTop: 8 }}>
        <SectionLabel label="Deductions" />
        {deductions.map((item) => (
          <DeductionItem key={item.id} item={item} onToggle={onToggle} />
        ))}
      </View>

      <View style={{ gap: 8, marginTop: 8 }}>
        <SectionLabel label="Other Benefits" />
        {otherBenefits.map((item) => (
          <DeductionItem key={item.id} item={item} onToggle={onToggle} />
        ))}
      </View>

      <Pressable
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          paddingVertical: 16,
          paddingHorizontal: 16,
          borderRadius: 20,
          borderWidth: 2,
          borderColor: "#D6D4CC",
          borderStyle: "dashed",
          marginTop: 4,
          opacity: pressed ? 0.85 : 1,
        })}
      >
        <StyledFeather name="plus" size={20} color="#8A8A82" />
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 14,
            color: mutedForeground,
          }}
        >
          Add Custom Component
        </Text>
      </Pressable>
    </View>
  );
};

export const INITIAL_BENEFITS = DEDUCTIONS_BENEFITS;
export default DeductionsTab;
