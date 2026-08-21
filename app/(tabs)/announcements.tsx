import React, { useState } from "react";
import { View, FlatList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import {
  Header,
  FeaturedAnnouncementCard,
  CategoryFilters,
  AnnouncementCard,
  LoadMoreButton,
  CATEGORIES,
  FEATURED_ANNOUNCEMENT,
  LIST_ANNOUNCEMENTS,
} from "@/components/screens/tabs/announcements";

const AnnouncementsScreen = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();
  const [activeCategory, setActiveCategory] = useState("all");

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top }}>
        <FlatList
          data={LIST_ANNOUNCEMENTS}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <View className="px-6">
              <AnnouncementCard
                announcement={item}
                onBookmarkPress={() => {}}
                onLikePress={() => {}}
                onCommentPress={() => {}}
              />
            </View>
          )}
          ItemSeparatorComponent={() => <View className="h-3" />}
          ListHeaderComponent={
            <View>
              <Header onBellPress={() => {}} />
              <FeaturedAnnouncementCard
                announcement={FEATURED_ANNOUNCEMENT}
                onPress={() => {}}
              />
              <CategoryFilters
                categories={CATEGORIES}
                activeCategory={activeCategory}
                onSelect={setActiveCategory}
              />
              <View className="h-4" />
            </View>
          }
          ListFooterComponent={
            <View className="px-6 mt-2">
              <LoadMoreButton onPress={() => {}} />
            </View>
          }
          contentContainerStyle={{ paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
};

export default AnnouncementsScreen;
