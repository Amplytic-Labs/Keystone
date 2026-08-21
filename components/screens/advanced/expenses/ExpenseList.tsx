import React from "react";
import { View, Text, Pressable } from "react-native";
import { useThemeColor } from "heroui-native";

type ExpenseListProps = {
  onViewAll?: () => void;
};

const ExpenseList = ({ onViewAll }: ExpenseListProps) => {
  const foreground = useThemeColor("foreground");
  const accent = useThemeColor("accent");
  return (
    <View style={{ paddingHorizontal: 20 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
          marginTop: 4,
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 18,
            color: foreground,
            lineHeight: 24,
          }}
        >
          Recent claims
        </Text>
        <Pressable onPress={onViewAll} hitSlop={8}>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 12,
              color: accent,
            }}
          >
            View all
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

export default ExpenseList;
