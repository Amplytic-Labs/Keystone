import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { useRole } from "@/components/common/RoleContext";
import { useThemeColor } from "heroui-native";
import {
  Header,
  FilterTabs,
  NotificationList,
  NOTIFICATIONS,
  FILTER_TABS,
} from "@/components/screens/settings/notifications";

const NotificationsScreen = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { canAccessHRFeatures } = useRole();
  const [activeFilter, setActiveFilter] = useState("all");

  const isManager = canAccessHRFeatures();
  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View
        style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 32 }}
        >
          <Header onBack={handleBack} onMarkAllRead={() => {}} />

          <FilterTabs
            tabs={FILTER_TABS}
            activeTab={activeFilter}
            onSelect={setActiveFilter}
          />

          <NotificationList
            notifications={NOTIFICATIONS}
            showActions={isManager}
          />
        </ScrollView>
      </View>
    </View>
  );
};

export default NotificationsScreen;
