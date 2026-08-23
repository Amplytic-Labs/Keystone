import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import {
  Header,
  StatsRow,
  TabNavigation,
  SkillsTabContent,
  GigsTabContent,
  CareerTabContent,
  LearningTabContent,
  MentorsTabContent,
} from "@/components/screens/advanced/skills-marketplace";
import type { TabId } from "@/components/screens/advanced/skills-marketplace";
import { useThemeColor } from "heroui-native";

const SkillsMarketplaceScreen = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<TabId>("skills");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
          <Header />

          <StatsRow />

          <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />

          {activeTab === "skills" && (
            <SkillsTabContent
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />
          )}

          {activeTab === "gigs" && (
            <GigsTabContent onApply={() => {}} onBrowseAll={() => {}} />
          )}

          {activeTab === "career" && <CareerTabContent />}

          {activeTab === "learn" && <LearningTabContent />}

          {activeTab === "mentors" && <MentorsTabContent />}
        </ScrollView>
      </View>
    </View>
  );
};

export default SkillsMarketplaceScreen;
