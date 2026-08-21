import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { Separator, useThemeColor } from "heroui-native";
import { RECENT_ACTIVITIES, type ActivityEntry } from "./data";

const StyledFeather = withUniwind(Feather);

type ActivityItemProps = {
  entry: ActivityEntry;
};

const iconForType = (type: ActivityEntry["type"]) => {
  switch (type) {
    case "upload":
      return "upload-cloud";
    case "update":
      return "clock";
    case "sign":
      return "check-circle";
    default:
      return "clock";
  }
};

const ActivityItem = ({ entry }: ActivityItemProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <View style={{ alignItems: "stretch" }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          paddingVertical: 12,
        }}
      >
        <View
          style={{
            width: 28,
            height: 28,
            borderRadius: 8,
            backgroundColor: background,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <StyledFeather
            name={iconForType(entry.type)}
            size={14}
            color="#8A8A82"
          />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 13,
              color: foreground,
            }}
          >
            {entry.text}
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 11,
              color: mutedForeground,
            }}
          >
            {entry.time}
          </Text>
        </View>
      </View>
      <Separator className="bg-background" />
    </View>
  );
};

const RecentActivity = () => {
  const foreground = useThemeColor("foreground");
  return (
    <View
      className="bg-surface rounded-3xl p-5"
      style={{ marginHorizontal: 20, marginTop: 16 }}
    >
      <Text
        style={{
          fontFamily: "SpaceGrotesk-SemiBold",
          fontSize: 16,
          lineHeight: 22,
          color: foreground,
          marginBottom: 4,
        }}
      >
        Recent Activity
      </Text>
      <View>
        {RECENT_ACTIVITIES.map((entry) => (
          <ActivityItem key={entry.id} entry={entry} />
        ))}
      </View>
    </View>
  );
};

export default RecentActivity;
