import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { SalaryChange } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type SalaryChangeItemProps = {
  change: SalaryChange;
};

const SalaryChangeItem = ({ change }: SalaryChangeItemProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const border = useThemeColor("border");
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: border,
      }}
    >
      <View style={{ flex: 1, marginRight: 8 }}>
        <Text
          style={{
            fontFamily: "Inter-Medium",
            fontSize: 14,
            color: foreground,
          }}
          numberOfLines={1}
        >
          {change.name}
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 12,
            color: mutedForeground,
            marginTop: 2,
          }}
          numberOfLines={1}
        >
          {change.reason}
        </Text>
      </View>
      <View
        style={{
          backgroundColor: "rgba(16, 185, 129, 0.10)",
          borderRadius: 999,
          paddingVertical: 2,
          paddingHorizontal: 8,
        }}
      >
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 12,
            color: "#10B981",
          }}
        >
          {change.amount}
        </Text>
      </View>
    </View>
  );
};

type SalaryChangesCardProps = {
  changes: SalaryChange[];
  onReviewAll: () => void;
};

const SalaryChangesCard = ({ changes, onReviewAll }: SalaryChangesCardProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  return (
    <View
      style={{
        backgroundColor: surface,
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: border,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 12,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flex: 1 }}>
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              backgroundColor: "rgba(16, 185, 129, 0.10)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name="dollar-sign" size={16} color="#059669" />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 14,
                color: foreground,
              }}
            >
              Salary Changes
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 12,
                color: mutedForeground,
              }}
            >
              Awaiting your approval
            </Text>
          </View>
        </View>
        <StyledFeather name="chevron-right" size={16} color="#8A8A82" />
      </View>

      <View>
        {changes.map((change) => (
          <SalaryChangeItem key={change.id} change={change} />
        ))}
      </View>

      <Pressable
        onPress={onReviewAll}
        hitSlop={6}
        style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      >
        <View
          style={{
            marginTop: 12,
            backgroundColor: background,
            borderRadius: 10,
            paddingVertical: 8,
            paddingHorizontal: 12,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 12,
              color: foreground,
            }}
          >
            Review All Changes
          </Text>
        </View>
      </Pressable>
    </View>
  );
};

export default SalaryChangesCard;
