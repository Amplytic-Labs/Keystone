import React from "react";
import { View, Text, FlatList } from "react-native";
import TripCard from "./TripCard";
import { useThemeColor } from "heroui-native";
import type { TravelTripRow } from "./data";

type TripsListProps = { trips: TravelTripRow[]; onTripPress?: (t: TravelTripRow) => void };

const TripsList = ({ trips, onTripPress }: TripsListProps) => {
  const muted = useThemeColor("muted");
  const surface = useThemeColor("surface");
  if (trips.length === 0) {
    return <View style={{ marginHorizontal: 20, paddingVertical: 40, alignItems: "center" }}><Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted }}>No trips found.</Text></View>;
  }
  return (
    <View style={{ paddingHorizontal: 20 }}>
      <FlatList data={trips} keyExtractor={(item) => item.$id} scrollEnabled={false} renderItem={({ item }) => <TripCard trip={item} onPress={onTripPress} />} ItemSeparatorComponent={() => <View style={{ height: 12 }} />} />
    </View>
  );
};
export default TripsList;
