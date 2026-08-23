import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import TypeBadge from "./TypeBadge";
import type { Announcement } from "./types";

const StyledFeather = withUniwind(Feather);

type AnnouncementCardProps = {
  announcement: Announcement;
  onBookmarkPress: (announcement: Announcement) => void;
  onLikePress: (announcement: Announcement) => void;
  onCommentPress: (announcement: Announcement) => void;
};

const AnnouncementCard = ({
  announcement,
  onBookmarkPress,
  onLikePress,
  onCommentPress,
}: AnnouncementCardProps) => {
  return (
    <View
      className={`bg-surface rounded-[18px] p-4 border ${
        announcement.isPinned ? "border-accent/30" : "border-transparent"
      }`}
      style={{ gap: 12 }}
    >
      <View className="flex-row justify-between items-start">
        <View className="flex-1">
          <TypeBadge type={announcement.type} />

          <Text
            className="text-[15px] font-semibold text-foreground"
            style={{fontFamily: "Inter-SemiBold", marginTop: 8, marginBottom: 4, lineHeight: 20 }}
          >
            {announcement.title}
          </Text>

          <View className="flex-row items-center gap-3">
            <Text className="text-[12px] text-muted-foreground">
              {announcement.author}
            </Text>
            <Text style={{ fontSize: 12, color: "#C4C4BE" }}>·</Text>
            <View className="flex-row items-center gap-1">
              <StyledFeather
                name="clock"
                size={11}
                className="text-muted-foreground"
              />
              <Text className="text-[12px] text-muted-foreground">
                {announcement.date}
              </Text>
            </View>
          </View>
        </View>

        <Pressable
          onPress={() => onBookmarkPress(announcement)}
          hitSlop={4}
          className={`w-8 h-8 rounded-[10px] items-center justify-center ${
            announcement.bookmarked ? "bg-accent/10" : "bg-transparent"
          }`}
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        >
          <StyledFeather
            name="bookmark"
            size={16}
            color={announcement.bookmarked ? "#FF5A1F" : "#C4C4BE"}
          />
        </Pressable>
      </View>

      <Text
        className="text-[13px] text-muted-foreground"
        style={{ lineHeight: 19 }}
      >
        {announcement.excerpt}
      </Text>

      <View
        className="flex-row items-center justify-between pt-1 border-t border-background"
      >
        <View className="flex-row items-center gap-4">
          <Pressable
            onPress={() => onLikePress(announcement)}
            hitSlop={4}
            className="flex-row items-center py-1 px-2 rounded-lg"
            style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
          >
            <StyledFeather
              name="heart"
              size={15}
              className="text-muted-foreground"
            />
            <Text
              className="text-[13px] font-medium text-muted-foreground"
              style={{fontFamily: "Inter-Medium", marginLeft: 5 }}
            >
              {announcement.likes}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => onCommentPress(announcement)}
            hitSlop={4}
            className="flex-row items-center py-1 px-2 rounded-lg"
            style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
          >
            <StyledFeather
              name="message-circle"
              size={15}
              className="text-muted-foreground"
            />
            <Text
              className="text-[13px] font-medium text-muted-foreground"
              style={{fontFamily: "Inter-Medium", marginLeft: 5 }}
            >
              {announcement.comments}
            </Text>
          </Pressable>
        </View>

        <View className="flex-row items-center gap-1">
          <Feather name="clock" size={11} color="#C4C4BE" />
          <Text style={{ fontSize: 11, color: "#C4C4BE" }}>
            {announcement.readTime}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default AnnouncementCard;
