import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import {
  DocumentsHeader,
  SearchBar,
  FilterTabs,
  StorageCard,
  DocumentsList,
  RecentActivity,
  FILTER_TABS,
  type DocumentItem,
} from "@/components/screens/employee/documents";

const DocumentsScreen = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View
        style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 32 }}
        >
          <DocumentsHeader
            onBackPress={() => router.back()}
            onUploadPress={() => {}}
          />
          <SearchBar value={searchQuery} onChangeText={setSearchQuery} />
          <FilterTabs
            tabs={FILTER_TABS}
            activeTab={activeTab}
            onSelect={setActiveTab}
          />
          <StorageCard />
          <DocumentsList
            onDownloadPress={(_doc: DocumentItem) => {}}
            onMorePress={(_doc: DocumentItem) => {}}
          />
          <RecentActivity />
        </ScrollView>
      </View>
    </View>
  );
};

export default DocumentsScreen;
