import React from "react";
import { View } from "react-native";
import { InfoRow } from "./InfoRow";

export function WorkInfoCard() {
  return (
    <View className="bg-surface rounded-3xl overflow-hidden">
      <InfoRow iconName="briefcase" label="Employment Type" value="Full-time" />
      <InfoRow iconName="home" label="Work Mode" value="Hybrid" />
      <InfoRow iconName="dollar-sign" label="Salary Grade" value="L4" />
      <InfoRow iconName="users" label="Team Size" value="12 reports" isLast />
    </View>
  );
}

export default WorkInfoCard;
