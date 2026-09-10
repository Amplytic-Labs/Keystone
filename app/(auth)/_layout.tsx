import React from "react";
import { Stack } from "expo-router";
import { useRouter } from "expo-router";
import { useSession } from "@/components/common/SessionProvider";

const AuthLayout = () => {
  const router = useRouter();
  const { user, loading, isOwner, isAdministrator } = useSession();

  React.useEffect(() => {
    if (!loading && user) {
      if (isOwner || isAdministrator) {
        router.replace("/(admin-tabs)");
      } else {
        router.replace("/(tabs)");
      }
    }
  }, [user, loading, isOwner, isAdministrator, router]);

  return (
    <Stack screenOptions={{ headerShown: false }} />
  );
};

export default AuthLayout;
