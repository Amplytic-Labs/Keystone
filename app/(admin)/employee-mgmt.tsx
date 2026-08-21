import React from "react";
import { View, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";

const EmployeeManagementAdminScreen = () => {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <View className="flex-1 items-center justify-center">
          <Text>EmployeeManagementAdminScreen</Text>
        </View>
      </View>
    </View>
  );
};

export default EmployeeManagementAdminScreen;
