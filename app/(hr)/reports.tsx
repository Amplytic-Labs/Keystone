import React from "react";
import { View, Text, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useThemeColor } from "heroui-native";
import { StatusBar } from "@/components/common/StatusBar";
import { BackButton } from "@/components/common/BackButton";
import {
  PeriodFilter,
  MetricCard,
  DepartmentBreakdown,
  AttendanceTrendChart,
  ExportActions,
  METRICS,
} from "@/components/screens/hr/reports";

const ReportsScreen = () => {
  const [background, muted] = useThemeColor(["background", "muted"]);

  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [activePeriod, setActivePeriod] = React.useState("This Month");
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
          <View
            style={{
              paddingHorizontal: 20,
              paddingTop: 12,
              paddingBottom: 16,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <BackButton onPress={() => router.back()} />
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-Bold",
                  fontSize: 24,
                  color: foreground,
                  lineHeight: 30,
                  letterSpacing: -0.5,
                }}
              >
                Reports
              </Text>
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 13,
                  color: mutedForeground,
                  marginTop: 2,
                }}
              >
                People analytics at a glance
              </Text>
            </View>
          </View>

          <PeriodFilter activePeriod={activePeriod} onChange={setActivePeriod} />

          <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
              {METRICS.map((metric) => (
                <MetricCard key={metric.id} metric={metric} />
              ))}
            </View>
          </View>

          <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
            <DepartmentBreakdown />
          </View>

          <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
            <AttendanceTrendChart />
          </View>

          <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
            <ExportActions />
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

export default ReportsScreen;
