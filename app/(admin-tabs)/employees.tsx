import React from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeColor } from "heroui-native";
import { StatusBar } from "@/components/common/StatusBar";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

const DEPARTMENTS = [
  { name: "Engineering", count: 48, color: "#FF5A1F" },
  { name: "Sales", count: 32, color: "#3B82F6" },
  { name: "Marketing", count: 18, color: "#22C55E" },
  { name: "HR", count: 8, color: "#A855F7" },
  { name: "Finance", count: 12, color: "#F59E0B" },
  { name: "Operations", count: 15, color: "#EF4444" },
];

const NEW_HIRES = [
  { name: "Alex Rivera", role: "Software Engineer", dept: "Engineering", date: "Mar 25" },
  { name: "Emma Wilson", role: "Product Designer", dept: "Design", date: "Mar 28" },
  { name: "James Park", role: "Sales Rep", dept: "Sales", date: "Apr 01" },
];

const HR_LINKS: Array<{ label: string; route: string; icon: string; badge?: string }> = [
  { label: "Recruitment", route: "/(hr)/recruitment", icon: "user-plus", badge: "8 open" },
  { label: "Onboarding", route: "/(hr)/onboarding", icon: "check-circle", badge: "3 active" },
  { label: "Training", route: "/(hr)/training", icon: "book-open" },
  { label: "Performance", route: "/(hr)/performance", icon: "trending-up" },
  { label: "Assets", route: "/(hr)/assets", icon: "package" },
  { label: "Reports", route: "/(hr)/reports", icon: "file-text" },
];

export default function AdminPeopleTab() {
  const [background, muted] = useThemeColor(["background", "muted"]);

  const [surfaceSecondary, border] = useThemeColor(["surface-secondary", "border"]);

  const insets = useSafeAreaInsets();
  const router = useRouter();
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const accent = useThemeColor("accent");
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
            Workforce
          </Text>
          <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 24, color: foreground, letterSpacing: -0.5, marginBottom: 20 }}>
            People Operations
          </Text>

          <View style={{ flexDirection: "row", gap: 10, marginBottom: 20 }}>
            <View style={{ flex: 1, backgroundColor: "#0E0F0C", borderRadius: 20, padding: 16 }}>
              <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: "rgba(244, 242, 236, 0.5)", letterSpacing: 1, textTransform: "uppercase" }}>
                TOTAL
              </Text>
              <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 32, color: accent, marginTop: 4 }}>
                248
              </Text>
              <Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: "rgba(244, 242, 236, 0.6)", marginTop: 2 }}>
                231 active employees
              </Text>
            </View>
            <View style={{ flex: 1, backgroundColor: surface, borderRadius: 20, padding: 16 }}>
              <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: mutedForeground, letterSpacing: 1, textTransform: "uppercase" }}>
                NEW THIS MONTH
              </Text>
              <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 32, color: foreground, marginTop: 4 }}>
                12
              </Text>
              <Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: mutedForeground, marginTop: 2 }}>
                3 starting this week
              </Text>
            </View>
          </View>

          <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 16, color: foreground, marginBottom: 12 }}>
            By Department
          </Text>
          <View style={{ backgroundColor: surface, borderRadius: 16, padding: 16, marginBottom: 20 }}>
            {DEPARTMENTS.map((dept, index) => (
              <View
                key={dept.name}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingVertical: 10,
                  borderBottomWidth: index < DEPARTMENTS.length - 1 ? 1 : 0,
                  borderBottomColor: border,
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flex: 1 }}>
                  <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: dept.color }} />
                  <Text style={{ fontFamily: "Inter-Medium", fontSize: 14, color: foreground }}>
                    {dept.name}
                  </Text>
                </View>
                <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 15, color: foreground }}>
                  {dept.count}
                </Text>
              </View>
            ))}
          </View>

          <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 16, color: foreground, marginBottom: 12 }}>
            Upcoming Start Dates
          </Text>
          <View style={{ backgroundColor: surface, borderRadius: 16, padding: 16, marginBottom: 20 }}>
            {NEW_HIRES.map((hire, index) => (
              <View
                key={hire.name}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                  paddingVertical: 10,
                  borderBottomWidth: index < NEW_HIRES.length - 1 ? 1 : 0,
                  borderBottomColor: border,
                }}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    backgroundColor: "rgba(255, 90, 31, 0.1)",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <StyledFeather name="user-plus" size={16} color="#FF5A1F" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground }}>
                    {hire.name}
                  </Text>
                  <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: mutedForeground }}>
                    {hire.role} · starts {hire.date}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 16, color: foreground, marginBottom: 12 }}>
            HR Tools
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {HR_LINKS.map((link) => (
              <Pressable
                key={link.route}
                onPress={() => router.push(link.route as any)}
                style={({ pressed }) => ({
                  width: "48%",
                  flexGrow: 1,
                  flexBasis: 0,
                  backgroundColor: surface,
                  borderRadius: 16,
                  padding: 14,
                  gap: 10,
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
                <View>
                  <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground }}>
                    {link.label}
                  </Text>
                  {link.badge && (
                    <Text style={{ fontFamily: "Inter-Medium", fontSize: 11, color: accent, marginTop: 2 }}>
                      {link.badge}
                    </Text>
                  )}
                </View>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
