import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { QuickAction } from "./types";

const StyledFeather = withUniwind(Feather);

type QuickActionsGridProps = {
  actions: QuickAction[];
  onPress: (action: QuickAction) => void;
};

const QuickActionsGrid = ({ actions, onPress }: QuickActionsGridProps) => {
  return (
    <View style={{ paddingHorizontal: 16, marginTop: 20 }}>
      <Text
        style={{
          fontFamily: "SpaceGrotesk-Bold",
          fontSize: 16,
          color: "#0E0F0C",
          marginBottom: 12,
        }}
      >
        Quick Actions
      </Text>

      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 10,
        }}
      >
        {actions.map((action, idx) => (
          <Pressable
            key={idx}
            onPress={() => onPress(action)}
            hitSlop={4}
            style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
          >
            <View
              style={{
                width: (354 - 20) / 3,
                padding: 12,
                borderRadius: 12,
                backgroundColor: "#FFFFFF",
                borderWidth: 1,
                borderColor: "#E3E0D7",
                alignItems: "center",
                gap: 8,
              }}
            >
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  backgroundColor: "#F4F2EC",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <StyledFeather name={action.iconName} size={20} color="#0E0F0C" />
              </View>
              <Text
                style={{
                  fontFamily: "Inter-Medium",
                  fontSize: 11,
                  color: "#0E0F0C",
                  textAlign: "center",
                  lineHeight: 14,
                }}
                numberOfLines={2}
              >
                {action.label}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
};

export default QuickActionsGrid;
