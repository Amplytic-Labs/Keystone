import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { Announcement } from "./types";

const StyledFeather = withUniwind(Feather);

type FeaturedAnnouncementCardProps = {
  announcement: Announcement;
  onPress: () => void;
};

const FeaturedAnnouncementCard = ({
  announcement,
  onPress,
}: FeaturedAnnouncementCardProps) => {
  return (
    <View className="mx-6 mt-4">
      <Pressable
        onPress={onPress}
        className="rounded-[20px] overflow-hidden bg-foreground"
        style={({ pressed }) => ({ opacity: pressed ? 0.92 : 1 })}
      >
        <View className="h-1 bg-accent" />

        <View className="p-[18px]">
          <View className="flex-row justify-between items-center mb-2.5">
            <View className="flex-row items-center gap-1.5 py-1 px-2.5 rounded-full bg-accent/15">
              <StyledFeather name="speaker" size={11} className="text-accent" />
              <Text
                className="text-[10px] font-semibold text-accent uppercase"
                style={{fontFamily: "Inter-SemiBold", letterSpacing: 0.5 }}
              >
                Pinned
              </Text>
            </View>

            <Text
              className="text-[12px] text-background/50"
              numberOfLines={1}
            >
              {announcement.date}
            </Text>
          </View>

          <Text
            className="text-[18px] font-bold text-background"
            style={{fontFamily: "Inter-Bold", lineHeight: 24, marginBottom: 8 }}
          >
            {announcement.title}
          </Text>

          <Text
            className="text-[13px] text-background/65"
            style={{ lineHeight: 20, marginBottom: 14 }}
          >
            {announcement.excerpt}
          </Text>

          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-3.5">
              <View className="flex-row items-center gap-1">
                <StyledFeather
                  name="heart"
                  size={13}
                  className="text-background/50"
                />
                <Text className="text-[12px] text-background/50">
                  {announcement.likes}
                </Text>
              </View>
              <View className="flex-row items-center gap-1">
                <StyledFeather
                  name="message-circle"
                  size={13}
                  className="text-background/50"
                />
                <Text className="text-[12px] text-background/50">
                  {announcement.comments}
                </Text>
              </View>
            </View>

            <StyledFeather name="chevron-right" size={18} className="text-accent" />
          </View>
        </View>
      </Pressable>
    </View>
  );
};

export default FeaturedAnnouncementCard;
