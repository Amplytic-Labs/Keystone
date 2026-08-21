import React from "react";
import { View, Text } from "react-native";
import type { TripBookings } from "./data";

type BookingIconsProps = {
  bookings: TripBookings;
};

const BookingIcons = ({ bookings }: BookingIconsProps) => {
  return (
    <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
      <Text style={{ fontSize: 14, opacity: bookings.flight ? 1 : 0.3 }}>✈️</Text>
      <Text style={{ fontSize: 14, opacity: bookings.hotel ? 1 : 0.3 }}>🏨</Text>
      <Text style={{ fontSize: 14, opacity: bookings.car ? 1 : 0.3 }}>🚗</Text>
    </View>
  );
};

export default BookingIcons;
