import React from "react";
import { View } from "react-native";
import { Card } from "heroui-native";
import { SectionHeader } from "./SectionHeader";

type SettingsCardProps = {
  title: string;
  children: React.ReactNode;
};

export function SettingsCard({ title, children }: SettingsCardProps) {
  return (
    <Card
      style={{
        paddingTop: 0,
        paddingBottom: 0,
        paddingHorizontal: 16,
        marginBottom: 16,
        borderRadius: 24,
      }}
    >
      <SectionHeader title={title} />
      {children}
    </Card>
  );
}

export default SettingsCard;
