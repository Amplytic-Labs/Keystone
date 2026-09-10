import React, { useMemo, useState, useCallback } from "react";
import { View, Text, FlatList, ActivityIndicator, Alert, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { Query, ID, Permission, Role } from "react-native-appwrite";
import { teamPermission, teamAllRoles, teamAdminRoles, selfPermission } from "@/lib/appwrite-helpers";

import {
  Header,
  EnrollmentBanner,
  MyBenefitsSection,
  DependentsSection,
  QuickActionsSection,
  AddEnrollmentSheet,
  AddBeneficiarySheet,
  BenefitsTabBar,
  initialsFromName,
  type BenefitEnrollmentRow,
  type BeneficiaryRow,
  type BenefitTab,
} from "@/components/screens/advanced/benefits";

const FEATURE_KEY = "benefits";

const BenefitsScreen = () => {
  const insets = useSafeAreaInsets();
  const { user, profile, isHR, isAdministrator, isOwner, enabledFeatures, membershipId } = useSession();
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");
  const surface = useThemeColor("surface");

  const companyId = profile?.company_id || "";
  const userId = user?.$id || "";
  const canManage = isHR || isAdministrator || isOwner;
  const featureEnabled = enabledFeatures.includes(FEATURE_KEY);

  const [activeTab, setActiveTab] = useState<BenefitTab>("my");
  const [isEnrollOpen, setIsEnrollOpen] = useState(false);
  const [isDependentOpen, setIsDependentOpen] = useState(false);

  // Per-user enrollments + beneficiaries — limit raised 25 -> 100 for
  // enrollments (some users have many benefit enrollments over time).
  // 50 for beneficiaries is plenty. (Both tables are in REFERENCE_TABLES
  // now, so default TTL is 24h.)
  const { data: enrollments, isLoading: enrollmentsLoading, hasMore: enrollmentsHasMore, loadMore: enrollmentsLoadMore } = useCachedQuery<BenefitEnrollmentRow>(
    "benefit_enrollments",
    [
      Query.equal("company_id", companyId),
      Query.equal("user_id", userId),
      Query.orderDesc("created_at"),
      Query.limit(100),
    ],
    { limit: 100 }
  );

  const { data: beneficiaries, isLoading: beneficiariesLoading } = useCachedQuery<BeneficiaryRow>(
    "beneficiaries",
    [
      Query.equal("company_id", companyId),
      Query.equal("user_id", userId),
      Query.orderDesc("created_at"),
      Query.limit(50),
    ],
    { ttlMs: 30_000, limit: 50 }
  );

  const avatarText = useMemo(() => initialsFromName(profile?.full_name || "ME"), [profile?.full_name]);

  const handleAddEnrollment = async (payload: {
    benefitName: string;
    planName: string;
    monthlyCost: number;
    planYear: string;
    autoRenew: boolean;
  }) => {
    if (!userId) {
      Alert.alert("Error", "You must be signed in to enroll in a benefit.");
      return;
    }
    try {
      await tablesDB.createRow({
        databaseId: DATABASE_ID,
        tableId: "benefit_enrollments",
        rowId: ID.unique(),
        data: {
          company_id: companyId,
          user_id: userId,
          benefit_name: payload.benefitName,
          plan_name: payload.planName,
          monthly_cost: payload.monthlyCost,
          plan_year: parseInt(payload.planYear) || new Date().getFullYear(),
          auto_renew: payload.autoRenew ? 1 : 0,
          status: "active",
          enrolled_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
        },
        permissions: [
          ...selfPermission("read", membershipId, userId),
          ...teamPermission("read", companyId, canManage ? teamAllRoles() : []),
          ...selfPermission("update", membershipId, userId),
          ...teamPermission("update", companyId, canManage ? teamAllRoles() : []),
          ...selfPermission("delete", membershipId, userId),
          ...teamPermission("delete", companyId, teamAdminRoles()),
        ],
      });
      await invalidateCacheForTable("benefit_enrollments");
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to enroll.");
      throw err;
    }
  };

  const handleToggleAutoRenew = useCallback(
    async (enrollment: BenefitEnrollmentRow) => {
      try {
        await tablesDB.updateRow({
          databaseId: DATABASE_ID,
          tableId: "benefit_enrollments",
          rowId: enrollment.$id,
          data: { auto_renew: enrollment.auto_renew ? 0 : 1 },
        });
        await invalidateCacheForTable("benefit_enrollments");
      } catch (err: any) {
        Alert.alert("Error", err.message || "Failed to update auto-renew.");
      }
    },
    []
  );

  const handleCancelEnrollment = async (enrollment: BenefitEnrollmentRow) => {
    Alert.alert(
      "Cancel Enrollment",
      `Cancel your ${enrollment.benefit_name} enrollment? This cannot be undone.`,
      [
        { text: "Keep", style: "cancel" },
        {
          text: "Cancel Enrollment",
          style: "destructive",
          onPress: async () => {
            try {
              await tablesDB.updateRow({
                databaseId: DATABASE_ID,
                tableId: "benefit_enrollments",
                rowId: enrollment.$id,
                data: { status: "cancelled", auto_renew: 0 },
              });
              await invalidateCacheForTable("benefit_enrollments");
            } catch (err: any) {
              Alert.alert("Error", err.message || "Failed to cancel enrollment.");
            }
          },
        },
      ]
    );
  };

  const handleAddBeneficiary = async (payload: {
    name: string;
    relationship: string;
    dateOfBirth: string | null;
    isPrimary: boolean;
  }) => {
    if (!userId) {
      Alert.alert("Error", "You must be signed in to add a dependent.");
      return;
    }
    try {
      await tablesDB.createRow({
        databaseId: DATABASE_ID,
        tableId: "beneficiaries",
        rowId: ID.unique(),
        data: {
          company_id: companyId,
          user_id: userId,
          name: payload.name,
          relationship: payload.relationship,
          date_of_birth: payload.dateOfBirth,
          is_primary: payload.isPrimary ? 1 : 0,
          created_at: new Date().toISOString(),
        },
        permissions: [
          ...selfPermission("read", membershipId, userId),
          ...teamPermission("read", companyId, canManage ? teamAllRoles() : []),
          ...selfPermission("update", membershipId, userId),
          ...teamPermission("update", companyId, canManage ? teamAllRoles() : []),
          ...selfPermission("delete", membershipId, userId),
          ...teamPermission("delete", companyId, teamAdminRoles()),
        ],
      });
      await invalidateCacheForTable("beneficiaries");
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to add dependent.");
      throw err;
    }
  };

  const handleDeleteBeneficiary = (beneficiary: BeneficiaryRow) => {
    Alert.alert(
      "Remove Dependent",
      `Remove ${beneficiary.name} from your plan?`,
      [
        { text: "Keep", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              await tablesDB.deleteRow({
                databaseId: DATABASE_ID,
                tableId: "beneficiaries",
                rowId: beneficiary.$id,
              });
              await invalidateCacheForTable("beneficiaries");
            } catch (err: any) {
              Alert.alert("Error", err.message || "Failed to remove dependent.");
            }
          },
        },
      ]
    );
  };

  const sections = useMemo(() => {
    if (activeTab === "my") {
      return [
        {
          id: "banner",
          node: <EnrollmentBanner key="banner" onEnroll={() => setIsEnrollOpen(true)} />,
        },
        {
          id: "list",
          node: (
            <View key="list-block">
              <MyBenefitsSection
                enrollments={enrollments || []}
                isLoading={enrollmentsLoading}
                onPressEnrollment={handleCancelEnrollment}
                onToggleAutoRenew={handleToggleAutoRenew}
              />
              {enrollmentsHasMore && (
                <View style={{ alignItems: "center", paddingVertical: 14 }}>
                  <Pressable onPress={enrollmentsLoadMore} style={{ paddingVertical: 8, paddingHorizontal: 16 }}>
                    <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FF5A1F" }}>Load More Enrollments</Text>
                  </Pressable>
                </View>
              )}
            </View>
          ),
        },
      ];
    }
    return [
      {
        id: "dependents",
        node: (
          <DependentsSection
            key="dependents"
            beneficiaries={beneficiaries || []}
            isLoading={beneficiariesLoading}
            onAddDependent={() => setIsDependentOpen(true)}
            onDeleteDependent={handleDeleteBeneficiary}
          />
        ),
      },
    ];
  }, [activeTab, enrollments, enrollmentsLoading, beneficiaries, beneficiariesLoading, handleToggleAutoRenew]);

  if (!featureEnabled) {
    return (
      <View className="flex-1 bg-background">
        <StatusBar />
        <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
          <Header avatarText={avatarText} />
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 24 }}>
            <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 20, color: foreground, textAlign: "center" }}>
              Benefits is disabled
            </Text>
            <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, textAlign: "center", marginTop: 8, lineHeight: 18 }}>
              Contact your company owner to enable the benefits feature.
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
              <Header avatarText={avatarText} />
              <BenefitsTabBar value={activeTab} onChange={setActiveTab} />
              {activeTab === "my" ? null : (
                <View style={{ paddingHorizontal: 24, paddingBottom: 16 }}>
                  <Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: muted }}>
                    Add or remove the people on your plan.
                  </Text>
                </View>
              )}
            </View>
          }
          ListFooterComponent={
            <View>
              <QuickActionsSection
                onContactAdmin={() => Alert.alert("Contact", "Reach out to your HR team for help with benefits.")}
                onDownloadCards={() => Alert.alert("ID Cards", "ID card downloads are coming soon.")}
                onViewGuide={() => Alert.alert("Benefits Guide", "Your HR team will share the benefits guide.")}
              />
              {(enrollmentsLoading || beneficiariesLoading) ? (
                <View style={{ alignItems: "center", paddingVertical: 16 }}>
                  <ActivityIndicator color="#FF5A1F" size="small" />
                </View>
              ) : null}
            </View>
          }
          contentContainerStyle={{ paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
        />
      </View>

      <AddEnrollmentSheet
        isOpen={isEnrollOpen}
        onOpenChange={setIsEnrollOpen}
        onSubmit={handleAddEnrollment}
      />

      <AddBeneficiarySheet
        isOpen={isDependentOpen}
        onOpenChange={setIsDependentOpen}
        onSubmit={handleAddBeneficiary}
      />
    </View>
  );
};

export default BenefitsScreen;
