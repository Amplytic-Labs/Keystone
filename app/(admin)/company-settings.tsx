import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import {
  SettingsHeader,
  TabNavigation,
  GeneralTab,
  DepartmentsTab,
  LocationsTab,
  PoliciesHolidaysTab,
  type TabId,
} from "@/components/screens/admin/company-settings";

const CompanySettingsScreen = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<TabId>("general");

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
          <SettingsHeader onSave={() => {}} />
          <TabNavigation activeTab={activeTab} onSelect={setActiveTab} />
          <View style={{ paddingHorizontal: 20 }}>
            {activeTab === "general" && <GeneralTab />}
            {activeTab === "departments" && <DepartmentsTab />}
            {activeTab === "locations" && <LocationsTab />}
            {activeTab === "policies" && <PoliciesHolidaysTab />}
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

export default CompanySettingsScreen;
