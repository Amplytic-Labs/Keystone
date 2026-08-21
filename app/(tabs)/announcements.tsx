import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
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
  const insets = useSafeAreaInsets();
  const [activeCategory, setActiveCategory] = useState("all");

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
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

          <View className="px-6 mt-4 gap-3">
            {LIST_ANNOUNCEMENTS.map((announcement) => (
              <AnnouncementCard
                key={announcement.id}
                announcement={announcement}
                onBookmarkPress={() => {}}
                onLikePress={() => {}}
                onCommentPress={() => {}}
              />
            ))}
          </View>

          <View className="px-6 mt-2">
            <LoadMoreButton onPress={() => {}} />
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

export default AnnouncementsScreen;
