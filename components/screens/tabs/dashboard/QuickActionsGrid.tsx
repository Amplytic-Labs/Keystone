import React from "react";
import { View, Text } from "react-native";
import QuickActionCard from "./QuickActionCard";
import { type QuickAction } from "./QuickActionCard";
import { useThemeColor } from "heroui-native";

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
  const foreground = useThemeColor("foreground");
  return (
    <View style={{ paddingHorizontal: 20, paddingBottom: 20 }}>
      <View style={{ marginBottom: 14 }}>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 16,
            color: foreground,
            lineHeight: 22,
          }}
        >
          {title}
        </Text>
      </View>

      <View style={{ flexDirection: "column", gap: 10, marginHorizontal:'auto' }}>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <View style={{ width: "48%" }}>
            <QuickActionCard
              action={actions[0]}
              onPress={actions[0] ? () => onActionPress?.(actions[0]) : undefined}
            />
          </View>
          {actions[1] && (
            <View style={{ width: "48%" }}>
              <QuickActionCard
                action={actions[1]}
                onPress={() => onActionPress?.(actions[1])}
              />
            </View>
          )}
        </View>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <View style={{ width: "48%" }}>
            <QuickActionCard
              action={actions[2]}
              onPress={actions[2] ? () => onActionPress?.(actions[2]) : undefined}
            />
          </View>
          {actions[3] && (
            <View style={{ width: "48%" }}>
              <QuickActionCard
                action={actions[3]}
                onPress={() => onActionPress?.(actions[3])}
              />
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

export default QuickActionsGrid;
