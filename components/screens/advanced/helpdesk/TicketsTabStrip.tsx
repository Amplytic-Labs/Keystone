import React from "react";
import { View, Text, Pressable } from "react-native";
import { useThemeColor } from "heroui-native";
import { TICKET_TABS, type TicketTab } from "./data";

type TicketsTabStripProps = {
  value: TicketTab;
  onChange: (value: TicketTab) => void;
};

const TicketsTabStrip = ({ value, onChange }: TicketsTabStripProps) => {
  const border = useThemeColor("border");
  return (
    <View
      style={{
        marginHorizontal: 24,
        marginBottom: 12,
        flexDirection: "row",
        borderBottomWidth: 1,
        borderBottomColor: border,
        gap: 4,
      }}
    >
      {TICKET_TABS.map((tab) => {
        const isActive = value === tab.id;
        return (
          <Pressable
            key={tab.id}
            onPress={() => onChange(tab.id)}
            hitSlop={4}
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
          >
            <View style={{ paddingHorizontal: 16, paddingVertical: 8, alignItems: "center" }}>
              <Text
                style={{
                  fontFamily: isActive ? "Inter-SemiBold" : "Inter-Medium",
                  fontSize: 13,
                  color: isActive ? "#0E0F0C" : "#8A8A82",
                }}
              >
                {tab.label}
              </Text>
              {isActive ? (
                <View
                  style={{
                    position: "absolute",
                    bottom: 0,
                    width: 24,
                    height: 3,
                    borderRadius: 2,
                    backgroundColor: "#0E0F0C",
                  }}
                />
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
};

export default TicketsTabStrip;
