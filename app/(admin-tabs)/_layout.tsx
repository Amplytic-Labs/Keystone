import React from "react";
import { View, Pressable, Text } from "react-native";
import { Tabs, TabList, TabTrigger, TabSlot } from "expo-router/ui";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useRouter } from "expo-router";
import AdminTabButton from "@/components/common/AdminTabButton";
import { useSession } from "@/components/common/SessionProvider";

const StyledFeather = withUniwind(Feather);

const AdminTabsLayout = () => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isOwner, isAdministrator, loading, user } = useSession();

  // Protected route: only owner/administrator can access.
  // Also: if not authenticated, redirect to login.
  React.useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/(auth)/login");
      return;
    }
    if (!isOwner && !isAdministrator) {
      router.replace("/(tabs)");
    }
  }, [isOwner, isAdministrator, loading, user, router]);

  if (loading || !user) return null;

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
            <AdminTabButton icon="layout" label="Overview" />
          </TabTrigger>
          <TabTrigger name="employees" asChild>
            <AdminTabButton icon="users" label="People" />
          </TabTrigger>
          <TabTrigger name="settings" asChild>
            <AdminTabButton icon="settings" label="Company" />
          </TabTrigger>
          <TabTrigger name="analytics" asChild>
            <AdminTabButton icon="dollar-sign" label="Payscale" />
          </TabTrigger>
        </View>
      </View>

      <TabList style={{ display: "none" }}>
        <TabTrigger name="index" href="/" />
        <TabTrigger name="employees" href="/employees" />
        <TabTrigger name="settings" href="/settings" />
        <TabTrigger name="analytics" href="/analytics" />
      </TabList>
    </Tabs>
  );
};

export default AdminTabsLayout;
