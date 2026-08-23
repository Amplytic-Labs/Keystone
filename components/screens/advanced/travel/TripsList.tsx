import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import TripCard from "./TripCard";
import { filterTripsByTab, tripData, type TravelTabId, type Trip } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type TripsListProps = {
  activeTab: TravelTabId;
  onTripPress?: (trip: Trip) => void;
};

const TripsList = ({ activeTab, onTripPress }: TripsListProps) => {
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const filtered = filterTripsByTab(tripData, activeTab);

  return (
    <View style={{ paddingHorizontal: 24, paddingBottom: 20 }}>
      {filtered.length > 0 ? (
        <View style={{ gap: 12 }}>
          {filtered.map((trip) => (
            <TripCard key={trip.id} trip={trip} onPress={onTripPress} />
          ))}
        </View>
      ) : (
        <View
          style={{
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 48,
            paddingHorizontal: 24,
            backgroundColor: surface,
            borderRadius: 20,
            gap: 12,
          }}
        >
          <StyledFeather name="send" size={32} color="#B8B5AC" />
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 14,
              color: mutedForeground,
            }}
          >
            No trips found
          </Text>
        </View>
      )}
    </View>
  );
};

export default TripsList;
