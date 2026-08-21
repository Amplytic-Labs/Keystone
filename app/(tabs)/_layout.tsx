import React from "react";
import { Tabs } from "expo-router";
import { TabBar } from "@/components/common/TabBar";

const TabsLayout = () => {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="announcements" options={{ title: "Updates" }} />
      <Tabs.Screen name="employees" options={{ title: "Team" }} />
      <Tabs.Screen name="calendar" options={{ title: "Calendar" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
};

export default TabsLayout;
