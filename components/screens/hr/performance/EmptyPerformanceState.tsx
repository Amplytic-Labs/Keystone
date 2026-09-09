import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type EmptyPerformanceStateProps = {
  featureDisabled?: boolean;
  tab?: "goals" | "reviews";
};

const EmptyPerformanceState = ({ featureDisabled = false, tab = "goals" }: EmptyPerformanceStateProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <View style={{ alignItems: "center", paddingVertical: 40, paddingHorizontal: 24 }}>
      <StyledFeather
        name={featureDisabled ? "lock" : tab === "goals" ? "target" : "star"}
        size={40}
        color="#8A8A82"
      />
      <Text
        style={{
          fontFamily: "SpaceGrotesk-Bold",
          fontSize: 18,
          color: foreground,
          marginTop: 12,
          textAlign: "center",
        }}
      >
        {featureDisabled ? "Performance is disabled" : "Nothing here yet"}
      </Text>
      <Text
        style={{
          fontFamily: "Inter-Regular",
          fontSize: 13,
          color: mutedForeground,
          marginTop: 8,
          textAlign: "center",
          lineHeight: 18,
        }}
      >
        {featureDisabled
          ? "Contact your company owner to enable the performance feature."
          : tab === "goals"
          ? "Add a goal or select a different cycle to view goals."
          : "Assign reviews to start gathering feedback."}
      </Text>
    </View>
  );
};

export default EmptyPerformanceState;
