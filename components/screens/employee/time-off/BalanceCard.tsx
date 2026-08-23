import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { TimeOffType } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type BalanceCardProps = {
  type: TimeOffType;
};

const BalanceCard = ({ type }: BalanceCardProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const isUnlimited = type.remaining === -1;
  return (
    <View
      style={{
        backgroundColor: surface,
        borderRadius: 16,
        padding: 14,
        flexDirection: "row",
        alignItems: "center",
      }}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 12,
          backgroundColor: `${type.color}1F`,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <StyledFeather name={type.iconName} size={18} color={type.color} />
      </View>
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text
          style={{
            fontFamily: "Inter-Medium",
            fontSize: 12,
            color: mutedForeground,
          }}
        >
          {type.label}
        </Text>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 18,
            color: foreground,
            marginTop: 2,
            lineHeight: 22,
          }}
        >
          {isUnlimited ? "∞" : `${type.remaining}`}
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 11,
              color: mutedForeground,
              marginLeft: 2,
            }}
          >
            {" "}days
          </Text>
        </Text>
      </View>
    </View>
  );
};

export default BalanceCard;
