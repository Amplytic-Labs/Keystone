import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { ProgressRing } from "@/components/common/charts";

const StyledFeather = withUniwind(Feather);

export type StatCard = {
  label: string;
  value: string;
  sub: string;
  progress: number;
  color: string;
  iconName: string;
};

type StatCardProps = { stat: StatCard };

const StatCardItem = ({ stat }: StatCardProps) => {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 14,
        gap: 10,
      }}
    >
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            backgroundColor: "#EBE8E0",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <StyledFeather name={stat.iconName as any} size={16} color="#0E0F0C" />
        </View>
        <ProgressRing
          progress={stat.progress}
          size={36}
          strokeWidth={4}
          color={stat.color}
        />
      </View>
      <View>
        <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 20, color: "#0E0F0C" }}>
          {stat.value}
        </Text>
        <Text style={{ fontFamily: "Inter-Regular", fontSize: 10, color: "#8A8A82", marginTop: 2 }}>
          {stat.label}
        </Text>
        <Text style={{ fontFamily: "Inter-Medium", fontSize: 10, color: stat.color, marginTop: 2 }}>
          {stat.sub}
        </Text>
      </View>
    </View>
  );
};

export default StatCardItem;
