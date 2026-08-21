import React from "react";
import { View } from "react-native";
import { Tabs, TabList, TabTrigger, TabSlot } from "expo-router/ui";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AdminTabButton from "@/components/common/AdminTabButton";

const AdminTabsLayout = () => {
  const insets = useSafeAreaInsets();

  return (
    <Tabs>
      <View style={{ flex: 1 }}>
        <TabSlot />
      </View>

      <View
        style={{
          position: "absolute",
          bottom: insets.bottom + 16,
          left: 16,
          right: 16,
        }}
        pointerEvents="box-none"
      >
        <View
          style={{
            flexDirection: "row",
            backgroundColor: "#0E0F0C",
            borderRadius: 24,
            paddingVertical: 8,
            paddingHorizontal: 4,
            shadowColor: "#000000",
            shadowOpacity: 0.25,
            shadowRadius: 20,
            shadowOffset: { width: 0, height: 8 },
            elevation: 16,
          }}
        >
          <TabTrigger name="dashboard" asChild>
            <AdminTabButton icon="layout" label="Overview" />
          </TabTrigger>
          <TabTrigger name="employees" asChild>
            <AdminTabButton icon="users" label="People" />
          </TabTrigger>
          <TabTrigger name="settings" asChild>
            <AdminTabButton icon="settings" label="Settings" />
          </TabTrigger>
          <TabTrigger name="analytics" asChild>
            <AdminTabButton icon="bar-chart-2" label="Reports" />
          </TabTrigger>
        </View>
      </View>

      <TabList style={{ display: "none" }}>
        <TabTrigger name="dashboard" href="/dashboard" />
        <TabTrigger name="employees" href="/employees" />
        <TabTrigger name="settings" href="/settings" />
        <TabTrigger name="analytics" href="/analytics" />
      </TabList>
    </Tabs>
  );
};

export default AdminTabsLayout;
