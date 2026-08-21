import React from "react";
import { View } from "react-native";
import { Tabs, TabList, TabTrigger, TabSlot } from "expo-router/ui";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import TabButton from "@/components/common/TabButton";

const TabsLayout = () => {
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
          <TabTrigger name="more" asChild>
            <TabButton icon="grid" label="More" />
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
        <TabTrigger name="more" href="/more" />
        <TabTrigger name="profile" href="/profile" />
      </TabList>
    </Tabs>
  );
};

export default TabsLayout;
