import React from "react";
import { View, Text, Pressable } from "react-native";
import { useThemeColor } from "heroui-native";

export type Activity = {
  id: number;
  text: string;
  time: string;
  initials: string;
  avatarColor: string;
  avatarTextColor?: string;
};

type ActivityItemProps = {
  activity: Activity;
  isLast?: boolean;
  onPress?: () => void;
};

const ActivityItem = ({
  activity,
  isLast = false,
  onPress,
}: ActivityItemProps) => {
  const separator = useThemeColor("separator");
  const textColor =
    activity.avatarTextColor ?? (activity.avatarColor === "#EBE8E0" ? "#0E0F0C" : "#FFFFFF");

  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
    >
      <View
        className="flex-row items-center"
        style={{
          gap: 12,
          paddingVertical: 12,
          borderBottomWidth: isLast ? 0 : 1,
          borderBottomColor: separator,
        }}
      >
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: activity.avatarColor,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text
            style={{
              fontSize: 12,
              fontFamily: "Inter-SemiBold",
              fontWeight: "600",
              color: textColor,
            }}
          >
            {activity.initials}
          </Text>
        </View>

        <View style={{ flex: 1 }}>
          <Text
            className="text-foreground"
            style={{ fontSize: 13, fontFamily: "Inter-Medium", fontWeight: "500", lineHeight: 18 }}
          >
            {activity.text}
          </Text>
        </View>

        <Text
          className="text-muted-foreground"
          style={{ fontSize: 11 }}
        >
          {activity.time}
        </Text>
      </View>
    </Pressable>
  );
};

export default ActivityItem;
