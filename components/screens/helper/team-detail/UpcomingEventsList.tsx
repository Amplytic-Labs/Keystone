import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { TEAM_EVENTS, type TeamEvent } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

const eventIconName = (type: TeamEvent["type"]) => {
  if (type === "meeting") return "users" as const;
  if (type === "event") return "check-circle" as const;
  return "clock" as const;
};

const eventIconColor = (type: TeamEvent["type"]) => {
  if (type === "meeting") return "#FF5A1F";
  if (type === "event") return "#22C55E";
  return "#0E0F0C";
};

const eventIconBg = (type: TeamEvent["type"]) => {
  if (type === "meeting") return "#FF5A1F15";
  if (type === "event") return "#22C55E15";
  return "#0E0F0C15";
};

const UpcomingEventsList = () => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const separator = useThemeColor("separator");
  return (
    <View style={{ paddingHorizontal: 24, paddingBottom: 16 }}>
      <Text
        style={{
          fontFamily: "SpaceGrotesk-SemiBold",
          fontSize: 16,
          fontWeight: "600",
          color: foreground,
          marginBottom: 10,
        }}
      >
        Upcoming
      </Text>

      <View
        className="bg-surface"
        style={{
          borderRadius: 14,
          padding: 14,
          gap: 10,
        }}
      >
        {TEAM_EVENTS.map((event, index) => {
          const isLast = index === TEAM_EVENTS.length - 1;
          return (
            <View
              key={event.title}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                paddingBottom: isLast ? 0 : 10,
                borderBottomColor: separator,
                borderBottomWidth: isLast ? 0 : 1,
              }}
            >
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  backgroundColor: eventIconBg(event.type),
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <StyledFeather
                  name={eventIconName(event.type)}
                  size={14}
                  color={eventIconColor(event.type)}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontFamily: "SpaceGrotesk-SemiBold",
                    fontSize: 13,
                    fontWeight: "600",
                    color: foreground,
                    marginBottom: 1,
                  }}
                >
                  {event.title}
                </Text>
                <Text
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 11,
                    color: mutedForeground,
                  }}
                >
                  {event.time}
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default UpcomingEventsList;
