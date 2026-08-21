import React from "react";
import { View, Text, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import {
  AvatarWithEdit,
  StatsRow,
  PersonalInfoCard,
  WorkInfoCard,
  QuickActions,
} from "@/components/screens/tabs/profile";

const EmployeeProfileScreen = () => {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120 }}
        >
          <View style={{ paddingTop: 12, paddingBottom: 24, alignItems: "center", paddingHorizontal: 24 }}>
            <AvatarWithEdit onEdit={() => {}} />

            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 24,
                color: "#0E0F0C",
                letterSpacing: -0.5,
                marginTop: 16,
              }}
            >
              Sarah Kim
            </Text>

            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 14,
                color: "#8A8A82",
                marginTop: 4,
              }}
            >
              sarah.kim@keystone.app
            </Text>

            <View
              style={{
                marginTop: 12,
                paddingHorizontal: 14,
                paddingVertical: 6,
                borderRadius: 9999,
                backgroundColor: "rgba(255, 90, 31, 0.2)",
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 10,
                  color: "#0E0F0C",
                  textTransform: "uppercase",
                  letterSpacing: 1,
                }}
              >
                Active
              </Text>
            </View>
          </View>

          <View style={{ paddingHorizontal: 24, marginBottom: 24 }}>
            <StatsRow />
          </View>

          <View style={{ paddingHorizontal: 24, marginBottom: 24 }}>
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 10,
                color: "#8A8A82",
                textTransform: "uppercase",
                letterSpacing: 2,
                marginBottom: 12,
              }}
            >
              Personal Info
            </Text>
            <PersonalInfoCard />
          </View>

          <View style={{ paddingHorizontal: 24, marginBottom: 28 }}>
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 10,
                color: "#8A8A82",
                textTransform: "uppercase",
                letterSpacing: 2,
                marginBottom: 12,
              }}
            >
              Work Info
            </Text>
            <WorkInfoCard />
          </View>

          <View style={{ paddingHorizontal: 24, marginBottom: 32 }}>
            <QuickActions />
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

export default EmployeeProfileScreen;
