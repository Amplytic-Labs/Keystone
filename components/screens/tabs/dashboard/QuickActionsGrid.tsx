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
          className="text-foreground"
          style={{ fontSize: 16, fontWeight: "600", lineHeight: 22 }}
        >
          {title}
        </Text>
      </View>

      <View
        className="flex-row flex-wrap"
        style={{ gap: 10 }}
      >
        {actions.map((action) => (
          <QuickActionCard
            key={action.id}
            action={action}
            onPress={onActionPress ? () => onActionPress(action) : undefined}
          />
        ))}
      </View>
    </View>
  );
};

export default QuickActionsGrid;
