import React from "react";
import { View } from "react-native";
import { Tabs, TabList, TabTrigger, TabSlot } from "expo-router/ui";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import TabButton from "@/components/common/TabButton";

const TabsLayout = () => {
  const insets = useSafeAreaInsets();

  return (
    <Tabs>
      <View style={{ flex: 1, paddingBottom: 80 }}>
        <TabSlot />
      </View>

      <View
        className="absolute bottom-0 left-0 right-0 px-4"
        style={{ paddingBottom: insets.bottom + 8 }}
        pointerEvents="box-none"
      >
        <View className="flex-row bg-foreground rounded-[24px] px-2 py-2">
          <TabTrigger name="index" asChild>
            <TabButton icon="home" label="Home" />
          </TabTrigger>
          <TabTrigger name="announcements" asChild>
            <TabButton icon="bell" label="Updates" />
          </TabTrigger>
          <TabTrigger name="employees" asChild>
            <TabButton icon="users" label="Team" />
          </TabTrigger>
          <TabTrigger name="calendar" asChild>
            <TabButton icon="calendar" label="Calendar" />
          </TabTrigger>
          <TabTrigger name="profile" asChild>
            <TabButton icon="user" label="Profile" />
          </TabTrigger>
        </View>
      </View>

      <TabList style={{ display: "none" }}>
        <TabTrigger name="index" href="/" />
        <TabTrigger name="announcements" href="/announcements" />
        <TabTrigger name="employees" href="/employees" />
        <TabTrigger name="calendar" href="/calendar" />
        <TabTrigger name="profile" href="/profile" />
      </TabList>
    </Tabs>
  );
};

export default TabsLayout;
