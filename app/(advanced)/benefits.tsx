import React from "react";
import { View, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import {
  Header,
  EnrollmentBanner,
  CoveragePreferences,
  MyBenefitsSection,
  DependentsSection,
  QuickActionsSection,
  UpcomingDatesSection,
  BENEFITS,
  DEPENDENTS,
  UPCOMING_DATES,
} from "@/components/screens/advanced/benefits";

const BenefitsScreen = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
          <Header onBellPress={() => {}} />

          <EnrollmentBanner onEnroll={() => {}} />

          <CoveragePreferences />

          <MyBenefitsSection benefits={BENEFITS} onViewAll={() => {}} />

          <DependentsSection
            dependents={DEPENDENTS}
            onAddDependent={() => {}}
            canAddDependent
          />

          <QuickActionsSection
            onViewGuide={() => {}}
            onDownloadCards={() => {}}
            onContactAdmin={() => {}}
          />

          <UpcomingDatesSection dates={UPCOMING_DATES} />
        </ScrollView>
      </View>
    </View>
  );
};

export default BenefitsScreen;
