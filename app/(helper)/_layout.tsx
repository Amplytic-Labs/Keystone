import React from "react";
import { View, ActivityIndicator } from "react-native";
import { Stack } from "expo-router";
import { useRouter } from "expo-router";
import { useSession } from "@/components/common/SessionProvider";

/**
 * Helper module layout — guarded.
 *
 * Helper screens (attendance, payroll, team-detail) expose sensitive
 * company-wide data — attendance records, payroll runs, and team member
 * details. Restrict to hr/administrator/owner/manager roles. A regular
 * employee who deep-links here should be bounced back to /(tabs).
 *
 * Managers ARE allowed — they need /team-detail for their direct reports,
 * and they can view (but not edit) attendance + payroll summary.
 *
 * Previously: this layout was a bare <Stack> with no guards.
 */
const HelperLayout = () => {
  const router = useRouter();
  const { user, loading, isHR, isAdministrator, isOwner, isManager } = useSession();

  React.useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/(auth)/login");
      return;
    }
    if (!isHR && !isAdministrator && !isOwner && !isManager) {
      router.replace("/(tabs)");
    }
  }, [user, loading, isHR, isAdministrator, isOwner, isManager, router]);

  if (loading || !user) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#FF5A1F" />
      </View>
    );
  }

  return <Stack screenOptions={{ headerShown: false }} />;
};

export default HelperLayout;
