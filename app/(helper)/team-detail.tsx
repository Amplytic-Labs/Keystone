import React from "react";
import { View, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import {
  TeamHeader,
  TeamLeadCard,
  TeamStatsRow,
  ActiveProjectsList,
  TeamMembersList,
  UpcomingEventsList,
} from "@/components/screens/helper/team-detail";

const TeamDetailScreen = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 32 }}
        >
          <TeamHeader showInvite />

          <TeamLeadCard />

          <TeamStatsRow />

          <ActiveProjectsList />

          <TeamMembersList />

          <UpcomingEventsList />
        </ScrollView>
      </View>
    </View>
  );
};

export default TeamDetailScreen;
