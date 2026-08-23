import React from "react";
import { View, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import AssetHeader from "./AssetHeader";
import AssetStats from "./AssetStats";
import CategoryFilter from "./CategoryFilter";
import FeaturedAssetCard from "./FeaturedAssetCard";
import AssetCard from "./AssetCard";
import AssetDetailDialog from "./AssetDetailDialog";
import { ASSETS, type Asset } from "./data";

const AssetsScreen = () => {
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
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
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

          <View style={{ paddingHorizontal: 20, gap: 12 }}>
            {ASSETS.map((asset) => (
              <AssetCard
                key={asset.id}
                asset={asset}
                isAdmin={isAdmin}
                onPress={() => setSelectedAsset(asset)}
              />
            ))}
          </View>
        </ScrollView>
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
