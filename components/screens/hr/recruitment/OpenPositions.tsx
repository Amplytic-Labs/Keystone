import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { OPEN_POSITIONS } from "./data";

const StyledFeather = withUniwind(Feather);

const OpenPositions = () => {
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
            color: "#0E0F0C",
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
              backgroundColor: "#EBE8E0",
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
                  color: "#0E0F0C",
                }}
              >
                {pos.title}
              </Text>
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 11,
                  color: "#8A8A82",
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
