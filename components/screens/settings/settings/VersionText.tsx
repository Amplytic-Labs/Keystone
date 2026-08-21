import React from "react";
import { Text } from "react-native";

type VersionTextProps = {
  version: string;
};

export function VersionText({ version }: VersionTextProps) {
  return (
    <Text
      style={{
        fontFamily: "Inter-Regular",
        fontSize: 13,
        color: "#8A8A82",
        letterSpacing: 0.3,
        textAlign: "center",
      }}
    >
      {version}
    </Text>
  );
}

export default VersionText;
