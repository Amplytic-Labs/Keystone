import React, { useState } from "react";
import { View, Text, Pressable, FlatList, TextInput, ActivityIndicator, Modal, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { BackButton } from "@/components/common/BackButton";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { LoadMoreFooter } from "@/components/common/LoadMoreFooter";
import { Query, ID, Permission, Role } from "react-native-appwrite";
import { teamAllRoles, teamAdminRoles, teamOwnerOnly, teamPermission } from "@/lib/appwrite-helpers";

const StyledFeather = withUniwind(Feather);

const ROLE_CATEGORIES = [
  { id: "all", label: "All" },
  { id: "technical", label: "Technical" },
  { id: "customer_facing", label: "Customer-facing" },
  { id: "leadership", label: "Leadership" },
  { id: "administrative", label: "Administrative" },
  { id: "intern", label: "Intern" },
];

const DEFAULT_TEMPLATE = {
  name: "Standard Onboarding",
  description: "Default onboarding template — customize as needed",
  target_role_category: "all",
  tasks: [
    { phase: "preboarding", title: "Send welcome email", description: "HR sends a welcome email with first-day instructions", task_type: "auto", is_required: true },
    { phase: "preboarding", title: "Set up email account", description: "IT provisions the employee's email", task_type: "auto", is_required: true },
    { phase: "day1", title: "Office tour", description: "Show the new hire around the office", task_type: "meeting", is_required: true },
    { phase: "day1", title: "Team introduction", description: "Introduce the new hire to their team", task_type: "meeting", is_required: true },
    { phase: "week1", title: "Complete HR paperwork", description: "Sign contracts, NDA, tax forms", task_type: "form", is_required: true },
    { phase: "week1", title: "Tool access setup", description: "Provision access to required tools and systems", task_type: "auto", is_required: true },
    { phase: "month1", title: "30-day check-in", description: "Manager checks in on progress and feedback", task_type: "meeting", is_required: false },
  ],
};

export default function OnboardingBuilderScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, profile, enabledFeatures } = useSession();
  const [foreground, muted, surface, border, accent, background] = useThemeColor(["foreground", "muted", "surface", "border", "accent", "background"]);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [showNewTemplate, setShowNewTemplate] = useState(false);
  const [editingName, setEditingName] = useState("");
  const [editingDesc, setEditingDesc] = useState("");
  const [editingCategory, setEditingCategory] = useState("all");
  const [saving, setSaving] = useState(false);
  const [filterCategory, setFilterCategory] = useState("all");

  const companyId = profile?.company_id || "";

  const { data: templates, isLoading, hasMore: templatesHasMore, loadMore: templatesLoadMore } = useCachedQuery(
    "onboarding_templates",
    [Query.equal("company_id", companyId), Query.orderDesc("created_at"), Query.limit(50)],
    { limit: 50 }
  );

  const { data: templateTasks } = useCachedQuery(
    "onboarding_template_tasks",
    [Query.equal("template_id", selectedTemplate?.$id || ""), Query.orderAsc("sort_order"), Query.limit(25)],
    { ttlMs: 24 * 60 * 60_000, limit: 25, enabled: !!selectedTemplate?.$id }
  );

  const filteredTemplates = filterCategory === "all" ? templates : (templates || []).filter((t: any) => t.target_role_category === filterCategory);

  const handleCreateTemplate = async () => {
    if (!editingName.trim()) return;
    setSaving(true);
    try {
      const templateRow = await tablesDB.createRow({
        databaseId: DATABASE_ID, tableId: "onboarding_templates", rowId: ID.unique(),
        data: {
          company_id: companyId,
          name: editingName.trim(),
          description: editingDesc.trim(),
          target_role_category: editingCategory,
          is_active: false,
          used_count: 0,
          duration_days: 30,
          pre_boarding_enabled: true,
          target_departments: JSON.stringify([]),
          created_at: new Date().toISOString(),
        },
        permissions: [
          ...teamPermission("read", companyId, teamAllRoles()),
          ...teamPermission("update", companyId, teamAdminRoles()),
          ...teamPermission("delete", companyId, teamOwnerOnly()),
        ],
      });

      // Pre-fill tasks from the default template for the selected category
      const defaultTasks = DEFAULT_TEMPLATE.tasks;
      for (let i = 0; i < defaultTasks.length; i++) {
        const task = defaultTasks[i];
        await tablesDB.createRow({
          databaseId: DATABASE_ID, tableId: "onboarding_template_tasks", rowId: ID.unique(),
          data: {
            template_id: templateRow.$id,
            company_id: companyId,
            phase: task.phase,
            title: task.title,
            description: task.description,
            is_required: task.is_required,
            task_type: task.task_type,
            sort_order: i + 1,
          },
          permissions: [
            ...teamPermission("read", companyId, teamAllRoles()),
            ...teamPermission("update", companyId, teamAdminRoles()),
            ...teamPermission("delete", companyId, teamOwnerOnly()),
          ],
        });
      }

      await invalidateCacheForTable("onboarding_templates");
      await invalidateCacheForTable("onboarding_template_tasks");
      setShowNewTemplate(false);
      setEditingName(""); setEditingDesc(""); setEditingCategory("all");
      setSelectedTemplate(templateRow);
      setShowEditor(true);
    } catch (err: any) {
      Alert.alert("Error", err.message);
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async (templateId: string) => {
    try {
      await tablesDB.updateRow({ databaseId: DATABASE_ID, tableId: "onboarding_templates", rowId: templateId, data: { is_active: true } });
      await invalidateCacheForTable("onboarding_templates");
    } catch (err: any) { Alert.alert("Error", err?.message || "Operation failed."); }
  };

  const handleDeleteTemplate = async (templateId: string) => {
    Alert.alert("Delete Template", "Are you sure? This will delete all tasks in this template.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: async () => {
        try {
          // Delete tasks first. NOTE: react-native-appwrite (client SDK)
          // doesn't have a batch deleteRows method — only node-appwrite
          // (server SDK) does. So we loop here. For templates with many
          // tasks (50+), consider adding a /api/onboarding-templates/:id
          // DELETE endpoint that uses node-appwrite.deleteRows server-side.
          // For typical templates (10-20 tasks) the loop is acceptable.
          if (templateTasks) {
            const tasksToDelete = templateTasks.filter(
              (t) => (t as any).template_id === templateId
            );
            // Fire all deletes in parallel — faster than sequential,
            // same write quota cost.
            await Promise.all(
              tasksToDelete.map((task) =>
                tablesDB.deleteRow({
                  databaseId: DATABASE_ID,
                  tableId: "onboarding_template_tasks",
                  rowId: (task as any).$id,
                })
              )
            );
          }
          await tablesDB.deleteRow({ databaseId: DATABASE_ID, tableId: "onboarding_templates", rowId: templateId });
          await invalidateCacheForTable("onboarding_templates");
          await invalidateCacheForTable("onboarding_template_tasks");
          setSelectedTemplate(null);
        } catch (err: any) { Alert.alert("Error", err?.message || "Operation failed."); }
      }},
    ]);
  };

  const renderTemplate = ({ item }: { item: any }) => (
    <Pressable
      onPress={() => { setSelectedTemplate(item); setShowEditor(true); }}
      style={({ pressed }) => ({ backgroundColor: surface, borderRadius: 16, padding: 16, marginBottom: 10, opacity: pressed ? 0.92 : 1 })}
    >
      <View className="flex-row items-center justify-between mb-2">
        <View className="flex-row items-center gap-2">
          <Text className="text-[16px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold" }}>{item.name}</Text>
          {item.is_active ? (
            <View style={{ backgroundColor: "rgba(34, 197, 94, 0.1)", borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 }}>
              <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 10, color: "#22C55E" }}>PUBLISHED</Text>
            </View>
          ) : (
            <View style={{ backgroundColor: "rgba(245, 158, 11, 0.1)", borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 }}>
              <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 10, color: "#F59E0B" }}>DRAFT</Text>
            </View>
          )}
        </View>
        {item.target_role_category !== "all" && (
          <View style={{ backgroundColor: "rgba(59, 130, 246, 0.1)", borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 }}>
            <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 10, color: "#3B82F6", textTransform: "capitalize" }}>{item.target_role_category}</Text>
          </View>
        )}
      </View>
      {item.description && <Text className="text-[13px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }} numberOfLines={2}>{item.description}</Text>}
      <Text className="text-[12px] text-muted-foreground mt-1" style={{ fontFamily: "Inter-Regular" }}>
        Used {item.used_count || 0} times · {item.duration_days || 30} day duration
      </Text>
    </Pressable>
  );

  const renderTask = ({ item }: { item: any }) => (
    <View style={{ backgroundColor: surface, borderRadius: 12, padding: 14, marginBottom: 8 }}>
      <View className="flex-row items-center justify-between mb-1">
        <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>{item.title}</Text>
        <View style={{ backgroundColor: "rgba(107, 114, 128, 0.1)", borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 }}>
          <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 10, color: muted, textTransform: "uppercase" }}>{item.phase}</Text>
        </View>
      </View>
      {item.description && <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>{item.description}</Text>}
      <View className="flex-row items-center gap-2 mt-2">
        <View style={{ backgroundColor: "rgba(255, 90, 31, 0.1)", borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 }}>
          <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 10, color: "#FF5A1F", textTransform: "capitalize" }}>{item.task_type || "manual"}</Text>
        </View>
        {item.is_required && <Text className="text-[11px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>Required</Text>}
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        {/* Header */}
        <View className="px-6 pt-4 pb-2 flex-row items-center justify-between">
          <BackButton onPress={() => router.back()} />
          <Text className="text-[18px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold" }}>Onboarding</Text>
          <View style={{ width: 40 }} />
        </View>

        {!showEditor ? (
          <>
            {/* Category filter */}
            <View className="px-6 mb-3">
              <FlatList
                horizontal
                data={ROLE_CATEGORIES}
                keyExtractor={(item) => item.id}
                showsHorizontalScrollIndicator={false}
                renderItem={({ item: cat }) => (
                  <Pressable
                    onPress={() => setFilterCategory(cat.id)}
                    style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12, backgroundColor: filterCategory === cat.id ? "#FF5A1F" : surface, borderWidth: 1.5, borderColor: filterCategory === cat.id ? "#FF5A1F" : border, marginRight: 8 }}
                  >
                    <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: filterCategory === cat.id ? "#FFFFFF" : foreground }}>{cat.label}</Text>
                  </Pressable>
                )}
              />
            </View>

            {/* Template list */}
            <View style={{ flex: 1, paddingHorizontal: 24 }}>
              <FlatList
                data={filteredTemplates || []}
                keyExtractor={(item: any) => item.$id}
                renderItem={renderTemplate}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 100 }}
                ListFooterComponent={<LoadMoreFooter hasMore={templatesHasMore} onLoadMore={templatesLoadMore} label="Load More Templates" />}
                ListEmptyComponent={
                  isLoading ? (
                    <View className="items-center py-12"><ActivityIndicator color="#FF5A1F" size="large" /></View>
                  ) : (
                    <View className="items-center py-12">
                      <StyledFeather name="clipboard" size={40} className="text-muted-foreground" />
                      <Text className="text-[14px] text-muted-foreground mt-3" style={{ fontFamily: "Inter-Regular" }}>No templates yet. Tap + to create one.</Text>
                    </View>
                  )
                }
              />
            </View>

            {/* FAB */}
            <Pressable
              onPress={() => setShowNewTemplate(true)}
              style={({ pressed }) => ({ position: "absolute", bottom: insets.bottom + 24, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: "#FF5A1F", alignItems: "center", justifyContent: "center", opacity: pressed ? 0.92 : 1, shadowColor: "#FF5A1F", shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 6 })}
            >
              <StyledFeather name="plus" size={24} color="#FFFFFF" />
            </Pressable>
          </>
        ) : (
          /* ─── Editor view ─── */
          <View style={{ flex: 1, paddingHorizontal: 24 }}>
            {/* Editor header */}
            <View className="flex-row items-center justify-between mb-3">
              <Pressable onPress={() => { setShowEditor(false); setSelectedTemplate(null); }} hitSlop={8}>
                <View className="flex-row items-center gap-2">
                  <StyledFeather name="arrow-left" size={20} className="text-muted-foreground" />
                  <Text className="text-[14px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>Back</Text>
                </View>
              </Pressable>
              <View className="flex-row items-center gap-3">
                {!selectedTemplate?.is_active && (
                  <Pressable onPress={() => handlePublish(selectedTemplate.$id)} hitSlop={8}>
                    <View className="flex-row items-center gap-1">
                      <StyledFeather name="upload" size={16} className="text-accent" />
                      <Text className="text-[13px] font-semibold text-accent" style={{ fontFamily: "Inter-SemiBold" }}>Publish</Text>
                    </View>
                  </Pressable>
                )}
                <Pressable onPress={() => handleDeleteTemplate(selectedTemplate.$id)} hitSlop={8}>
                  <StyledFeather name="trash-2" size={18} color="#EF4444" />
                </Pressable>
              </View>
            </View>

            {/* Template info */}
            <View style={{ backgroundColor: surface, borderRadius: 16, padding: 16, marginBottom: 12 }}>
              <Text className="text-[18px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold" }}>{selectedTemplate?.name}</Text>
              {selectedTemplate?.description && <Text className="text-[13px] text-muted-foreground mt-1" style={{ fontFamily: "Inter-Regular" }}>{selectedTemplate.description}</Text>}
              <View className="flex-row items-center gap-2 mt-2">
                {selectedTemplate?.target_role_category && (
                  <View style={{ backgroundColor: "rgba(59, 130, 246, 0.1)", borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 }}>
                    <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 10, color: "#3B82F6", textTransform: "capitalize" }}>{selectedTemplate.target_role_category}</Text>
                  </View>
                )}
                <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>{templateTasks?.length || 0} tasks</Text>
              </View>
            </View>

            {/* Tasks list */}
            <FlatList
              data={templateTasks || []}
              keyExtractor={(item: any) => item.$id}
              renderItem={renderTask}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 100 }}
            />
          </View>
        )}

        {/* New template modal */}
        <Modal visible={showNewTemplate} animationType="slide" transparent={true} onRequestClose={() => setShowNewTemplate(false)}>
          <View style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.5)" }}>
            <View style={{ backgroundColor: surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: insets.bottom + 20 }}>
              <View className="flex-row justify-between items-center mb-4">
                <Text className="text-[18px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold" }}>New Template</Text>
                <Pressable onPress={() => setShowNewTemplate(false)} hitSlop={8}><StyledFeather name="x" size={22} color={muted} /></Pressable>
              </View>
              <View className="gap-3">
                <View>
                  <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-1.5" style={{ fontFamily: "Inter-SemiBold" }}>Template Name</Text>
                  <TextInput value={editingName} onChangeText={setEditingName} placeholder="Engineering Onboarding" style={{ backgroundColor: background, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border }} placeholderTextColor="#C4C4BE" />
                </View>
                <View>
                  <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-1.5" style={{ fontFamily: "Inter-SemiBold" }}>Description</Text>
                  <TextInput value={editingDesc} onChangeText={setEditingDesc} placeholder="Onboarding flow for engineering hires" multiline style={{ backgroundColor: background, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border, minHeight: 60 }} placeholderTextColor="#C4C4BE" />
                </View>
                <View>
                  <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-1.5" style={{ fontFamily: "Inter-SemiBold" }}>Role Category</Text>
                  <FlatList
                    horizontal
                    data={ROLE_CATEGORIES.slice(1)}
                    keyExtractor={(item) => item.id}
                    showsHorizontalScrollIndicator={false}
                    renderItem={({ item: cat }) => (
                      <Pressable key={cat.id} onPress={() => setEditingCategory(cat.id)} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: editingCategory === cat.id ? "#FF5A1F" : background, borderWidth: 1.5, borderColor: editingCategory === cat.id ? "#FF5A1F" : border, marginRight: 8 }}>
                        <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: editingCategory === cat.id ? "#FFFFFF" : foreground }}>{cat.label}</Text>
                      </Pressable>
                    )}
                  />
                </View>
                <Pressable onPress={handleCreateTemplate} disabled={saving} style={({ pressed }) => ({ backgroundColor: "#0E0F0C", borderRadius: 14, paddingVertical: 14, alignItems: "center", opacity: pressed ? 0.92 : saving ? 0.5 : 1 })}>
                  {saving ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Text className="text-[15px] font-semibold text-white" style={{ fontFamily: "Inter-SemiBold" }}>Create Template</Text>}
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </View>
  );
}
