import React from "react";
import { View, Text } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { BackButton } from "@/components/common/BackButton";
import { useThemeColor } from "heroui-native";
import { useSession } from "@/components/common/SessionProvider";

const StyledFeather = withUniwind(Feather);

// Re-uses the payscale-config screen from (admin) group
// Both (admin)/payscale-config and (admin-tabs)/analytics share the same component
// Per Q25.1: payscale IS analytics, accessible from multiple places
export default function AnalyticsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile } = useSession();
  const [foreground, muted, surface, border, accent] = useThemeColor(["foreground", "muted", "surface", "border", "accent"]);

  // Redirect to the payscale-config screen which already has the full implementation
  // (admin)/payscale-config.tsx has 3 tabs: grades, structures, deductions
  // Per Q28.1: this screen adds a 4th "Analytics" tab on top
  // For now, just redirect to payscale-config
  React.useEffect(() => {
    router.replace("/(admin)/payscale-config");
  }, [router]);

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, alignItems: "center", justifyContent: "center" }}>
        <Text className="text-[14px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>Redirecting to Pay Scale...</Text>
      </View>
    </View>
  );
}
