import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { TRAINING_STATS } from "./data";

const StyledFeather = withUniwind(Feather);

const StatsRow = () => {
  return (
    <View style={{ flexDirection: "row", gap: 12 }}>
      {TRAINING_STATS.map((stat) => (
        <View
          key={stat.label}
          style={{
            flex: 1,
            backgroundColor: "#FFFFFF",
            borderRadius: 16,
            padding: 14,
            gap: 8,
          }}
        >
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              backgroundColor: `${stat.color}10`,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name={stat.iconName} size={16} color={stat.color} />
          </View>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 22,
              color: "#0E0F0C",
              lineHeight: 26,
            }}
          >
            {stat.value}
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 11,
              color: "#8A8A82",
            }}
          >
            {stat.label}
          </Text>
        </View>
      ))}
    </View>
  );
};

export default StatsRow;
