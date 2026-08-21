import React from "react";
import { View, Text } from "react-native";
import QuickActionCard from "./QuickActionCard";
import { type QuickAction } from "./QuickActionCard";

type QuickActionsGridProps = {
  title: string;
  actions: QuickAction[];
  onActionPress?: (action: QuickAction) => void;
};

const QuickActionsGrid = ({
  title,
  actions,
  onActionPress,
}: QuickActionsGridProps) => {
  return (
    <View style={{ paddingHorizontal: 20, paddingBottom: 20 }}>
      <View style={{ marginBottom: 14 }}>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 16,
            color: "#0E0F0C",
            lineHeight: 22,
          }}
        >
          {title}
        </Text>
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {actions.map((action) => (
          <View key={action.id} style={{ width: "48%", flexGrow: 1, flexBasis: 0 }}>
            <QuickActionCard
              action={action}
              onPress={onActionPress ? () => onActionPress(action) : undefined}
            />
          </View>
        ))}
      </View>
    </View>
  );
};

export default QuickActionsGrid;
