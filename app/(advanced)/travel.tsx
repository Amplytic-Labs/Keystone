import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { AdvancedHeader } from "@/components/screens/advanced/_shared";
import { useThemeColor } from "heroui-native";
import {
  BudgetOverviewCard,
  TravelTabs,
  TripsList,
  NewRequestDialog,
  QuickActions,
  type TravelTabId,
} from "@/components/screens/advanced/travel";

const TravelManagementScreen = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TravelTabId>("upcoming");
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
          <AdvancedHeader
            title="Travel"
            subtitle="Business trips & bookings"
            titleSize={22}
            onBack={() => router.back()}
          />

          <BudgetOverviewCard />

          <TravelTabs value={activeTab} onChange={setActiveTab} />

          <TripsList activeTab={activeTab} />

          <QuickActions onNewRequest={() => setDialogOpen(true)} />
        </ScrollView>

        <NewRequestDialog isOpen={dialogOpen} onOpenChange={setDialogOpen} />
      </View>
    </View>
  );
};

export default TravelManagementScreen;
