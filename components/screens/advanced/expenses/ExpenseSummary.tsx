import React from "react";
import { View, Text } from "react-native";
import SummaryCard from "./SummaryCard";
import type { SummaryData } from "./data";
import { useThemeColor } from "heroui-native";

type ExpenseSummaryProps = {
  summary: SummaryData;
};

const ExpenseSummary = ({ summary }: ExpenseSummaryProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 }}>
      <View style={{ marginBottom: 16 }}>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 18,
            color: foreground,
            lineHeight: 24,
            marginBottom: 4,
          }}
        >
          Expense Overview
        </Text>
        <Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: mutedForeground }}>
          Your claims summary at a glance
        </Text>
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        <View style={{ width: "48%" }}>
          <SummaryCard
            title="Pending"
            value={summary.pending.amount}
            subtitle={`${summary.pending.count} claims`}
            accentColor="#FF5A1F"
          />
        </View>
        <View style={{ width: "48%" }}>
          <SummaryCard
            title="Approved"
            value={summary.approved.amount}
            subtitle={`${summary.approved.count} claims`}
            accentColor="#22C55E"
          />
        </View>
        <View style={{ width: "48%" }}>
          <SummaryCard
            title="Rejected"
            value={summary.rejected.amount}
            subtitle={`${summary.rejected.count} claims`}
            accentColor="#8A8A82"
          />
        </View>
        <View style={{ width: "48%" }}>
          <SummaryCard
            title="This Month"
            value={summary.thisMonth.spent}
            subtitle="spent"
            accentColor="#0E0F0C"
          />
        </View>
      </View>
    </View>
  );
};

export default ExpenseSummary;
