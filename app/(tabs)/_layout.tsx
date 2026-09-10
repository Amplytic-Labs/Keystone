import React from "react";
import { View } from "react-native";
import { Tabs, TabList, TabTrigger, TabSlot } from "expo-router/ui";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ActivityIndicator } from "react-native";
import TabButton from "@/components/common/TabButton";
import { useTheme } from "@/lib/theme-context";
import { useSession } from "@/components/common/SessionProvider";

const TabsLayout = () => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isDark } = useTheme();
  const { user, loading } = useSession();

  // Auth guard: if not authenticated, redirect to login.
  // Prevents unauthenticated users from accessing tabs via deep links.
  React.useEffect(() => {
    if (!loading && !user) {
      router.replace("/(auth)/login");
    }
  }, [user, loading, router]);

  // Auth guard: if not authenticated, redirect to login.
  // But DON'T block rendering with a spinner — show the tab bar immediately
  // with whatever data is available. The SessionProvider's loading state
  // is handled by individual screens (they show their own loading states).
  // This makes tab switching feel instant instead of showing a full-screen
  // spinner on every app launch.
  React.useEffect(() => {
    if (!loading && !user) {
      router.replace("/(auth)/login");
    }
  }, [user, loading, router]);

  // If not authenticated AND loading is done, redirect will happen via effect.
  // Show tab bar immediately even during loading — screens handle their own
  // loading states via useCachedQuery (skeleton/spinner per screen).
  if (!loading && !user) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#FF5A1F" />
      </View>
    );
  }

  const tabBarBackground = isDark ? "#1A1B18" : "#F4F2EC";
  const tabBarShadow = isDark ? "rgba(0,0,0,0.45)" : "rgba(0,0,0,0.12)";
  const tabBarBorder = isDark ? "#383936" : "#E3E0D7";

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
            backgroundColor: tabBarBackground,
            borderColor: tabBarBorder,
            borderWidth: 1,
            borderRadius: 24,
            paddingVertical: 8,
            paddingHorizontal: 4,
            shadowColor: tabBarShadow,
            shadowOpacity: 1,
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
