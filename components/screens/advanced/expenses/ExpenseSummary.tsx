import React from "react";
import { View, Text } from "react-native";
import SummaryCard from "./SummaryCard";
import { summaryData } from "./data";

const ExpenseSummary = () => {
  return (
    <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 }}>
      <View style={{ marginBottom: 16 }}>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 18,
            color: "#0E0F0C",
            lineHeight: 24,
            marginBottom: 4,
          }}
        >
          Expense Overview
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 12,
            color: "#8A8A82",
          }}
        >
          Your claims summary at a glance
        </Text>
      </View>

      <View style={{ flexDirection: "row", gap: 10 }}>
        <SummaryCard
          title="Pending"
          value={summaryData.pending.amount}
          subtitle={`${summaryData.pending.count} claims`}
          accentColor="#FF5A1F"
        />
        <SummaryCard
          title="Approved"
          value={summaryData.approved.amount}
          subtitle={`${summaryData.approved.count} claims`}
          accentColor="#22C55E"
        />
        <SummaryCard
          title="Rejected"
          value={summaryData.rejected.amount}
          subtitle={`${summaryData.rejected.count} claim`}
          accentColor="#8A8A82"
        />
        <SummaryCard
          title="This Month"
          value={summaryData.thisMonth.spent}
          subtitle="spent"
          accentColor="#0E0F0C"
        />
      </View>
    </View>
  );
};

export default ExpenseSummary;
