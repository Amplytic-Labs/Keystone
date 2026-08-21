import React from "react";
import { View, FlatList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import {
  RecruitmentHeader,
  PipelineStats,
  StageFilter,
  CandidateCard,
  OpenPositions,
  AddCandidateDialog,
  CANDIDATES,
} from "@/components/screens/hr/recruitment";

const RecruitmentScreen = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [activeStage, setActiveStage] = React.useState("All Candidates");
  const [expandedId, setExpandedId] = React.useState<string | null>("jessica");
  const [notesMap, setNotesMap] = React.useState<Record<string, string>>({});
  const [isAddDialogOpen, setIsAddDialogOpen] = React.useState(false);
  const isAdminOrHR = true;

  const handleToggle = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const handleNotesChange = (id: string, notes: string) => {
    setNotesMap((prev) => ({ ...prev, [id]: notes }));
  };

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList
          data={CANDIDATES}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={{ paddingHorizontal: 20 }}>
              <CandidateCard
                candidate={item}
                expanded={expandedId === item.id}
                onToggle={() => handleToggle(item.id)}
                onNotesChange={(notes) => handleNotesChange(item.id, notes)}
                notesInput={notesMap[item.id] || ""}
              />
            </View>
          )}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          ListHeaderComponent={
            <View>
              <RecruitmentHeader
                onBack={() => router.back()}
                onAddCandidate={() => setIsAddDialogOpen(true)}
                showAddButton={isAdminOrHR}
              />
              <PipelineStats />
              <StageFilter activeStage={activeStage} onChange={setActiveStage} />
            </View>
          }
          ListFooterComponent={<OpenPositions />}
          contentContainerStyle={{ paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
        />
      </View>

      <AddCandidateDialog
        isOpen={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
      />
    </View>
  );
};

export default RecruitmentScreen;
