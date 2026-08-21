import React from "react";
import { View } from "react-native";
import { Tabs, TabList, TabTrigger, TabSlot } from "expo-router/ui";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { withUniwind } from "uniwind";
import { useTheme } from "@/lib/theme-context";
import TabButton from "@/components/common/TabButton";

const StyledBlurView = withUniwind(BlurView);

const TabsLayout = () => {
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();

  return (
    <Tabs>
      <View style={{ flex: 1, paddingBottom: 96 }}>
        <TabSlot />
      </View>

      <View
        className="absolute bottom-0 left-0 right-0 px-4"
        style={{ paddingBottom: insets.bottom + 8 }}
        pointerEvents="box-none"
      >
        <View
          style={{
            shadowColor: "#000000",
            shadowOpacity: 0.18,
            shadowRadius: 16,
            shadowOffset: { width: 0, height: 8 },
            elevation: 12,
            borderRadius: 28,
            overflow: "hidden",
          }}
        >
          <StyledBlurView
            intensity={64}
            tint={isDark ? "light" : "dark"}
            style={{
              backgroundColor: isDark
                ? "rgba(248, 247, 244, 0.72)"
                : "rgba(14, 15, 12, 0.72)",
              borderTopWidth: 1,
              borderTopColor: isDark
                ? "rgba(14, 15, 12, 0.06)"
                : "rgba(255, 255, 255, 0.08)",
            }}
            className="flex-row px-2 py-2"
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
            <TabTrigger name="profile" asChild>
              <TabButton icon="user" label="Profile" />
            </TabTrigger>
          </StyledBlurView>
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
