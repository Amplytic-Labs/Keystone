import React from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeColor } from "heroui-native";
import { StatusBar } from "@/components/common/StatusBar";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { LineAreaChart, type LineDataPoint, DonutChart } from "@/components/common/charts";

const StyledFeather = withUniwind(Feather);

const TREND_DATA: LineDataPoint[] = [
  { label: "W1", value: 180 },
  { label: "W2", value: 210 },
  { label: "W3", value: 195 },
  { label: "W4", value: 230 },
  { label: "W5", value: 245 },
  { label: "W6", value: 231 },
];

const HEADCOUNT_DATA: LineDataPoint[] = [
  { label: "Jan", value: 220 },
  { label: "Feb", value: 225 },
  { label: "Mar", value: 232 },
  { label: "Apr", value: 241 },
  { label: "May", value: 248 },
];

const ANALYTICS_LINKS = [
  { label: "Advanced Analytics", route: "/(advanced)/advanced-analytics", icon: "bar-chart-2" },
  { label: "Reports", route: "/(hr)/reports", icon: "file-text" },
  { label: "Goals & OKR", route: "/(advanced)/goals-okr", icon: "target" },
  { label: "Org Chart", route: "/(advanced)/org-chart", icon: "git-branch" },
  { label: "Expenses", route: "/(advanced)/expenses", icon: "credit-card" },
  { label: "Shifts", route: "/(advanced)/shifts", icon: "clock" },
  { label: "Travel", route: "/(advanced)/travel", icon: "plane" },
  { label: "Helpdesk", route: "/(advanced)/helpdesk", icon: "help-circle" },
  { label: "Surveys", route: "/(advanced)/surveys", icon: "check-square" },
  { label: "Benefits", route: "/(advanced)/benefits", icon: "gift" },
  { label: "Skills", route: "/(advanced)/skills-marketplace", icon: "award" },
  { label: "Offboarding", route: "/(advanced)/offboarding", icon: "log-out" },
] as const;

const AdminReportsTab = () => {
  const [background, muted] = useThemeColor(["background", "muted"]);

  const surfaceSecondary = useThemeColor("surface-secondary");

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
            Insights
          </Text>
          <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 24, color: foreground, letterSpacing: -0.5, marginBottom: 20 }}>
            Reports & Analytics
          </Text>

          <View style={{ flexDirection: "row", gap: 10, marginBottom: 20 }}>
            <View style={{ flex: 1, backgroundColor: "#0E0F0C", borderRadius: 16, padding: 14 }}>
              <Text style={{ fontFamily: "Inter-Regular", fontSize: 10, color: "rgba(244, 242, 236, 0.5)", letterSpacing: 1, textTransform: "uppercase" }}>
                HEADCOUNT
              </Text>
              <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 28, color: accent, marginTop: 4 }}>
                248
              </Text>
              <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: "rgba(244, 242, 236, 0.6)", marginTop: 2 }}>
                +12 this month
              </Text>
            </View>
            <View style={{ flex: 1, backgroundColor: surface, borderRadius: 16, padding: 14, alignItems: "center" }}>
              <Text style={{ fontFamily: "Inter-Regular", fontSize: 10, color: mutedForeground, letterSpacing: 1, textTransform: "uppercase", marginBottom: 8 }}>
                DEPT
              </Text>
              <DonutChart
                segments={[
                  { value: 48, color: accent },
                  { value: 32, color: "#3B82F6" },
                  { value: 18, color: "#22C55E" },
                  { value: 12, color: "#A855F7" },
                ]}
                size={72}
                strokeWidth={8}
                centerLabel="110"
                centerSubLabel="Eng"
              />
            </View>
          </View>

          <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 16, color: foreground, marginBottom: 12 }}>
            Attendance Trend (6 weeks)
          </Text>
          <View style={{ backgroundColor: surface, borderRadius: 16, padding: 16, marginBottom: 20, alignItems: "center" }}>
            <LineAreaChart data={TREND_DATA} width={280} height={120} showGrid showDots />
          </View>

          <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 16, color: foreground, marginBottom: 12 }}>
            Headcount Growth
          </Text>
          <View style={{ backgroundColor: surface, borderRadius: 16, padding: 16, marginBottom: 20, alignItems: "center" }}>
            <LineAreaChart data={HEADCOUNT_DATA} width={280} height={120} showGrid />
          </View>

          <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 16, color: foreground, marginBottom: 12 }}>
            All Tools
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {ANALYTICS_LINKS.map((link) => (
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
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground }}>
                  {link.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

export default AdminReportsTab;
