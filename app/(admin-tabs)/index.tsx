import React from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

const QUICK_LINKS = [
  { label: "Company Setup", route: "/(admin)/company-setup", icon: "briefcase" },
  { label: "Company Settings", route: "/(admin)/company-settings", icon: "settings" },
  { label: "Employee Management", route: "/(admin)/employee-mgmt", icon: "users" },
  { label: "Payscale Config", route: "/(admin)/payscale-config", icon: "dollar-sign" },
  { label: "Data Import", route: "/(admin)/data-import", icon: "upload" },
  { label: "Onboarding Builder", route: "/(admin)/onboarding-builder", icon: "git-branch" },
] as const;

export default function AdminDashboardTab() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120, paddingHorizontal: 20, paddingTop: 12 }}
        >
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 30,
              color: "#0E0F0C",
              letterSpacing: -0.75,
              marginBottom: 24,
            }}
          >
            Admin Overview
          </Text>

          <View style={{ gap: 10 }}>
            {QUICK_LINKS.map((link) => (
              <Pressable
                key={link.route}
                onPress={() => router.push(link.route as any)}
                style={({ pressed }) => ({
                  backgroundColor: "#FFFFFF",
                  borderRadius: 16,
                  padding: 16,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                  opacity: pressed ? 0.9 : 1,
                })}
              >
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    backgroundColor: "#EBE8E0",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <StyledFeather name={link.icon as any} size={20} color="#0E0F0C" />
                </View>
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 15,
                    color: "#0E0F0C",
                    flex: 1,
                  }}
                >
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
}
