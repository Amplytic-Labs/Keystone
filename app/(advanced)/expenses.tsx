import React, { useState } from "react";
import { View, FlatList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { AdvancedHeader, AddFab } from "@/components/screens/advanced/_shared";
import { useThemeColor } from "heroui-native";
import {
  ExpenseSummary,
  ExpenseTabStrip,
  ExpenseList,
  ExpenseClaimCard,
  expenseClaims,
  type ExpenseTabId,
} from "@/components/screens/advanced/expenses";

const ExpenseManagementScreen = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ExpenseTabId>("my-claims");

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList
          data={expenseClaims}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <View style={{ paddingHorizontal: 20 }}>
              <ExpenseClaimCard claim={item} onPress={() => {}} />
            </View>
          )}
          ListHeaderComponent={
            <View>
              <AdvancedHeader
                title="Expenses"
                subtitle="Manage claims & reimbursements"
                onBack={() => router.back()}
              />
              <ExpenseSummary />
              <View style={{ paddingHorizontal: 20, paddingBottom: 20 }}>
                <ExpenseTabStrip value={activeTab} onChange={setActiveTab} />
              </View>
              <ExpenseList onViewAll={() => {}} />
            </View>
          }
          contentContainerStyle={{ paddingBottom: 96 }}
          showsVerticalScrollIndicator={false}
        />

        <AddFab onPress={() => {}} color="#0E0F0C" iconColor="#FFFFFF" />
      </View>
    </View>
  );
};

export default ExpenseManagementScreen;
