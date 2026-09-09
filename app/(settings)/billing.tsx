import React from "react";
import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { BackButton } from "@/components/common/BackButton";
import { useThemeColor } from "heroui-native";
import { useSession } from "@/components/common/SessionProvider";

const StyledFeather = withUniwind(Feather);

/**
 * Billing screen — PLACEHOLDER per docs §3.0 "Plans / Subscriptions — DEFERRED".
 *
 * During the Appwrite Education period (~1 year from launch), every company
 * is on the "Free with Pro-tier limits" plan. There's only one plan, no
 * upgrade path, no Stripe integration. This screen exists only so that the
 * "Billing" / "Upgrade to Pro" links from the dashboard + profile don't 404.
 *
 * When Education ends, replace this placeholder with the real billing flow:
 *   - `plans` table (free, pro, enterprise tiers)
 *   - `subscriptions` table (one row per company)
 *   - `POST /api/subscriptions/:companyId/upgrade` API endpoint (Tier 1 —
 *     billing action, must be server-side)
 *   - Stripe Checkout / Customer Portal integration
 *   - Feature gating via `company_preferences.enabled_features`
 */
export default function BillingScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { company, planTier } = useSession();
  const [foreground, muted, surface, border, accent, background] = useThemeColor([
    "foreground", "muted", "surface", "border", "accent", "background",
  ]);

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        {/* Header */}
        <View className="px-6 pt-4 pb-2 flex-row items-center justify-between">
          <BackButton onPress={() => router.back()} />
          <Text className="text-[18px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold" }}>
            Billing
          </Text>
          <View style={{ width: 40 }} />
        </View>

        <View className="flex-1 px-6 pt-8 items-center">
          {/* Current plan card */}
          <View style={{ width: "100%", backgroundColor: surface, borderRadius: 20, padding: 20, marginBottom: 24, alignItems: "center" }}>
            <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: "rgba(255, 90, 31, 0.1)", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
              <StyledFeather name="gift" size={26} color="#FF5A1F" />
            </View>
            <Text className="text-[13px] font-semibold text-muted-foreground uppercase tracking-[0.6px]" style={{ fontFamily: "Inter-SemiBold" }}>
              Current Plan
            </Text>
            <Text className="text-[24px] font-bold text-foreground mt-1" style={{ fontFamily: "SpaceGrotesk-Bold" }}>
              {planTier === "free" ? "Free (Pro-tier limits)" : planTier.charAt(0).toUpperCase() + planTier.slice(1)}
            </Text>
            <Text className="text-[13px] text-muted-foreground mt-2 text-center" style={{ fontFamily: "Inter-Regular", lineHeight: 18 }}>
              {company?.name || "Your company"} is on Appwrite Education — all features unlocked.
            </Text>
          </View>

          {/* Education notice */}
          <View style={{ width: "100%", backgroundColor: "rgba(139, 92, 246, 0.08)", borderRadius: 16, padding: 16, marginBottom: 16 }}>
            <View className="flex-row items-center gap-2 mb-2">
              <StyledFeather name="info" size={16} color="#8B5CF6" />
              <Text className="text-[14px] font-semibold" style={{ fontFamily: "Inter-SemiBold", color: "#8B5CF6" }}>
                Education Period Active
              </Text>
            </View>
            <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular", lineHeight: 18 }}>
              During the Appwrite Education period (~1 year), every company gets all Pro-tier features for free. Paid plans and upgrade flows will be available when the Education period ends.
            </Text>
          </View>

          {/* Features list */}
          <View style={{ width: "100%", backgroundColor: surface, borderRadius: 16, padding: 16 }}>
            <Text className="text-[13px] font-semibold text-muted-foreground uppercase tracking-[0.6px] mb-3" style={{ fontFamily: "Inter-SemiBold" }}>
              Included
            </Text>
            {[
              "Unlimited employees",
              "10 GB document storage",
              "All HR modules (recruitment, onboarding, performance)",
              "Advanced analytics + offboarding",
              "Push notifications + email reminders",
              "Audit logs + role-based access",
            ].map((feature) => (
              <View key={feature} className="flex-row items-center gap-2 mb-2">
                <StyledFeather name="check" size={14} color="#22C55E" />
                <Text className="text-[13px] text-foreground" style={{ fontFamily: "Inter-Regular" }}>
                  {feature}
                </Text>
              </View>
            ))}
          </View>

          <Text className="text-[11px] text-muted-foreground text-center mt-8 px-4" style={{ fontFamily: "Inter-Regular", lineHeight: 16 }}>
            Questions about billing? Email{"\n"}support@keystone.app
          </Text>
        </View>
      </View>
    </View>
  );
}
