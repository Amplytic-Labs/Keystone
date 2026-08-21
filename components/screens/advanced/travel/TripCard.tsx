import React from "react";
import { View, Text, Pressable } from "react-native";
import { Card, useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import StatusBadge from "./StatusBadge";
import BookingIcons from "./BookingIcons";
import type { Trip } from "./data";

const StyledFeather = withUniwind(Feather);

type TripCardProps = {
  trip: Trip;
  onPress?: (trip: Trip) => void;
};

const TripCard = ({ trip, onPress }: TripCardProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const separator = useThemeColor("separator");
  return (
    <Pressable
      onPress={() => onPress?.(trip)}
      style={({ pressed }) => ({ opacity: pressed ? 0.96 : 1 })}
    >
      <Card
        className="bg-surface"
        style={{ borderRadius: 20, padding: 16, gap: 12 }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-SemiBold",
                fontSize: 15,
                lineHeight: 20,
                color: foreground,
                marginBottom: 4,
              }}
            >
              {trip.title}
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                flexWrap: "wrap",
              }}
            >
              <Text style={{ fontSize: 14 }}>{trip.flag}</Text>
              <StyledFeather name="map-pin" size={12} color="#8A8A82" />
              <Text
                style={{
                  fontFamily: "Inter-Medium",
                  fontSize: 12,
                  color: mutedForeground,
                }}
              >
                {trip.destination}
              </Text>
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 11,
                  color: "#B8B5AC",
                  marginLeft: 4,
                }}
              >
                · {trip.purpose}
              </Text>
            </View>
          </View>
          <StatusBadge status={trip.status} color={trip.statusColor} />
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
          }}
        >
          <StyledFeather name="calendar" size={13} color="#8A8A82" />
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 12,
              color: foreground,
            }}
          >
            {trip.startDate} - {trip.endDate}, {trip.year}
          </Text>
        </View>

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            paddingTop: 10,
            borderTopWidth: 1,
            borderTopColor: separator,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
            }}
          >
            <StyledFeather name="dollar-sign" size={14} color="#0E0F0C" />
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 16,
                color: foreground,
              }}
            >
              {trip.cost}
            </Text>
          </View>
          <BookingIcons bookings={trip.bookings} />
        </View>
      </Card>
    </Pressable>
  );
};

export default TripCard;
