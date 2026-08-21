import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import {
  TemplateListView,
  EditorHeader,
  EditorStepIndicator,
  BasicInfoStep,
  TasksBuilderStep,
  DocumentsStep,
  AutomationStep,
  PreviewBody,
  BottomNav,
  PreviewBottomNav,
  PreviewHeader,
  INITIAL_TEMPLATES,
  INITIAL_TASKS,
  INITIAL_DOCUMENTS,
  AUTOMATION_RULES,
  type ViewMode,
  type EditorStep as EditorStepType,
  type TaskPhase,
  type Task,
  type DocumentRequirement,
  type AutomationRule,
  type Template,
} from "@/components/screens/admin/onboarding-builder";

const EDITOR_STEPS_ORDER: EditorStepType[] = ["basic", "tasks", "documents", "automation"];

const OnboardingWorkflowBuilder = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [editorStep, setEditorStep] = useState<EditorStepType>("basic");
  const [templates] = useState<Template[]>(INITIAL_TEMPLATES);
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [documents, setDocuments] = useState<DocumentRequirement[]>(INITIAL_DOCUMENTS);
  const [rules, setRules] = useState<AutomationRule[]>(AUTOMATION_RULES);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [showAddTaskMenu, setShowAddTaskMenu] = useState(false);
  const [expandedPhases, setExpandedPhases] = useState<TaskPhase[]>([
    "preboarding",
    "day1",
    "firstweek",
    "thirtyday",
  ]);
  const [searchQuery, setSearchQuery] = useState("");

  const [templateName, setTemplateName] = useState("");
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>([]);
  const [duration, setDuration] = useState(5);
  const [preBoardingEnabled, setPreBoardingEnabled] = useState(true);
  const [reminderInterval, setReminderInterval] = useState("Every 3 Days");
  const [maxReminders, setMaxReminders] = useState(5);

  const togglePhase = (phase: TaskPhase) => {
    setExpandedPhases((prev) =>
      prev.includes(phase) ? prev.filter((p) => p !== phase) : [...prev, phase]
    );
  };

  const toggleTaskRequired = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, required: !t.required } : t))
    );
  };

  const deleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const addTask = (type: Task["type"]) => {
    const newTask: Task = {
      id: Date.now().toString(),
      name: "New Task",
      type,
      phase: "day1",
      timing: "TBD",
      required: false,
    };
    setTasks((prev) => [...prev, newTask]);
    setShowAddTaskMenu(false);
  };

  const toggleDocumentRequired = (docId: string) => {
    setDocuments((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, required: !d.required } : d))
    );
  };

  const toggleDocumentExpiry = (docId: string) => {
    setDocuments((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, expiryTracking: !d.expiryTracking } : d))
    );
  };

  const toggleAutomationRule = (ruleId: string) => {
    setRules((prev) =>
      prev.map((r) => (r.id === ruleId ? { ...r, enabled: !r.enabled } : r))
    );
  };

  const toggleDepartment = (dept: string) => {
    if (dept === "All Departments") {
      setSelectedDepartments(["All"]);
    } else {
      setSelectedDepartments((prev) => {
        const filtered = prev.filter((d) => d !== "All");
        return filtered.includes(dept)
          ? filtered.filter((d) => d !== dept)
          : [...filtered, dept];
      });
    }
  };

  const handleEditTemplate = (template: Template) => {
    setSelectedTemplate(template);
    setTemplateName(template.name);
    setDuration(template.duration);
    setSelectedDepartments(
      template.departments.map((d) => (d === "All" ? "All Departments" : d))
    );
    setViewMode("editor");
    setEditorStep("basic");
  };

  const handleNewTemplate = () => {
    setSelectedTemplate(null);
    setTemplateName("");
    setDuration(5);
    setSelectedDepartments([]);
    setPreBoardingEnabled(true);
    setViewMode("editor");
    setEditorStep("basic");
  };

  const goNextStep = () => {
    const currentIndex = EDITOR_STEPS_ORDER.indexOf(editorStep);
    if (currentIndex < EDITOR_STEPS_ORDER.length - 1) {
      setEditorStep(EDITOR_STEPS_ORDER[currentIndex + 1]);
    } else {
      setViewMode("list");
    }
  };

  const goPrevStep = () => {
    const currentIndex = EDITOR_STEPS_ORDER.indexOf(editorStep);
    if (currentIndex > 0) {
      setEditorStep(EDITOR_STEPS_ORDER[currentIndex - 1]);
    } else {
      setViewMode("list");
    }
  };

  const containerPaddingTop = insets.top;

  if (viewMode === "list") {
    return (
      <View className="flex-1 bg-background">
        <StatusBar />
        <View style={{ flex: 1, paddingTop: containerPaddingTop, paddingBottom: insets.bottom }}>
          <TemplateListView
            templates={templates}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onBack={() => router.back()}
            onNewTemplate={handleNewTemplate}
            onEdit={handleEditTemplate}
            onDuplicate={() => {}}
            onDelete={() => {}}
            onMore={() => {}}
          />
        </View>
      </View>
    );
  }

  if (viewMode === "preview") {
    return (
      <View className="flex-1 bg-background">
        <StatusBar />
        <View style={{ flex: 1, paddingTop: containerPaddingTop, paddingBottom: insets.bottom }}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 120 }}
          >
            <PreviewHeader
              templateName={templateName}
              onBack={() => setViewMode("editor")}
            />
            <PreviewBody
              templateName={templateName}
              duration={duration}
              tasks={tasks}
              preBoardingEnabled={preBoardingEnabled}
            />
          </ScrollView>
          <View
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
            }}
          >
            <PreviewBottomNav
              onBack={() => setViewMode("editor")}
              onTestRun={() => {}}
            />
          </View>
        </View>
      </View>
    );
  }

  const currentIndex = EDITOR_STEPS_ORDER.indexOf(editorStep);
  const isFirstStep = currentIndex === 0;
  const isLastStep = currentIndex === EDITOR_STEPS_ORDER.length - 1;
  const editorTitle = selectedTemplate ? "Edit Template" : "New Template";
  const editorSubtitle = selectedTemplate ? selectedTemplate.name : "Configure your onboarding workflow";

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: containerPaddingTop, paddingBottom: insets.bottom }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 140 }}
        >
          <EditorHeader
            title={editorTitle}
            subtitle={editorSubtitle}
            onBack={() => setViewMode("list")}
            onPreview={() => setViewMode("preview")}
          />
          <EditorStepIndicator
            current={editorStep}
            onSelect={setEditorStep}
            onPreview={() => setViewMode("preview")}
          />

          {editorStep === "basic" && (
            <BasicInfoStep
              templateName={templateName}
              onTemplateNameChange={setTemplateName}
              selectedDepartments={selectedDepartments}
              onToggleDepartment={toggleDepartment}
              duration={duration}
              onDurationChange={setDuration}
              preBoardingEnabled={preBoardingEnabled}
              onTogglePreBoarding={setPreBoardingEnabled}
            />
          )}

          {editorStep === "tasks" && (
            <TasksBuilderStep
              tasks={tasks}
              expandedPhases={expandedPhases}
              showAddTaskMenu={showAddTaskMenu}
              onTogglePhase={togglePhase}
              onToggleRequired={toggleTaskRequired}
              onDeleteTask={deleteTask}
              onToggleAddMenu={() => setShowAddTaskMenu((prev) => !prev)}
              onAddTask={addTask}
              onCloseAddMenu={() => setShowAddTaskMenu(false)}
            />
          )}

          {editorStep === "documents" && (
            <DocumentsStep
              documents={documents}
              onToggleRequired={toggleDocumentRequired}
              onToggleExpiry={toggleDocumentExpiry}
              onAddDocument={() => {}}
            />
          )}

          {editorStep === "automation" && (
            <AutomationStep
              rules={rules}
              onToggleRule={toggleAutomationRule}
              reminderInterval={reminderInterval}
              onSelectReminderInterval={setReminderInterval}
              maxReminders={maxReminders}
              onMaxRemindersChange={setMaxReminders}
            />
          )}
        </ScrollView>

        <View style={{ position: "absolute", left: 0, right: 0, bottom: 0 }}>
          <BottomNav
            isFirstStep={isFirstStep}
            isLastStep={isLastStep}
            onBack={goPrevStep}
            onContinue={goNextStep}
          />
        </View>
      </View>
    </View>
  );
};

export default OnboardingWorkflowBuilder;
