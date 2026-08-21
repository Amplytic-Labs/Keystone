import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";
import {
  expenseClaims,
  getCategoryIconStyle,
  getStatusStyle,
  type ExpenseClaim,
} from "./data";

const StyledFeather = withUniwind(Feather);

type ExpenseClaimCardProps = {
  claim: ExpenseClaim;
  onPress?: (claim: ExpenseClaim) => void;
};

const ExpenseClaimCard = ({ claim, onPress }: ExpenseClaimCardProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const iconStyle = getCategoryIconStyle(claim.category);
  const statusStyle = getStatusStyle(claim.status);

  return (
    <Pressable
      onPress={() => onPress?.(claim)}
      style={({ pressed }) => ({
        opacity: pressed ? 0.95 : 1,
        marginBottom: 12,
      })}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 14,
          padding: 16,
          backgroundColor: surface,
          borderRadius: 20,
        }}
      >
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            backgroundColor: iconStyle.bg,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <StyledFeather name={claim.icon as any} size={20} color={iconStyle.color} />
        </View>

        <View style={{ flex: 1, gap: 4 }}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 8,
            }}
          >
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 14,
                color: foreground,
                flexShrink: 1,
              }}
              numberOfLines={1}
            >
              {claim.merchant}
            </Text>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 15,
                color: foreground,
              }}
            >
              {claim.amount}
            </Text>
          </View>

          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 11,
                color: mutedForeground,
              }}
            >
              {claim.category} · {claim.date}
            </Text>
            <View
              style={{
                backgroundColor: statusStyle.bg,
                borderRadius: 9999,
                paddingHorizontal: 10,
                paddingVertical: 4,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 10,
                  letterSpacing: 0.3,
                  color: statusStyle.color,
                }}
              >
                {statusStyle.label}
              </Text>
            </View>
          </View>
        </View>

        <View
          style={{
            width: 36,
            height: 44,
            borderRadius: 8,
            backgroundColor: background,
            borderWidth: 1,
            borderColor: "#D5D3CC",
            borderStyle: "dashed",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <StyledFeather name="paperclip" size={14} color="#8A8A82" />
        </View>
      </View>
    </Pressable>
  );
};

export default ExpenseClaimCard;

export { expenseClaims };
