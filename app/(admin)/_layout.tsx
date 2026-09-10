import React from "react";
import { View, ActivityIndicator } from "react-native";
import { Stack } from "expo-router";
import { useRouter } from "expo-router";
import { useSession } from "@/components/common/SessionProvider";

const AdminLayout = () => {
  const router = useRouter();
  const { user, loading, isOwner, isAdministrator, isHR } = useSession();

  // Auth + role guard: only owner/administrator/HR can access admin screens
  React.useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/(auth)/login");
      return;
    }
    if (!isOwner && !isAdministrator && !isHR) {
      router.replace("/(tabs)");
    }
  }, [user, loading, isOwner, isAdministrator, isHR, router]);

  if (loading || !user) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#FF5A1F" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }} />
  );
};

export default AdminLayout;
