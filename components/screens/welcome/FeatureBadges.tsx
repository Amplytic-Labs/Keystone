import React, { type ComponentProps } from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type IconName = ComponentProps<typeof Feather>["name"];

export type Feature = {
  iconName: IconName;
  label: string;
};

type FeatureBadgesProps = {
  features: Feature[];
};

const FeatureBadges = ({ features }: FeatureBadgesProps) => {
  return (
    <View className="flex-row gap-3 mb-7 flex-wrap">
      {features.map((feature, idx) => (
        <View
          key={idx}
          className="flex-row items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-surface border border-border"
        >
          <StyledFeather
            name={feature.iconName}
            size={13}
            className="text-muted-foreground"
          />
          <Text className="text-[11px] font-semibold text-muted-foreground" style={{fontFamily: "Inter-SemiBold"}}>
            {feature.label}
          </Text>
        </View>
      ))}
    </View>
  );
};

export default FeatureBadges;
