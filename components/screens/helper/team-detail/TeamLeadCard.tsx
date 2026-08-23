import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { TEAM_DATA } from "./data";

const StyledFeather = withUniwind(Feather);

type TeamLeadCardProps = {
  onMessagePress?: () => void;
};

const TeamLeadCard = ({ onMessagePress }: TeamLeadCardProps) => {
  return (
    <View style={{ paddingHorizontal: 24, paddingBottom: 16 }}>
      <View
        style={{
          backgroundColor: TEAM_DATA.color,
          borderRadius: 20,
          padding: 18,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <View
          style={{
            position: "absolute",
            top: -25,
            right: -25,
            width: 80,
            height: 80,
            borderRadius: 40,
            backgroundColor: "rgba(255, 255, 255, 0.15)",
          }}
        />

        <View
          style={{
            position: "relative",
            zIndex: 2,
            flexDirection: "row",
            alignItems: "center",
            gap: 14,
          }}
        >
          <View
            style={{
              width: 52,
              height: 52,
              borderRadius: 16,
              backgroundColor: "rgba(255,255,255,0.2)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontWeight: "700",
                fontSize: 17,
                color: "#FFFFFF",
              }}
            >
              {TEAM_DATA.leadInitials}
            </Text>
          </View>

          <View style={{ flex: 1, gap: 2 }}>
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 11,
                fontWeight: "500",
                color: "rgba(255,255,255,0.7)",
                textTransform: "uppercase",
                letterSpacing: 0.5,
              }}
            >
              Team Lead
            </Text>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontWeight: "700",
                fontSize: 16,
                lineHeight: 20,
                color: "#FFFFFF",
              }}
            >
              {TEAM_DATA.leadName}
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 13,
                color: "rgba(255,255,255,0.85)",
              }}
            >
              {TEAM_DATA.leadRole}
            </Text>
          </View>

          <Pressable
            onPress={onMessagePress}
            hitSlop={8}
            style={({ pressed }) => ({
              opacity: pressed ? 0.85 : 1,
              width: 40,
              height: 40,
              borderRadius: 10,
              backgroundColor: "rgba(255,255,255,0.2)",
              alignItems: "center",
              justifyContent: "center",
            })}
          >
            <StyledFeather name="message-square" size={18} color="#FFFFFF" />
          </Pressable>
        </View>
      </View>
    </View>
  );
};

export default TeamLeadCard;
