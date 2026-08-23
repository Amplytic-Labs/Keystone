import React, { useState, useRef } from "react";
import { View, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import {
  ImportHeader,
  ImportTypeList,
  UploadStep,
  PreviewStep,
  SummaryStep,
  CompleteStep,
  TARGET_FIELDS,
  MOCK_PREVIEW_DATA,
  type Step,
  type ImportType,
  type ColumnMapping,
} from "@/components/screens/admin/data-import";

const DataImportWizard = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<Step>("select");
  const [selectedType, setSelectedType] = useState<ImportType | null>(null);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [columnMappings, setColumnMappings] = useState<ColumnMapping[]>([]);
  const [sendInvitations, setSendInvitations] = useState(true);
  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const initializeMappings = () => {
    const headers = Object.keys(MOCK_PREVIEW_DATA[0]);
    const mappings: ColumnMapping[] = headers.map((header, index) => ({
      sourceColumn: header,
      targetField: TARGET_FIELDS[index]?.value || null,
    }));
    setColumnMappings(mappings);
  };

  const handleSelectType = (type: ImportType) => {
    setSelectedType(type);
    setCurrentStep("upload");
  };

  const handleFileUpload = () => {
    setUploadedFile("employees_data.csv");
    setTimeout(() => {
      initializeMappings();
      setCurrentStep("preview");
    }, 500);
  };

  const updateMapping = (index: number, field: string) => {
    setColumnMappings((prev) =>
      prev.map((m, i) =>
        i === index ? { ...m, targetField: field === "skip" ? null : field } : m
      )
    );
  };

  const startImport = () => {
    setIsImporting(true);
    setImportProgress(0);
    intervalRef.current = setInterval(() => {
      setImportProgress((prev) => {
        if (prev >= 100) {
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
          }
          setTimeout(() => {
            setIsImporting(false);
            setCurrentStep("complete");
          }, 300);
          return 100;
        }
        return prev + Math.random() * 15 + 5;
      });
    }, 200);
  };

  const resetWizard = () => {
    setCurrentStep("select");
    setSelectedType(null);
    setUploadedFile(null);
    setColumnMappings([]);
    setSendInvitations(true);
    setIsImporting(false);
    setImportProgress(0);
  };

  const handleBack = () => {
    if (currentStep === "upload") setCurrentStep("select");
    else if (currentStep === "preview") setCurrentStep("upload");
    else if (currentStep === "summary") setCurrentStep("preview");
    else if (currentStep === "complete") resetWizard();
    else router.back();
  };

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 48 }}
        >
          <ImportHeader step={currentStep} onBack={handleBack} />

          {currentStep === "select" && <ImportTypeList onSelect={handleSelectType} />}

          {currentStep === "upload" && selectedType && (
            <UploadStep
              selectedType={selectedType}
              uploadedFile={uploadedFile}
              onUpload={handleFileUpload}
              onDownloadTemplate={() => {}}
              onDownloadSample={() => {}}
            />
          )}

          {currentStep === "preview" && (
            <PreviewStep
              columnMappings={columnMappings}
              onUpdateMapping={updateMapping}
              onContinue={() => setCurrentStep("summary")}
            />
          )}

          {currentStep === "summary" && (
            <SummaryStep
              sendInvitations={sendInvitations}
              onToggleInvitations={setSendInvitations}
              isImporting={isImporting}
              importProgress={importProgress}
              onStartImport={startImport}
            />
          )}

          {currentStep === "complete" && (
            <CompleteStep
              sendInvitations={sendInvitations}
              onGoToDashboard={() => {
                resetWizard();
                router.push("/(admin)/dashboard");
              }}
              onAddMore={resetWizard}
            />
          )}
        </ScrollView>
      </View>
    </View>
  );
};

export default DataImportWizard;
