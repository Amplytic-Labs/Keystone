import React from "react";
import { View, Text } from "react-native";

type SectionHeaderProps = {
  title: string;
};

export function SectionHeader({ title }: SectionHeaderProps) {
  return (
    <View style={{ paddingTop: 16, paddingHorizontal: 4, paddingBottom: 12 }}>
      <Text
        style={{
          fontFamily: "Inter-SemiBold",
          fontSize: 11,
          fontWeight: "600",
          letterSpacing: 1.5,
          color: "#8A8A82",
          textTransform: "uppercase",
        }}
      >
        {title}
      </Text>
    </View>
  );
}

export default SectionHeader;
