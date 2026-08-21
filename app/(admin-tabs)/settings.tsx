import React from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { Switch, ControlField, Label, Description, useThemeColor } from "heroui-native";
import { useState } from "react";

const StyledFeather = withUniwind(Feather);

const SETTINGS_LINKS = [
  { label: "Company Settings", route: "/(admin)/company-settings", icon: "settings" },
  { label: "Notifications", route: "/(settings)/notifications", icon: "bell" },
  { label: "App Settings", route: "/(settings)/settings", icon: "sliders" },
  { label: "Company Setup", route: "/(admin)/company-setup", icon: "briefcase" },
] as const;

const AdminSettingsTab = () => {
  const [background, muted] = useThemeColor(["background", "muted"]);

  const surfaceSecondary = useThemeColor("surface-secondary");

  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [autoApprove, setAutoApprove] = useState(false);
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [weeklyReport, setWeeklyReport] = useState(true);
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120, paddingHorizontal: 20, paddingTop: 12 }}
        >
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: mutedForeground }}>
            Configuration
          </Text>
          <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 24, color: foreground, letterSpacing: -0.5, marginBottom: 20 }}>
            Settings
          </Text>

          <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 11, color: mutedForeground, letterSpacing: 1, textTransform: "uppercase", marginBottom: 10 }}>
            Quick Toggles
          </Text>
          <View style={{ backgroundColor: surface, borderRadius: 16, padding: 16, marginBottom: 24, gap: 16 }}>
            <ControlField isSelected={autoApprove} onSelectedChange={setAutoApprove} animation="disable-all">
              <View style={{ flex: 1 }}>
                <Label>
                  <Label.Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: foreground }}>
                    Auto-approve Leave
                  </Label.Text>
                </Label>
                <Description style={{ fontFamily: "Inter-Regular", fontSize: 12, color: mutedForeground }}>
                  Automatically approve leave requests under 2 days
                </Description>
              </View>
              <ControlField.Indicator>
                <Switch className="w-[44px] h-[26px]">
                  <Switch.Thumb className="w-[20px] h-[20px]" />
                </Switch>
              </ControlField.Indicator>
            </ControlField>

            <ControlField isSelected={emailNotifs} onSelectedChange={setEmailNotifs} animation="disable-all">
              <View style={{ flex: 1 }}>
                <Label>
                  <Label.Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: foreground }}>
                    Email Notifications
                  </Label.Text>
                </Label>
                <Description style={{ fontFamily: "Inter-Regular", fontSize: 12, color: mutedForeground }}>
                  Receive system alerts via email
                </Description>
              </View>
              <ControlField.Indicator>
                <Switch className="w-[44px] h-[26px]">
                  <Switch.Thumb className="w-[20px] h-[20px]" />
                </Switch>
              </ControlField.Indicator>
            </ControlField>

            <ControlField isSelected={weeklyReport} onSelectedChange={setWeeklyReport} animation="disable-all">
              <View style={{ flex: 1 }}>
                <Label>
                  <Label.Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: foreground }}>
                    Weekly Reports
                  </Label.Text>
                </Label>
                <Description style={{ fontFamily: "Inter-Regular", fontSize: 12, color: mutedForeground }}>
                  Auto-generate weekly summary every Monday
                </Description>
              </View>
              <ControlField.Indicator>
                <Switch className="w-[44px] h-[26px]">
                  <Switch.Thumb className="w-[20px] h-[20px]" />
                </Switch>
              </ControlField.Indicator>
            </ControlField>
          </View>

          <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 11, color: mutedForeground, letterSpacing: 1, textTransform: "uppercase", marginBottom: 10 }}>
            Configuration
          </Text>
          <View style={{ gap: 10, marginBottom: 24 }}>
            {SETTINGS_LINKS.map((link) => (
              <Pressable
                key={link.route}
                onPress={() => router.push(link.route as any)}
                style={({ pressed }) => ({
                  backgroundColor: surface,
                  borderRadius: 16,
                  padding: 14,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                  opacity: pressed ? 0.9 : 1,
                })}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    backgroundColor: surfaceSecondary,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <StyledFeather name={link.icon as any} size={18} color="#0E0F0C" />
                </View>
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: foreground, flex: 1 }}>
                  {link.label}
                </Text>
                <StyledFeather name="chevron-right" size={18} color="#8A8A82" />
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

export default AdminSettingsTab;
