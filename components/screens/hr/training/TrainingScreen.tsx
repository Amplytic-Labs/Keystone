import React from "react";
import { View, Text, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { BackButton } from "@/components/common/BackButton";
import StatsRow from "./StatsRow";
import UpcomingSessions from "./UpcomingSessions";
import CategoryFilter from "./CategoryFilter";
import CourseList from "./CourseList";
import BrowseLibraryButton from "./BrowseLibraryButton";
import { useThemeColor } from "heroui-native";

const TrainingScreen = () => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [activeCategory, setActiveCategory] = React.useState("All");

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
          <View
            style={{
              paddingHorizontal: 20,
              paddingTop: 12,
              paddingBottom: 16,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <BackButton onPress={() => router.back()} />
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-Bold",
                  fontSize: 24,
                  color: foreground,
                  lineHeight: 30,
                  letterSpacing: -0.5,
                }}
              >
                Learning & Development
              </Text>
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 13,
                  color: mutedForeground,
                  marginTop: 2,
                }}
              >
                Grow your team's skills
              </Text>
            </View>
          </View>

          <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
            <StatsRow />
          </View>

          <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
            <UpcomingSessions />
          </View>

          <View style={{ marginTop: 20 }}>
            <CategoryFilter
              activeCategory={activeCategory}
              onChange={setActiveCategory}
            />
          </View>

          <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
            <CourseList />
          </View>

          <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
            <BrowseLibraryButton />
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

export default TrainingScreen;
