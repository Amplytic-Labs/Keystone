import React from "react";
import { View, Text, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import {
  ProfileBackButton,
  AvatarWithEdit,
  StatsRow,
  PersonalInfoCard,
  WorkInfoCard,
  QuickActions,
} from "@/components/screens/tabs/profile";

const EmployeeProfileScreen = () => {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)");
    }
  };

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top }}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View className="relative pt-3 pb-6 items-center px-6">
            <View className="absolute top-3 left-6">
              <ProfileBackButton onPress={handleBack} />
            </View>

            <AvatarWithEdit onEdit={() => {}} />

            <Text
              className="text-[24px] font-bold text-foreground"
              style={{ letterSpacing: -0.5 }}
            >
              Sarah Kim
            </Text>

            <Text className="text-sm text-muted-foreground mt-1">
              sarah.kim@keystone.app
            </Text>

            <View
              className="mt-3 px-3.5 py-1.5 rounded-full"
              style={{ backgroundColor: "rgba(255, 90, 31, 0.2)" }}
            >
              <Text className="text-[10px] font-semibold text-foreground uppercase tracking-[1px]">
                Active
              </Text>
            </View>
          </View>

          <View className="px-6 mb-6">
            <StatsRow />
          </View>

          <View className="px-6 mb-6">
            <Text className="text-[10px] font-medium text-muted-foreground uppercase tracking-[2px] mb-3">
              Personal Info
            </Text>
            <PersonalInfoCard />
          </View>

          <View className="px-6 mb-7">
            <Text className="text-[10px] font-medium text-muted-foreground uppercase tracking-[2px] mb-3">
              Work Info
            </Text>
            <WorkInfoCard />
          </View>

          <View className="px-6 mb-8">
            <QuickActions />
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

export default EmployeeProfileScreen;
