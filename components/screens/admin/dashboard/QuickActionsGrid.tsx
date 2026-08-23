import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { QuickAction } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type QuickActionsGridProps = {
  actions: QuickAction[];
  onPress: (action: QuickAction) => void;
};

const QuickActionsGrid = ({ actions, onPress }: QuickActionsGridProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  return (
    <View style={{ paddingHorizontal: 16, marginTop: 20 }}>
      <Text
        style={{
          fontFamily: "SpaceGrotesk-Bold",
          fontSize: 16,
          color: foreground,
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
                backgroundColor: surface,
                borderWidth: 1,
                borderColor: border,
                alignItems: "center",
                gap: 8,
              }}
            >
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  backgroundColor: background,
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
                  color: foreground,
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
