import React from "react";
import { View, Text } from "react-native";
import type { Booking } from "./data";

type BookingIconsProps = { bookings: Booking[] };

const BookingIcons = ({ bookings }: BookingIconsProps) => {
  const hasFlight = bookings.some((b) => b.type === "flight");
  const hasHotel = bookings.some((b) => b.type === "hotel");
  const hasCar = bookings.some((b) => b.type === "car");
  return (
    <View style={{ flexDirection: "row", gap: 6 }}>
      <Text style={{ fontSize: 14, opacity: hasFlight ? 1 : 0.3 }}>✈️</Text>
      <Text style={{ fontSize: 14, opacity: hasHotel ? 1 : 0.3 }}>🏨</Text>
      <Text style={{ fontSize: 14, opacity: hasCar ? 1 : 0.3 }}>🚗</Text>
    </View>
  );
};
export default BookingIcons;
