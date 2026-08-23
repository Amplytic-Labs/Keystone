import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { AdvancedHeader } from "@/components/screens/advanced/_shared";
import { ViewToggle, OrgTreeCard, DepartmentListView, DepartmentStats } from "@/components/screens/advanced/org-chart";
import { useThemeColor } from "heroui-native";

const OrganizationChartScreen = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [viewMode, setViewMode] = useState<"hierarchy" | "list">("hierarchy");

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
          <AdvancedHeader
            title="Organization"
            subtitle="Company Structure"
            onBack={() => router.back()}
          />

          <View style={{ paddingHorizontal: 20, paddingBottom: 16 }}>
            <ViewToggle value={viewMode} onChange={setViewMode} />
          </View>

          <View style={{ paddingHorizontal: 20, paddingBottom: 20 }}>
            {viewMode === "hierarchy" ? <OrgTreeCard /> : <DepartmentListView />}
          </View>

          <DepartmentStats />
        </ScrollView>
      </View>
    </View>
  );
};

export default OrganizationChartScreen;
