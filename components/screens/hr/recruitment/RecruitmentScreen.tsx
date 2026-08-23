import React from "react";
import { View, Text, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import RecruitmentHeader from "./RecruitmentHeader";
import PipelineStats from "./PipelineStats";
import StageFilter from "./StageFilter";
import CandidateCard from "./CandidateCard";
import OpenPositions from "./OpenPositions";
import AddCandidateDialog from "./AddCandidateDialog";
import { CANDIDATES, type Candidate } from "./data";

const RecruitmentScreen = () => {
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
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
          <RecruitmentHeader
            onBack={() => router.back()}
            onAddCandidate={() => setIsAddDialogOpen(true)}
            showAddButton={isAdminOrHR}
          />

          <PipelineStats />

          <StageFilter activeStage={activeStage} onChange={setActiveStage} />

          <View style={{ paddingHorizontal: 20, paddingBottom: 24, gap: 12 }}>
            {CANDIDATES.map((candidate) => (
              <CandidateCard
                key={candidate.id}
                candidate={candidate}
                expanded={expandedId === candidate.id}
                onToggle={() => handleToggle(candidate.id)}
                onNotesChange={(notes) => handleNotesChange(candidate.id, notes)}
                notesInput={notesMap[candidate.id] || ""}
              />
            ))}
          </View>

          <OpenPositions />
        </ScrollView>
      </View>

      <AddCandidateDialog
        isOpen={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
      />
    </View>
  );
};

export default RecruitmentScreen;
