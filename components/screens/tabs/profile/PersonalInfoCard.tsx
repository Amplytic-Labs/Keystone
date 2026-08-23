import React from "react";
import { View } from "react-native";
import { InfoRow } from "./InfoRow";

export function PersonalInfoCard() {
  return (
    <View className="bg-surface rounded-3xl overflow-hidden">
      <InfoRow iconName="user" label="Employee ID" value="EMP-0042" showCopy />
      <InfoRow iconName="phone" label="Phone" value="+1 (555) 123-4567" />
      <InfoRow iconName="mail" label="Email" value="sarah.kim@keystone.app" />
      <InfoRow iconName="map-pin" label="Location" value="San Francisco, CA" />
      <InfoRow iconName="calendar" label="Join Date" value="Jan 15, 2023" isLast />
    </View>
  );
}

export default PersonalInfoCard;
