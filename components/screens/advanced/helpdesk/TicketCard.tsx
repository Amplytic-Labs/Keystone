import React from "react";
import { View, Text, Pressable } from "react-native";
import { Card } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import {
  priorityColors,
  statusStyles,
  getAvatarTextColor,
  type Ticket,
} from "./data";

const StyledFeather = withUniwind(Feather);

type TicketCardProps = {
  ticket: Ticket;
  onPress?: (ticket: Ticket) => void;
};

const TicketCard = ({ ticket, onPress }: TicketCardProps) => {
  const priorityStyle = priorityColors[ticket.priority];
  const statusStyle = statusStyles[ticket.status];

  return (
    <Pressable
      onPress={() => onPress?.(ticket)}
      style={({ pressed }) => ({
        opacity: pressed ? 0.92 : 1,
        marginBottom: 12,
      })}
    >
      <Card
        className="bg-surface"
        style={{
          borderRadius: 20,
          padding: 16,
          flexDirection: "row",
          gap: 14,
          alignItems: "flex-start",
          borderLeftWidth: 4,
          borderLeftColor: priorityStyle.border,
        }}
      >
        <View
          style={{
            width: 10,
            height: 10,
            borderRadius: 5,
            backgroundColor: priorityStyle.dot,
            marginTop: 6,
          }}
        />

        <View style={{ flex: 1, gap: 8 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
            }}
          >
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 12,
                color: "#8A8A82",
                letterSpacing: 0.5,
              }}
            >
              {ticket.id}
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 11,
                color: "#8A8A82",
              }}
            >
              {ticket.timeAgo}
            </Text>
          </View>

          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 15,
              color: "#0E0F0C",
              lineHeight: 20,
            }}
          >
            {ticket.subject}
          </Text>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              marginTop: 4,
            }}
          >
            <View
              style={{
                backgroundColor: "#F4F2EC",
                borderRadius: 6,
                paddingHorizontal: 10,
                paddingVertical: 4,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 11,
                  color: "#0E0F0C",
                }}
              >
                {ticket.category}
              </Text>
            </View>
            <View
              style={{
                backgroundColor: statusStyle.bg,
                borderRadius: 6,
                paddingHorizontal: 10,
                paddingVertical: 4,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 11,
                  color: statusStyle.color,
                }}
              >
                {ticket.status}
              </Text>
            </View>
          </View>
        </View>

        <View style={{ alignItems: "center", gap: 8 }}>
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: ticket.assignee.bgColor,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 11,
                color: getAvatarTextColor(ticket.assignee.bgColor),
              }}
            >
              {ticket.assignee.initials}
            </Text>
          </View>
          <StyledFeather name="chevron-right" size={16} color="#C4C4BC" />
        </View>
      </Card>
    </Pressable>
  );
};

export default TicketCard;
