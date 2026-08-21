import React from "react";
import { Text } from "react-native";
import { useThemeColor } from "heroui-native";

type VersionTextProps = {
  version: string;
};

export function VersionText({ version }: VersionTextProps) {
  const mutedForeground = useThemeColor("muted");
  return (
    <Text
      style={{
        fontFamily: "Inter-Regular",
        fontSize: 13,
        color: mutedForeground,
        letterSpacing: 0.3,
        textAlign: "center",
      }}
    >
      {version}
    </Text>
  );
}

export default VersionText;
