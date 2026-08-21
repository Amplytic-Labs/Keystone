import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { UPCOMING_SESSIONS } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

const UpcomingSessions = () => {
  const accent = useThemeColor("accent");
  return (
    <View
      style={{
        backgroundColor: "#0E0F0C",
        borderRadius: 20,
        padding: 18,
        gap: 12,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 15,
            color: "#FFFFFF",
          }}
        >
          Upcoming Live Sessions
        </Text>
        <StyledFeather name="chevron-right" size={18} color="#FF5A1F" />
      </View>

      {UPCOMING_SESSIONS.map((session) => (
        <View
          key={session.id}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            padding: 12,
            backgroundColor: "rgba(255, 255, 255, 0.06)",
            borderRadius: 14,
            borderWidth: 1,
            borderColor: "rgba(255, 255, 255, 0.08)",
          }}
        >
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              backgroundColor: "#FF5A1F",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name="play" size={18} color="#0E0F0C" />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 13,
                color: "#FFFFFF",
                marginBottom: 2,
                lineHeight: 18,
              }}
            >
              {session.title}
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 11,
                color: "rgba(244, 242, 236, 0.5)",
              }}
            >
              {session.date} · {session.time}
            </Text>
          </View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              paddingVertical: 4,
              paddingHorizontal: 8,
              borderRadius: 9999,
              backgroundColor: "rgba(255, 90, 31, 0.15)",
            }}
          >
            <StyledFeather name="users" size={11} color="#FF5A1F" />
            <Text
              style={{
                fontFamily: "SpaceGrotesk-SemiBold",
                fontSize: 11,
                color: accent,
              }}
            >
              {session.attendees}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
};

export default UpcomingSessions;
