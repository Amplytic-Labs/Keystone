import React from "react";
import { View, FlatList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import {
  AssetHeader,
  AssetStats,
  CategoryFilter,
  FeaturedAssetCard,
  AssetCard,
  AssetDetailDialog,
  ASSETS,
  type Asset,
} from "@/components/screens/hr/assets";

const AssetsScreen = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [activeCategory, setActiveCategory] = React.useState("All");
  const [selectedAsset, setSelectedAsset] = React.useState<Asset | null>(null);
  const isDialogOpen = selectedAsset !== null;
  const isAdmin = true;

  const handleOpenChange = (open: boolean) => {
    if (!open) setSelectedAsset(null);
  };

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList
          data={ASSETS}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={{ paddingHorizontal: 20 }}>
              <AssetCard
                asset={item}
                isAdmin={isAdmin}
                onPress={() => setSelectedAsset(item)}
              />
            </View>
          )}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          ListHeaderComponent={
            <View>
              <AssetHeader
                onBack={() => router.back()}
                showAddButton={isAdmin}
              />
              <View style={{ marginTop: 8, paddingBottom: 24 }}>
                <AssetStats />
              </View>
              <CategoryFilter
                activeCategory={activeCategory}
                onChange={setActiveCategory}
              />
              <FeaturedAssetCard />
            </View>
          }
          contentContainerStyle={{ paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
        />
      </View>

      <AssetDetailDialog
        asset={selectedAsset}
        isOpen={isDialogOpen}
        onOpenChange={handleOpenChange}
        isAdmin={isAdmin}
      />
    </View>
  );
};

export default AssetsScreen;
