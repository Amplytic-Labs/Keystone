import React from "react";
import { View, Text, Pressable } from "react-native";
import ActivityItem from "./ActivityItem";
import { type Activity } from "./ActivityItem";

type RecentActivityCardProps = {
  title: string;
  activities: Activity[];
  onViewAll?: () => void;
  onItemPress?: (activity: Activity) => void;
};

const RecentActivityCard = ({
  title,
  activities,
  onViewAll,
  onItemPress,
}: RecentActivityCardProps) => {
  return (
    <View style={{ paddingHorizontal: 20, paddingBottom: 28 }}>
      <View
        className="flex-row justify-between items-center"
        style={{ marginBottom: 14 }}
      >
        <Text
          className="text-foreground"
          style={{ fontSize: 16, fontFamily: "Inter-SemiBold", fontWeight: "600", lineHeight: 22 }}
        >
          {title}
        </Text>
        <Pressable onPress={onViewAll} hitSlop={8}>
          <Text
            className="text-accent"
            style={{ fontSize: 11, fontFamily: "Inter-SemiBold", fontWeight: "600" }}
          >
            View all
          </Text>
        </Pressable>
      </View>

      <View
        className="bg-surface"
        style={{ borderRadius: 20, paddingHorizontal: 16, paddingTop: 16 }}
      >
        {activities.map((activity, index) => (
          <ActivityItem
            key={activity.id}
            activity={activity}
            isLast={index === activities.length - 1}
            onPress={onItemPress ? () => onItemPress(activity) : undefined}
          />
        ))}
      </View>
    </View>
  );
};

export default RecentActivityCard;
