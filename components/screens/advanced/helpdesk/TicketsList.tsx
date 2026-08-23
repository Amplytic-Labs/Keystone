import React from "react";
import { View, Text, Pressable } from "react-native";
import { useThemeColor } from "heroui-native";

type TicketsListProps = {
  onViewAll?: () => void;
};

const TicketsList = ({ onViewAll }: TicketsListProps) => {
  const foreground = useThemeColor("foreground");
  const accent = useThemeColor("accent");
  return (
    <View style={{ paddingHorizontal: 24 }}>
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
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 18,
            color: foreground,
            letterSpacing: -0.3,
          }}
        >
          Recent Tickets
        </Text>
        <Pressable onPress={onViewAll} hitSlop={8}>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 13,
              color: accent,
            }}
          >
            View All
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

export default TicketsList;
