import React from "react";
import { View, Text, Pressable } from "react-native";
import ExpenseClaimCard from "./ExpenseClaimCard";
import { expenseClaims, type ExpenseClaim } from "./data";

type ExpenseListProps = {
  onClaimPress?: (claim: ExpenseClaim) => void;
  onViewAll?: () => void;
};

const ExpenseList = ({ onClaimPress, onViewAll }: ExpenseListProps) => {
  return (
    <View style={{ paddingHorizontal: 20, paddingBottom: 28 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 18,
            color: "#0E0F0C",
            lineHeight: 24,
          }}
        >
          Recent Claims
        </Text>
        <Pressable onPress={onViewAll} hitSlop={8}>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 12,
              color: "#FF5A1F",
            }}
          >
            View all
          </Text>
        </Pressable>
      </View>

      <View>
        {expenseClaims.map((claim) => (
          <ExpenseClaimCard
            key={claim.id}
            claim={claim}
            onPress={onClaimPress}
          />
        ))}
      </View>
    </View>
  );
};

export default ExpenseList;
