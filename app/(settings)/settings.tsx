import React, { useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { View, Text, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useThemeColor } from "heroui-native";
import { StatusBar } from "@/components/common/StatusBar";
import { BackButton } from "@/components/common/BackButton";
import { useSession } from "@/components/common/SessionProvider";
import {
  ProfileCard,
  SettingsCard,
  SettingsMenuItem,
  SignOutButton,
  VersionText,
  ROLE_CONFIG,
  PREFERENCES_ITEMS,
  ORGANIZATION_ITEMS,
  SUPPORT_ITEMS,
  APP_VERSION,
  type SettingsRole,
  type SettingsItem,
} from "@/components/screens/settings/settings";

const SettingsScreen = () => {
  const background = useThemeColor("background");
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isOwner, isAdministrator, isHR, signOut, user, profile } = useSession();
  // Persist notifications toggle to AsyncStorage
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  React.useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem("notifications_enabled");
        if (saved !== null) setNotificationsEnabled(saved === "true");
      } catch {}
    })();
  }, []);
  const toggleNotifications = (value: boolean) => {
    setNotificationsEnabled(value);
    AsyncStorage.setItem("notifications_enabled", String(value)).catch(() => {});
  };
  const foreground = useThemeColor("foreground");

  const userRole: SettingsRole = isOwner || isAdministrator ? "admin" : isHR ? "hr" : "employee";
  const currentRole = ROLE_CONFIG[userRole];
  const canViewOrganizationSettings = isOwner || isAdministrator || isHR;

  const ACCOUNT_ITEMS: any[] = [
    { id: "notifications", iconName: "bell", label: "Notifications", subtitle: "Manage push notifications", hasToggle: true },
    { id: "billing", iconName: "credit-card", label: "Billing", subtitle: "Plan and payment", hasToggle: false },
  ];

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  const handleItemPress = (item: any) => {
    if (item.id === "notifications") {
      router.push("/(settings)/notifications");
    } else if (item.id === "billing") {
      router.push("/(settings)/billing");
    }
  };

  const renderItem = (item: any, isLast: boolean) => (
    <SettingsMenuItem
      key={item.id}
      iconName={item.iconName}
      label={item.label}
      subtitle={item.subtitle}
      hasToggle={item.hasToggle}
      toggleValue={item.hasToggle ? notificationsEnabled : undefined}
      onToggle={item.hasToggle ? toggleNotifications : undefined}
      onPress={() => handleItemPress(item)}
      isLast={isLast}
    />
  );

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
          <View style={{ paddingHorizontal: 24, paddingTop: 12, paddingBottom: 20, flexDirection: "row", alignItems: "center" }}>
            <BackButton onPress={handleBack} />
            <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 22, color: foreground, marginLeft: 8, letterSpacing: -0.5 }}>Settings</Text>
          </View>

          <View style={{ paddingHorizontal: 24, marginBottom: 24 }}>
            <ProfileCard
              userId={user?.$id}
              initials={(profile?.full_name || user?.name || "U").charAt(0).toUpperCase()}
              name={profile?.full_name || user?.name || "Unknown"}
              email={profile?.email || user?.email || ""}
              roleLabel={currentRole.label}
              roleColor={currentRole.color}
            />
          </View>

          <View style={{ paddingHorizontal: 24 }}>
            <SettingsCard title="ACCOUNT">
              {ACCOUNT_ITEMS.map((item, index) => renderItem(item, index === ACCOUNT_ITEMS.length - 1))}
            </SettingsCard>

            <SettingsCard title="PREFERENCES">
              {PREFERENCES_ITEMS.map((item, index) => renderItem(item, index === PREFERENCES_ITEMS.length - 1))}
            </SettingsCard>

            {canViewOrganizationSettings && (
              <SettingsCard title="ORGANIZATION">
                {ORGANIZATION_ITEMS.map((item, index) => renderItem(item, index === ORGANIZATION_ITEMS.length - 1))}
              </SettingsCard>
            )}

            <SettingsCard title="SUPPORT">
              {SUPPORT_ITEMS.map((item, index) => renderItem(item, index === SUPPORT_ITEMS.length - 1))}
            </SettingsCard>
          </View>

          <View style={{ paddingHorizontal: 24, marginTop: 24 }}>
            <SignOutButton onPress={signOut} />
          </View>

          <View style={{ paddingTop: 32, paddingBottom: 32 }}>
            <VersionText version={APP_VERSION} />
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

export default SettingsScreen;
