import React from "react";
import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";

const OnboardingWorkflowBuilder = () => {
  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <SafeAreaView edges={["top"]} className="flex-1">
        <View className="flex-1 items-center justify-center">
          <Text>OnboardingWorkflowBuilder</Text>
        </View>
      </SafeAreaView>
    </View>
  );
};

export default OnboardingWorkflowBuilder;
