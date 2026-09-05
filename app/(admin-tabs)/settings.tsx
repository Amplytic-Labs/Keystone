import React from "react";
import { View } from "react-native";
import { Stack } from "expo-router";

const CompanySettingsTabScreen = () => {
  // This is a re-export of the admin company-settings screen
  // so it can be used as a tab in the admin-tabs layout
  // The actual implementation lives at app/(admin)/company-settings.tsx
  // This file just renders the same component
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="company-settings" redirect={true} />
    </Stack>
  );
};

export default CompanySettingsTabScreen;
