import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { OPEN_POSITIONS } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

const OpenPositions = () => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surfaceSecondary = useThemeColor("surface-secondary");
  return (
    <View style={{ paddingHorizontal: 20, paddingBottom: 32 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 14,
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 17,
            color: foreground,
          }}
        >
          Open Positions ({OPEN_POSITIONS.length})
        </Text>
        <StyledFeather name="chevron-right" size={18} color="#8A8A82" />
      </View>

      <View style={{ gap: 10 }}>
        {OPEN_POSITIONS.map((pos) => (
          <Pressable
            key={pos.id}
            style={({ pressed }) => ({
              opacity: pressed ? 0.95 : 1,
              backgroundColor: surfaceSecondary,
              borderRadius: 16,
              paddingVertical: 14,
              paddingHorizontal: 16,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            })}
          >
            <View style={{ gap: 4 }}>
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-SemiBold",
                  fontSize: 14,
                  color: foreground,
                }}
              >
                {pos.title}
              </Text>
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 11,
                  color: mutedForeground,
                }}
              >
                {pos.department} · {pos.candidates}{" "}
                {pos.candidates === 1 ? "candidate" : "candidates"}
              </Text>
            </View>
            <StyledFeather name="briefcase" size={16} color="#8A8A82" />
          </Pressable>
        ))}
      </View>
    </View>
  );
};

export default OpenPositions;
