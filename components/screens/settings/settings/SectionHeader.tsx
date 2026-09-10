import React from "react";
import { View, Text } from "react-native";
import { useThemeColor } from "heroui-native";

type SectionHeaderProps = {
  title: string;
};

export function SectionHeader({ title }: SectionHeaderProps) {
  const mutedForeground = useThemeColor("muted");
  return (
    <View style={{ paddingTop: 16, paddingHorizontal: 4, paddingBottom: 12 }}>
      <Text
        style={{
          fontFamily: "Inter-SemiBold",
          fontSize: 11,
          fontWeight: "600",
          letterSpacing: 1.5,
          color: mutedForeground,
          textTransform: "uppercase",
        }}
      >
        {title}
      </Text>
    </View>
  );
}

export default SectionHeader;
