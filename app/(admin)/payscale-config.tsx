import React, { useState } from "react";
import { View, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import {
  PayscaleHeader,
  TabNav,
  PayGradesTab,
  SalaryStructuresTab,
  DeductionsTab,
  BottomActionBar,
  INITIAL_BENEFITS,
  type PayscaleTabKey,
  type DeductionBenefit,
} from "@/components/screens/admin/payscale-config";

const PayscaleConfigScreen = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<PayscaleTabKey>("grades");
  const [selectedDepartment, setSelectedDepartment] = useState("engineering");
  const [benefits, setBenefits] = useState<DeductionBenefit[]>(INITIAL_BENEFITS);

  const toggleBenefit = (id: number) => {
    setBenefits((prev) =>
      prev.map((b) => (b.id === id ? { ...b, active: !b.active } : b))
    );
  };

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 140 }}
          >
            <PayscaleHeader
              onBack={() => router.back()}
              onSettings={() => {}}
            />
            <TabNav active={activeTab} onSelect={setActiveTab} />

            <View style={{ paddingHorizontal: 24 }}>
              {activeTab === "grades" && <PayGradesTab />}
              {activeTab === "structures" && (
                <SalaryStructuresTab
                  selectedDepartment={selectedDepartment}
                  onDepartmentChange={setSelectedDepartment}
                />
              )}
              {activeTab === "deductions" && (
                <DeductionsTab benefits={benefits} onToggle={toggleBenefit} />
              )}
            </View>
          </ScrollView>

          <View
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
            }}
          >
            <BottomActionBar onPreview={() => {}} onSave={() => {}} />
          </View>
        </KeyboardAvoidingView>
      </View>
    </View>
  );
};

export default PayscaleConfigScreen;
