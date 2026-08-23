import React from "react";
import { View } from "react-native";
import { QUICK_ACTIONS } from "./data";
import QuickActionButton from "./QuickActionButton";

const QuickActionsGrid = () => {
  return (
    <View
      style={{
        marginHorizontal: 20,
        marginTop: 16,
        flexDirection: "row",
        flexWrap: "wrap",
      }}
    >
      {QUICK_ACTIONS.map((action) => (
        <View
          key={action.id}
          style={{
            width: "50%",
            paddingHorizontal: 6,
            marginBottom: 12,
          }}
        >
          <QuickActionButton action={action} onPress={() => {}} />
        </View>
      ))}
    </View>
  );
};

export default QuickActionsGrid;
