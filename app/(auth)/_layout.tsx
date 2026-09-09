import React from "react";
import { Stack } from "expo-router";
import { useRouter } from "expo-router";
import { useSession } from "@/components/common/SessionProvider";

const AuthLayout = () => {
  const router = useRouter();
  const { user, loading } = useSession();

  // Auth guard: if user is already authenticated, redirect away from
  // auth screens (login, register, etc.) to the main app.
  React.useEffect(() => {
    if (!loading && user) {
      router.replace("/(tabs)");
    }
  }, [user, loading, router]);

  return (
    <Stack screenOptions={{ headerShown: false }} />
  );
};

export default AuthLayout;
