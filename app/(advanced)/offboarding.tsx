import React from "react";
import { View, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import {
  Header,
  ActiveOffboardingsCard,
  CurrentEmployeeCard,
  OffboardingPipeline,
  AssetChecklist,
  ExitInterviewCard,
  ActionButtons,
  PIPELINE_STEPS,
  ACTIVE_OFFBOARDINGS,
  ASSET_ITEMS,
  CURRENT_EMPLOYEE,
} from "@/components/screens/advanced/offboarding";

const OffboardingScreen = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
          <Header onBack={() => router.back()} onBellPress={() => {}} />

          <ActiveOffboardingsCard employees={ACTIVE_OFFBOARDINGS} />

          <CurrentEmployeeCard employee={CURRENT_EMPLOYEE} />

          <OffboardingPipeline steps={PIPELINE_STEPS} />

          <AssetChecklist items={ASSET_ITEMS} />

          <ExitInterviewCard onReschedule={() => {}} onStart={() => {}} />

          <ActionButtons
            onViewChecklist={() => {}}
            onProcessOffboarding={() => {}}
          />
        </ScrollView>
      </View>
    </View>
  );
};

export default OffboardingScreen;
