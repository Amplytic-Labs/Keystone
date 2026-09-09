import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type EmptyAssetsStateProps = {
  featureDisabled?: boolean;
};

const EmptyAssetsState = ({ featureDisabled = false }: EmptyAssetsStateProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <View style={{ alignItems: "center", paddingVertical: 40, paddingHorizontal: 24 }}>
      <StyledFeather
        name={featureDisabled ? "lock" : "package"}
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
        {featureDisabled ? "Assets is disabled" : "No assets yet"}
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
          ? "Contact your company owner to enable the assets feature."
          : "Tap 'Add Asset' to register the first company asset."}
      </Text>
    </View>
  );
};

export default EmptyAssetsState;
