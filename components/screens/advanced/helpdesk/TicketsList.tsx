import React from "react";
import { View, Text, Pressable } from "react-native";
import TicketCard from "./TicketCard";
import { tickets, type Ticket } from "./data";

type TicketsListProps = {
  onTicketPress?: (ticket: Ticket) => void;
  onViewAll?: () => void;
};

const TicketsList = ({ onTicketPress, onViewAll }: TicketsListProps) => {
  return (
    <View style={{ paddingHorizontal: 24 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 18,
            color: "#0E0F0C",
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
              color: "#FF5A1F",
            }}
          >
            View All
          </Text>
        </Pressable>
      </View>

      {tickets.map((ticket) => (
        <TicketCard key={ticket.id} ticket={ticket} onPress={onTicketPress} />
      ))}
    </View>
  );
};

export default TicketsList;
