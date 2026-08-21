import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { AdvancedHeader, AddFab } from "@/components/screens/advanced/_shared";
import {
  StatsRow,
  SearchAndFilter,
  FilterPills,
  TicketsList,
} from "@/components/screens/advanced/helpdesk";

const HelpDeskScreen = () => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [activeCategory, setActiveCategory] = useState("IT Support");

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 96 }}>
          <AdvancedHeader
            title="Help Desk"
            subtitle="Support & Tickets"
            onBack={() => router.back()}
          />

          <StatsRow />

          <SearchAndFilter query={searchQuery} onQueryChange={setSearchQuery} />

          <FilterPills
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
          />

          <TicketsList />
        </ScrollView>

        <AddFab onPress={() => {}} color="#FF5A1F" iconColor="#FFFFFF" />
      </View>
    </View>
  );
};

export default HelpDeskScreen;
