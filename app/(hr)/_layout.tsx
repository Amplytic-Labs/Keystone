import React from "react";
import { View, ActivityIndicator } from "react-native";
import { Stack } from "expo-router";
import { useRouter } from "expo-router";
import { useSession } from "@/components/common/SessionProvider";

/**
 * HR module layout — guarded.
 *
 * HR screens (recruitment, onboarding, performance, training, reports,
 * assets) are restricted to users with the "hr", "administrator", or
 * "owner" role. Managers and employees shouldn't reach these screens
 * via deep links — RLS would block their data fetches, but they'd still
 * see the screen shell which is a confusing UX.
 *
 * Previously: this layout was a bare <Stack> with no guards. Any
 * authenticated user could deep-link into /hr/performance etc.
 * Now: redirects to /(tabs) if the user lacks the HR role, and to
 * /(auth)/login if not authenticated.
 */
const HrLayout = () => {
  const router = useRouter();
  const { user, loading, isHR, isAdministrator, isOwner } = useSession();

  React.useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/(auth)/login");
      return;
    }
    if (!isHR && !isAdministrator && !isOwner) {
      router.replace("/(tabs)");
    }
  }, [user, loading, isHR, isAdministrator, isOwner, router]);

  if (loading || !user) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#FF5A1F" />
      </View>
    );
  }

  return <Stack screenOptions={{ headerShown: false }} />;
};

export default HrLayout;
