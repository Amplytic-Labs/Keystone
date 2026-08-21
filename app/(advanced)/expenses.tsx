import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { AdvancedHeader, AddFab } from "@/components/screens/advanced/_shared";
import {
  ExpenseSummary,
  ExpenseTabStrip,
  ExpenseList,
  type ExpenseTabId,
} from "@/components/screens/advanced/expenses";

const ExpenseManagementScreen = () => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ExpenseTabId>("my-claims");

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 96 }}>
          <AdvancedHeader
            title="Expenses"
            subtitle="Manage claims & reimbursements"
            onBack={() => router.back()}
          />

          <ExpenseSummary />

          <View style={{ paddingHorizontal: 20, paddingBottom: 20 }}>
            <ExpenseTabStrip value={activeTab} onChange={setActiveTab} />
          </View>

          <ExpenseList />
        </ScrollView>

        <AddFab onPress={() => {}} color="#0E0F0C" iconColor="#FFFFFF" />
      </View>
    </View>
  );
};

export default ExpenseManagementScreen;
