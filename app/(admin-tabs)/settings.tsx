import React from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import { useSession } from "@/components/common/SessionProvider";

const StyledFeather = withUniwind(Feather);

/**
 * Admin "Company" tab — redirects to the full company-settings screen.
 * The actual settings UI lives at app/(admin)/company-settings.tsx.
 * This tab is a launcher card that navigates there.
 */
const CompanySettingsTabScreen = () => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isOwner, isAdministrator } = useSession();
  const [foreground, muted, surface, background] = useThemeColor(["foreground", "muted", "surface", "background"]);

  const settingsLinks = [
    { label: "Company Settings", desc: "Departments, locations, holidays, leave types", icon: "settings", route: "/(admin)/company-settings" },
    { label: "Payscale Config", desc: "Pay grades, salary structures, deductions", icon: "dollar-sign", route: "/(admin)/payscale-config" },
    { label: "Onboarding Builder", desc: "Create and manage onboarding templates", icon: "clipboard-list", route: "/(admin)/onboarding-builder" },
    { label: "Data Import", desc: "Bulk import employees from CSV", icon: "upload", route: "/(admin)/data-import" },
    { label: "Salary Changes", desc: "Review and approve salary change requests", icon: "trending-up", route: "/(admin)/salary-changes" },
    { label: "Company Setup", desc: "Complete the initial setup wizard", icon: "check-square", route: "/(admin)/company-setup" },
  ];

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top }}>
        <View className="px-6 pt-4 pb-2">
          <Text className="text-[22px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold", letterSpacing: -0.5 }}>Company</Text>
        </View>
        <View className="px-6 mt-2">
          {settingsLinks.map((item, i) => (
            <Pressable
              key={i}
              onPress={() => router.push(item.route as any)}
              style={({ pressed }) => ({
                backgroundColor: surface,
                borderRadius: 16,
                padding: 16,
                flexDirection: "row",
                alignItems: "center",
                gap: 14,
                marginBottom: 8,
                opacity: pressed ? 0.92 : 1,
              })}
            >
              <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: "rgba(255, 90, 31, 0.1)", alignItems: "center", justifyContent: "center" }}>
                <StyledFeather name={item.icon as any} size={18} className="text-accent" />
              </View>
              <View className="flex-1">
                <Text className="text-[15px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>{item.label}</Text>
                <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>{item.desc}</Text>
              </View>
              <StyledFeather name="chevron-right" size={18} className="text-muted-foreground" />
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
};

import { Text, Pressable } from "react-native";

export default CompanySettingsTabScreen;
