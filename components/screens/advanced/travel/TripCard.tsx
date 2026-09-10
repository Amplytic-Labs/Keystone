import React from "react";
import { View, Text, Pressable } from "react-native";
import { Card, useThemeColor } from "heroui-native";
import StatusBadge from "./StatusBadge";
import BookingIcons from "./BookingIcons";
import { currencySymbol, formatDate, parseBookings, type TravelTripRow } from "./data";

type TripCardProps = { trip: TravelTripRow; onPress?: (t: TravelTripRow) => void };

const TripCard = ({ trip, onPress }: TripCardProps) => {
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const sym = currencySymbol(trip.currency);
  return (
    <Pressable onPress={() => onPress?.(trip)} style={({ pressed }) => ({ opacity: pressed ? 0.96 : 1 })}>
      <Card className="bg-surface" style={{ borderRadius: 20, padding: 16, gap: 12 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 15, color: foreground }} numberOfLines={1}>{trip.title}</Text>
            <Text style={{ fontFamily: "Inter-Medium", fontSize: 12, color: muted }} numberOfLines={1}>{trip.destination} · {trip.purpose}</Text>
          </View>
          <StatusBadge status={trip.status} />
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Text style={{ fontFamily: "Inter-Medium", fontSize: 12, color: foreground }}>{formatDate(trip.start_date)} – {formatDate(trip.end_date)}</Text>
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop: 10, borderTopWidth: 1, borderTopColor: "#EBE8E0" }}>
          <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 16, color: foreground }}>{sym}{((trip.estimated_cost || 0) / 100).toFixed(0)}</Text>
          <BookingIcons bookings={parseBookings(trip.bookings)} />
        </View>
      </Card>
    </Pressable>
  );
};
export default TripCard;
