import React, { useMemo, useState } from "react";
import { View, Text, FlatList, ActivityIndicator, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import { useSession } from "@/components/common/SessionProvider";
import { useCachedQuery } from "@/lib/local-cache/hooks";
import { Query } from "react-native-appwrite";

import {
  Header,
  TimePeriodSelect,
  KeyMetricsSection,
  HeatmapSection,
  DiversitySection,
  TrendChartsSection,
  AtRiskEmployeesSection,
  EngagementSection,
  computeAnalytics,
  TIME_PERIODS,
  type OrgUserRow,
  type DepartmentRow,
  type ReviewRow,
  type CalendarEventRow,
  type TimePeriod,
} from "@/components/screens/advanced/advanced-analytics";

const FEATURE_KEY = "advanced_analytics";

const AdvancedAnalyticsScreen = () => {
  const insets = useSafeAreaInsets();
  const { profile, isHR, isAdministrator, isOwner, planTier, enabledFeatures } = useSession();
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");
  const surface = useThemeColor("surface");

  const companyId = profile?.company_id || "";
  const featureEnabled = enabledFeatures.includes(FEATURE_KEY);
  const tierAllowed = planTier === "pro" || planTier === "enterprise";
  const canView = isHR || isAdministrator || isOwner;

  const [period, setPeriod] = useState<TimePeriod>(TIME_PERIODS[1]);

  const sinceDate = useMemo(() => {
    const d = new Date();
    if (period.value === "30d") d.setDate(d.getDate() - 30);
    else if (period.value === "90d") d.setDate(d.getDate() - 90);
    else if (period.value === "6m") d.setMonth(d.getMonth() - 6);
    else if (period.value === "12m") d.setFullYear(d.getFullYear() - 1);
    return d;
  }, [period.value]);

  const { data: users, isLoading: usersLoading } = useCachedQuery<OrgUserRow>(
    "users",
    [Query.equal("company_id", companyId), Query.limit(25)],
    { ttlMs: 24 * 60 * 60_000, limit: 25 }
  );

  const { data: departments } = useCachedQuery<DepartmentRow>(
    "departments",
    [Query.equal("company_id", companyId), Query.limit(50)],
    { ttlMs: 24 * 60 * 60_000, limit: 50 }
  );

  const { data: reviews } = useCachedQuery<ReviewRow>(
    "reviews",
    [Query.equal("company_id", companyId), Query.orderDesc("created_at"), Query.limit(25)],
    { ttlMs: 30_000, limit: 25 }
  );

  const { data: events } = useCachedQuery<CalendarEventRow>(
    "calendar_events",
    [Query.equal("company_id", companyId), Query.orderDesc("created_at"), Query.limit(25)],
    { ttlMs: 24 * 60 * 60_000, limit: 25 }
  );

  const bundle = useMemo(
    () => computeAnalytics(users || [], departments || [], reviews || [], events || [], sinceDate),
    [users, departments, reviews, events, sinceDate]
  );

  const handleDownload = () => {
    Alert.alert("Export", "CSV export is coming soon. For now, contact your administrator to pull the data.");
  };

  const sections = useMemo(() => {
    return [
      { id: "time", node: <TimePeriodSelect key="time" value={period} onChange={setPeriod} /> },
      // Partial-data disclaimer: all sections below are computed from the
      // first 25 users + 25 reviews + 25 events + 50 departments (per the
      // Query.limit calls above). For companies with > 25 employees, the
      // metrics, diversity breakdown, at-risk list, and engagement scores
      // reflect only the loaded page. A proper server-side aggregation
      // endpoint would give exact totals; for now we surface a disclaimer.
      { id: "disclaimer", node: (
        <View key="disclaimer" style={{ paddingHorizontal: 20, paddingTop: 12 }}>
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted, textAlign: "center", lineHeight: 16 }}>
            Stats reflect the first {(users?.length || 0)} loaded employees. For companies with more, totals are approximate.
          </Text>
        </View>
      ) },
      { id: "metrics", node: <KeyMetricsSection key="metrics" metrics={bundle.metrics} /> },
      { id: "heatmap", node: <HeatmapSection key="heatmap" cells={bundle.heatmap} /> },
      { id: "diversity", node: <DiversitySection key="diversity" data={bundle.diversity} /> },
      { id: "trend", node: <TrendChartsSection key="trend" trend={bundle.trend} /> },
      { id: "atrisk", node: <AtRiskEmployeesSection key="atrisk" employees={bundle.atRisk} onViewReport={handleDownload} /> },
      { id: "engagement", node: <EngagementSection key="engagement" departments={bundle.engagement} /> },
    ];
  }, [period, bundle, users]);

  if (!featureEnabled) {
    return (
      <View className="flex-1 bg-background">
        <StatusBar />
        <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
          <Header />
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 24 }}>
            <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 20, color: foreground, textAlign: "center" }}>
              Advanced Analytics is disabled
            </Text>
            <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, textAlign: "center", marginTop: 8, lineHeight: 18 }}>
              Contact your company owner to enable the advanced_analytics feature.
            </Text>
          </View>
        </View>
      </View>
    );
  }

  if (!tierAllowed) {
    return (
      <View className="flex-1 bg-background">
        <StatusBar />
        <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
          <Header />
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 24 }}>
            <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 20, color: foreground, textAlign: "center" }}>
              Pro plan required
            </Text>
            <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, textAlign: "center", marginTop: 8, lineHeight: 18 }}>
              Advanced Analytics is available on the Pro plan or higher.
            </Text>
          </View>
        </View>
      </View>
    );
  }

  if (!canView) {
    return (
      <View className="flex-1 bg-background">
        <StatusBar />
        <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
          <Header />
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 24 }}>
            <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 20, color: foreground, textAlign: "center" }}>
              Restricted view
            </Text>
            <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, textAlign: "center", marginTop: 8, lineHeight: 18 }}>
              People Analytics is only available to HR, administrators, and owners.
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList
          data={sections}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => item.node}
          ListHeaderComponent={
            <View>
              <Header onDownload={handleDownload} />
              {usersLoading ? (
                <View style={{ alignItems: "center", paddingVertical: 20 }}>
                  <ActivityIndicator color="#FF5A1F" size="small" />
                </View>
              ) : null}
            </View>
          }
          contentContainerStyle={{ paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
};

export default AdvancedAnalyticsScreen;
