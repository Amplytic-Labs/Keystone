import React from "react";
import { View, Text } from "react-native";
import { useThemeColor } from "heroui-native";

type ExpenseListProps = {
  title?: string;
  count?: number;
};

const ExpenseList = ({ title = "Recent claims", count }: ExpenseListProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12,
          marginTop: 4,
        }}
      >
        <View>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-SemiBold",
              fontSize: 18,
              color: foreground,
              lineHeight: 24,
            }}
          >
            {title}
          </Text>
          {count !== undefined ? (
            <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: mutedForeground, marginTop: 2 }}>
              {count} claim{count === 1 ? "" : "s"}
            </Text>
          ) : null}
        </View>
      </View>
    </View>
  );
};

export default ExpenseList;
