import React from "react";
import { View, Text } from "react-native";
import { useThemeColor } from "heroui-native";

type TicketsListProps = {
  title?: string;
  count?: number;
}

const TicketsList = ({ title = "Recent Tickets", count }: TicketsListProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <View style={{ paddingHorizontal: 24, paddingBottom: 8 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 8,
          marginTop: 4,
        }}
      >
        <View>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 18,
              color: foreground,
              letterSpacing: -0.3,
            }}
          >
            {title}
          </Text>
          {count !== undefined ? (
            <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: mutedForeground, marginTop: 2 }}>
              {count} ticket{count === 1 ? "" : "s"}
            </Text>
          ) : null}
        </View>
      </View>
    </View>
  );
};

export default TicketsList;
