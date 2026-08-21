import React from "react";
import { View } from "react-native";
import { TIME_OFF_TYPES } from "./data";
import BalanceCard from "./BalanceCard";

const TimeOffBalanceGrid = () => {
  return (
    <View
      style={{
        marginHorizontal: 20,
        marginTop: 16,
        flexDirection: "row",
        flexWrap: "wrap",
      }}
    >
      {TIME_OFF_TYPES.map((type) => (
        <View
          key={type.id}
          style={{
            width: "50%",
            paddingHorizontal: 5,
            marginBottom: 10,
          }}
        >
          <BalanceCard type={type} />
        </View>
      ))}
    </View>
  );
};

export default TimeOffBalanceGrid;
