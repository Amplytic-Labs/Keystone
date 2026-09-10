import React, { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { View, Text, Pressable, ScrollView, TextInput, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { BackButton } from "@/components/common/BackButton";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { ID, Permission, Role, Query } from "react-native-appwrite";
import { teamAllRoles, teamAdminRoles, teamOwnerOnly, teamPermission } from "@/lib/appwrite-helpers";
import * as Notifications from "expo-notifications";

const StyledFeather = withUniwind(Feather);

const TOTAL_STEPS = 6;
const START_STEP = 3; // Steps 1-2 done in company-register, this wizard starts at 3

const WIZARD_STORAGE_KEY = "keystone_wizard_step";

const INDUSTRIES = ["technology", "healthcare", "finance", "education", "retail", "manufacturing", "consulting", "other"];

const FEATURE_CATALOG = [
  { id: "wellness", name: "Wellness", category: "employee", description: "Mood check-ins, challenges, resources", defaultBySize: { "1-10": false, "11-50": true, "51-200": true, "200+": true } },
  { id: "recognition", name: "Recognition", category: "employee", description: "Peer kudos, badges, leaderboard", defaultBySize: { "1-10": false, "11-50": true, "51-200": true, "200+": true } },
  { id: "recruitment", name: "Recruitment", category: "hr", description: "Candidate pipeline, stages", defaultBySize: { "1-10": false, "11-50": true, "51-200": true, "200+": true } },
  { id: "onboarding", name: "Onboarding", category: "hr", description: "Templates, task tracking", defaultBySize: { "1-10": false, "11-50": true, "51-200": true, "200+": true } },
  { id: "performance", name: "Performance", category: "hr", description: "Review cycles, 360 reviews", defaultBySize: { "1-10": false, "11-50": true, "51-200": true, "200+": true } },
  { id: "training", name: "Training", category: "hr", description: "Course catalog, assignments", defaultBySize: { "1-10": false, "11-50": true, "51-200": true, "200+": true } },
  { id: "assets", name: "Assets", category: "hr", description: "Equipment tracking, assignments", defaultBySize: { "1-10": false, "11-50": false, "51-200": true, "200+": true } },
  { id: "reports", name: "Reports", category: "hr", description: "HR analytics, exports", defaultBySize: { "1-10": false, "11-50": true, "51-200": true, "200+": true } },
  { id: "expenses", name: "Expenses", category: "advanced", description: "Claims, approvals, receipts", defaultBySize: { "1-10": false, "11-50": false, "51-200": true, "200+": true } },
  { id: "travel", name: "Travel", category: "advanced", description: "Trip requests, bookings", defaultBySize: { "1-10": false, "11-50": false, "51-200": true, "200+": true } },
  { id: "shifts", name: "Shifts", category: "advanced", description: "Shift scheduling", defaultBySize: { "1-10": false, "11-50": false, "51-200": true, "200+": true } },
  { id: "surveys", name: "Surveys", category: "advanced", description: "Pulse surveys, polls", defaultBySize: { "1-10": false, "11-50": false, "51-200": true, "200+": true } },
  { id: "helpdesk", name: "Helpdesk", category: "advanced", description: "Support tickets", defaultBySize: { "1-10": false, "11-50": false, "51-200": true, "200+": true } },
  { id: "goals_okr", name: "Goals & OKR", category: "advanced", description: "Goal tracking, key results", defaultBySize: { "1-10": false, "11-50": false, "51-200": true, "200+": true } },
  { id: "benefits", name: "Benefits", category: "advanced", description: "Enrollment, plans", defaultBySize: { "1-10": false, "11-50": false, "51-200": true, "200+": true } },
  { id: "org_chart", name: "Org Chart", category: "advanced", description: "Company hierarchy", defaultBySize: { "1-10": false, "11-50": false, "51-200": true, "200+": true } },
  { id: "offboarding", name: "Offboarding", category: "advanced", description: "Pipeline, asset return", defaultBySize: { "1-10": false, "11-50": false, "51-200": true, "200+": true } },
  { id: "advanced_analytics", name: "Advanced Analytics", category: "advanced", description: "Engagement, diversity, heatmaps", defaultBySize: { "1-10": false, "11-50": false, "51-200": false, "200+": true } },
];

const ALL_LEVELS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const LEVEL_LABELS = ["Intern", "Junior", "Mid", "Senior", "Lead", "Manager", "Sr Manager", "Director", "Sr Director", "VP", "C-Level", "CEO"];
const DEFAULT_LEVELS_BY_SIZE: Record<string, number[]> = {
  "1-10": [0, 3, 5, 11],
  "11-50": [0, 2, 3, 4, 5, 7, 11],
  "51-200": [0, 1, 2, 3, 4, 5, 6, 7, 9, 11],
  "200+": ALL_LEVELS,
};

const DEFAULT_APPROVAL_POLICY = {
  "1-10": { leave_approvers: "direct_manager,owner", expense_approvers: "owner", expense_threshold: 0, document_verifiers: "owner" },
  "11-50": { leave_approvers: "direct_manager,hr,owner", expense_approvers: "direct_manager,hr,owner", expense_threshold: 10000, document_verifiers: "hr,owner" },
  "51-200": { leave_approvers: "direct_manager,hr", expense_approvers: "direct_manager,hr", expense_threshold: 50000, document_verifiers: "hr,administrator,owner" },
  "200+": { leave_approvers: "direct_manager,hr", expense_approvers: "direct_manager,hr", expense_threshold: 100000, document_verifiers: "hr,administrator,owner" },
};

export default function CompanySetupScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, profile, company, refresh } = useSession();
  const [foreground, muted, surface, border, accent, background] = useThemeColor(["foreground", "muted", "surface", "border", "accent", "background"]);

  // Resume from saved step
  const [currentStep, setCurrentStep] = useState(START_STEP);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Step 3: Departments
  const [departments, setDepartments] = useState<{ name: string; color: string }[]>([]);
  const [newDeptName, setNewDeptName] = useState("");

  // Step 4: Pay schedule
  const [payFrequency, setPayFrequency] = useState<"weekly" | "bi_weekly" | "semi_monthly" | "monthly">("monthly");
  const [currency, setCurrency] = useState("USD");
  const [firstPayDate, setFirstPayDate] = useState("");
  const [setupPayscaleLater, setSetupPayscaleLater] = useState(false);

  // Step 5: Employee import
  const [importMethod, setImportMethod] = useState<"csv" | "manual" | "skip" | null>(null);

  // Step 5.5: Feature selection
  const [enabledFeatures, setEnabledFeatures] = useState<string[]>([]);
  const [enabledLevels, setEnabledLevels] = useState<number[]>([]);

  // Step 5.6: Approval policy
  const [leaveApprovers, setLeaveApprovers] = useState("direct_manager,owner");
  const [expenseApprovers, setExpenseApprovers] = useState("owner");
  const [expenseThreshold, setExpenseThreshold] = useState(0);
  const [documentVerifiers, setDocumentVerifiers] = useState("owner");

  const companyId = company?.$id || profile?.company_id || "";
  const companySize = company?.name ? (company as any).size || "1-10" : "1-10";

  // ─── Load saved step from local storage ──────────────────
  useEffect(() => {
    async function loadSavedStep() {
    // Check if setup is already complete
    if (company?.setup_status === "complete") {
      router.replace("/(admin-tabs)");
      return;
    }

    // Load saved step
    try {
      const saved = await AsyncStorage.getItem(WIZARD_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.step >= START_STEP && parsed.step <= TOTAL_STEPS) {
          setCurrentStep(parsed.step);
          if (parsed.departments) setDepartments(parsed.departments);
          if (parsed.payFrequency) setPayFrequency(parsed.payFrequency);
          if (parsed.currency) setCurrency(parsed.currency);
          if (parsed.firstPayDate) setFirstPayDate(parsed.firstPayDate);
          if (parsed.enabledFeatures) setEnabledFeatures(parsed.enabledFeatures);
          if (parsed.enabledLevels) setEnabledLevels(parsed.enabledLevels);
        }
      } else {
        // Initialize defaults based on company size
        const defaults = DEFAULT_LEVELS_BY_SIZE[companySize] || DEFAULT_LEVELS_BY_SIZE["1-10"];
        setEnabledLevels(defaults);
        const defaultFeatures = FEATURE_CATALOG.filter(f => f.defaultBySize[companySize as keyof typeof f.defaultBySize]).map(f => f.id);
        setEnabledFeatures(defaultFeatures);
        const defaultPolicy = DEFAULT_APPROVAL_POLICY[companySize as keyof typeof DEFAULT_APPROVAL_POLICY] || DEFAULT_APPROVAL_POLICY["1-10"];
        setLeaveApprovers(defaultPolicy.leave_approvers);
        setExpenseApprovers(defaultPolicy.expense_approvers);
        setExpenseThreshold(defaultPolicy.expense_threshold);
        setDocumentVerifiers(defaultPolicy.document_verifiers);
      }
    } catch {}
    }
    loadSavedStep();
  }, [company, router]);

  // ─── Save step to local storage ──────────────────────────
  const saveStep = async (step: number) => {
    try {
      await AsyncStorage.setItem(WIZARD_STORAGE_KEY, JSON.stringify({
        step,
        departments,
        payFrequency,
        currency,
        firstPayDate,
        enabledFeatures,
        enabledLevels,
      }));
    } catch {}
  };

  // ─── Step 3: Save departments ────────────────────────────
  const saveDepartments = async () => {
    if (departments.length === 0) return;
    setSaving(true);
    try {
      // Create all departments in PARALLEL.
      // react-native-appwrite doesn't have createRows batch — use Promise.all
      // for N× speedup vs sequential loop. Same write quota cost.
      await Promise.all(
        departments.map((dept) =>
          tablesDB.createRow({
            databaseId: DATABASE_ID, tableId: "departments", rowId: ID.unique(),
            data: {
              company_id: companyId,
              name: dept.name,
              color: dept.color,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            permissions: [
              Permission.read(Role.team(companyId)),
              ...teamPermission("update", companyId, teamAdminRoles()),
              ...teamPermission("delete", companyId, teamOwnerOnly()),
            ],
          })
        )
      );
      await invalidateCacheForTable("departments");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // ─── Step 4: Save payscale config ────────────────────────
  const savePayscaleConfig = async () => {
    setSaving(true);
    try {
      await tablesDB.createRow({
        databaseId: DATABASE_ID, tableId: "payscale_config", rowId: ID.unique(),
        data: {
          company_id: companyId,
          pay_frequency: payFrequency,
          currency: currency,
          first_pay_date: firstPayDate,
          setup_payscale_later: setupPayscaleLater,
          auto_approval_threshold: 0,
          created_at: new Date().toISOString(),
        },
        permissions: [
          Permission.read(Role.team(companyId)),
          ...teamPermission("update", companyId, teamAdminRoles()),
          ...teamPermission("delete", companyId, teamOwnerOnly()),
        ],
      });
      await invalidateCacheForTable("payscale_config");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // ─── Step 5.5: Save company preferences ─────────────────
  const saveCompanyPreferences = async () => {
    setSaving(true);
    try {
      await tablesDB.createRow({
        databaseId: DATABASE_ID, tableId: "company_preferences", rowId: ID.unique(),
        data: {
          company_id: companyId,
          enabled_features: JSON.stringify(enabledFeatures),
          enabled_levels: JSON.stringify(enabledLevels),
          auto_approve_expense_threshold: 0,
          late_grace_period_minutes: 10,
          level_labels: JSON.stringify(["Intern", "Junior", "Mid", "Senior", "Lead", "Manager", "Sr Manager", "Director", "Sr Director", "VP", "C-Level", "CEO"]),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        permissions: [
          Permission.read(Role.team(companyId)),
          ...teamPermission("update", companyId, teamOwnerOnly()),
          ...teamPermission("delete", companyId, teamOwnerOnly()),
        ],
      });
      await invalidateCacheForTable("company_preferences");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // ─── Step 5.6: Save approval policy ─────────────────────
  const saveApprovalPolicy = async () => {
    setSaving(true);
    try {
      await tablesDB.createRow({
        databaseId: DATABASE_ID, tableId: "company_approval_policies", rowId: ID.unique(),
        data: {
          company_id: companyId,
          leave_approvers: leaveApprovers,
          expense_approvers: expenseApprovers,
          expense_auto_approve_threshold_cents: expenseThreshold,
          document_verifiers: documentVerifiers,
          offboarding_initiators: "hr,administrator,owner",
          offboarding_finalizers: "administrator,owner",
          created_at: new Date().toISOString(),
        },
        permissions: [
          Permission.read(Role.team(companyId)),
          ...teamPermission("update", companyId, teamOwnerOnly()),
          ...teamPermission("delete", companyId, teamOwnerOnly()),
        ],
      });
      await invalidateCacheForTable("company_approval_policies");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // ─── Step 6: Complete setup ──────────────────────────────
  const completeSetup = async () => {
    setSaving(true);
    try {
      await tablesDB.updateRow({
        databaseId: DATABASE_ID, tableId: "companies", rowId: companyId,
        data: {
          setup_status: "complete",
          setup_completed_at: new Date().toISOString(),
        },
      });
      await invalidateCacheForTable("companies");

      // Clear saved wizard state
      try { await AsyncStorage.removeItem(WIZARD_STORAGE_KEY); } catch {}

      // Refresh session to pick up the new state
      await refresh();

      // Navigate to admin dashboard
      router.replace("/(admin-tabs)");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // ─── Navigation ──────────────────────────────────────────
  const goNext = async () => {
    setError(null);
    if (currentStep === 3) {
      await saveDepartments();
    } else if (currentStep === 4) {
      await savePayscaleConfig();
    } else if (currentStep === 5.5) {
      await saveCompanyPreferences();
    } else if (currentStep === 5.6) {
      await saveApprovalPolicy();
    }

    const nextStep = currentStep === 5 ? 5.5 : currentStep === 5.5 ? 5.6 : currentStep === 5.6 ? 6 : Math.floor(currentStep) + 1;
    saveStep(nextStep);
    setCurrentStep(nextStep);
  };

  const goBack = () => {
    if (currentStep <= START_STEP) {
      router.back();
      return;
    }
    const prevStep = currentStep === 5.5 ? 5 : currentStep === 5.6 ? 5.5 : currentStep === 6 ? 5.6 : Math.floor(currentStep) - 1;
    setCurrentStep(prevStep);
  };

  const canSkip = currentStep >= 3 && currentStep <= 5.6;
  const canProceed = (() => {
    if (currentStep === 3) return departments.length >= 1 || true; // Can skip — defaults applied
    if (currentStep === 4) return !!payFrequency || true; // Can skip
    if (currentStep === 5) return importMethod !== null || true; // Can skip
    return true;
  })();

  const stepLabel = currentStep === 5.5 ? "5.5" : currentStep === 5.6 ? "5.6" : String(currentStep);
  const stepTitle = currentStep === 3 ? "Departments" : currentStep === 4 ? "Pay Schedule" : currentStep === 5 ? "Employees" : currentStep === 5.5 ? "Features" : currentStep === 5.6 ? "Approval Policy" : "Complete";

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        {/* Progress bar */}
        <View className="px-6 pt-4">
          <View style={{ height: 4, backgroundColor: surface, borderRadius: 2, overflow: "hidden" }}>
            <View style={{ height: 4, width: `${(currentStep / TOTAL_STEPS) * 100}%`, backgroundColor: "#FF5A1F", borderRadius: 2 }} />
          </View>
          <Text className="text-[12px] text-muted-foreground mt-2" style={{ fontFamily: "Inter-Regular" }}>
            Step {stepLabel} of {TOTAL_STEPS}
          </Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingTop: 16 }}>
          {/* Back button */}
          {currentStep > START_STEP && (
            <View className="mb-4">
              <BackButton onPress={goBack} />
            </View>
          )}

          <Text className="text-[26px] font-bold text-foreground mb-2" style={{ fontFamily: "SpaceGrotesk-Bold", letterSpacing: -0.5 }}>
            {stepTitle}
          </Text>

          {error && (
            <View style={{ backgroundColor: "rgba(239, 68, 68, 0.1)", borderRadius: 12, padding: 12, marginBottom: 16 }}>
              <Text className="text-[13px] text-red-500" style={{ fontFamily: "Inter-Regular" }}>{error}</Text>
            </View>
          )}

          {/* ─── Step 3: Departments ─────────────────────────── */}
          {currentStep === 3 && (
            <View className="gap-3">
              <Text className="text-[14px] text-muted-foreground" style={{ fontFamily: "Inter-Regular", lineHeight: 20 }}>
                Create departments for your company. You can skip this and configure later.
              </Text>

              {departments.map((dept, i) => (
                <View key={i} style={{ backgroundColor: surface, borderRadius: 12, padding: 14, flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <View style={{ width: 24, height: 24, borderRadius: 6, backgroundColor: dept.color }} />
                  <Text className="flex-1 text-[14px] text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>{dept.name}</Text>
                  <Pressable onPress={() => setDepartments(prev => prev.filter((_, idx) => idx !== i))} hitSlop={8}>
                    <StyledFeather name="trash-2" size={16} color="#EF4444" />
                  </Pressable>
                </View>
              ))}

              <View style={{ flexDirection: "row", gap: 8 }}>
                <TextInput
                  value={newDeptName}
                  onChangeText={setNewDeptName}
                  placeholder="Department name"
                  style={{ flex: 1, backgroundColor: surface, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border }}
                  placeholderTextColor="#C4C4BE"
                />
                <Pressable
                  onPress={() => {
                    if (newDeptName.trim()) {
                      const colors = ["#FF5A1F", "#3B82F6", "#22C55E", "#8B5CF6", "#EC4899", "#F59E0B"];
                      setDepartments(prev => [...prev, { name: newDeptName.trim(), color: colors[prev.length % colors.length] }]);
                      setNewDeptName("");
                    }
                  }}
                  style={({ pressed }) => ({ backgroundColor: "#0E0F0C", borderRadius: 12, paddingHorizontal: 16, alignItems: "center", justifyContent: "center", opacity: pressed ? 0.92 : 1 })}
                >
                  <StyledFeather name="plus" size={20} color="#FFFFFF" />
                </Pressable>
              </View>
            </View>
          )}

          {/* ─── Step 4: Pay Schedule ────────────────────────── */}
          {currentStep === 4 && (
            <View className="gap-4">
              <Text className="text-[14px] text-muted-foreground" style={{ fontFamily: "Inter-Regular", lineHeight: 20 }}>
                Configure how often employees get paid. You can skip this and configure later.
              </Text>

              <View>
                <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-2" style={{ fontFamily: "Inter-SemiBold" }}>Pay Frequency</Text>
                <View className="flex-row flex-wrap gap-2">
                  {(["weekly", "bi_weekly", "semi_monthly", "monthly"] as const).map(freq => (
                    <Pressable key={freq} onPress={() => setPayFrequency(freq)} style={{ paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, backgroundColor: payFrequency === freq ? "#FF5A1F" : surface, borderWidth: 1.5, borderColor: payFrequency === freq ? "#FF5A1F" : border }}>
                      <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: payFrequency === freq ? "#FFFFFF" : foreground, textTransform: "capitalize" }}>{freq.replace("_", " ")}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <View>
                <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-2" style={{ fontFamily: "Inter-SemiBold" }}>Default Currency</Text>
                <TextInput value={currency} onChangeText={setCurrency} placeholder="USD" maxLength={3} style={{ backgroundColor: surface, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border, textTransform: "uppercase" }} placeholderTextColor="#C4C4BE" />
              </View>

              <View>
                <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-2" style={{ fontFamily: "Inter-SemiBold" }}>First Pay Date</Text>
                <TextInput value={firstPayDate} onChangeText={setFirstPayDate} placeholder="YYYY-MM-DD" style={{ backgroundColor: surface, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border }} placeholderTextColor="#C4C4BE" />
              </View>

              <Pressable onPress={() => setSetupPayscaleLater(s => !s)} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <View style={{ width: 20, height: 20, borderRadius: 6, borderWidth: 2, borderColor: setupPayscaleLater ? "#FF5A1F" : border, alignItems: "center", justifyContent: "center" }}>
                  {setupPayscaleLater && <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: "#FF5A1F" }} />}
                </View>
                <Text className="text-[14px] text-foreground" style={{ fontFamily: "Inter-Regular" }}>Set up payscale later</Text>
              </Pressable>
            </View>
          )}

          {/* ─── Step 5: Employee Import ────────────────────── */}
          {currentStep === 5 && (
            <View className="gap-3">
              <Text className="text-[14px] text-muted-foreground" style={{ fontFamily: "Inter-Regular", lineHeight: 20 }}>
                How do you want to add your employees? You can skip this and invite them later.
              </Text>

              {[
                { id: "csv" as const, icon: "upload", title: "Import from CSV", desc: "Upload a CSV file with employee data" },
                { id: "manual" as const, icon: "user-plus", title: "Invite manually later", desc: "Invite employees one by one from the dashboard" },
                { id: "skip" as const, icon: "skip-forward", title: "Skip for now", desc: "I'll do this later" },
              ].map(option => (
                <Pressable key={option.id} onPress={() => setImportMethod(option.id)} style={({ pressed }) => ({ backgroundColor: surface, borderRadius: 16, padding: 16, flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 1.5, borderColor: importMethod === option.id ? "#FF5A1F" : border, opacity: pressed ? 0.92 : 1 })}>
                  <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: importMethod === option.id ? "rgba(255, 90, 31, 0.1)" : surface, alignItems: "center", justifyContent: "center" }}>
                    <StyledFeather name={option.icon as any} size={18} className={importMethod === option.id ? "text-accent" : "text-muted-foreground"} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-[15px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>{option.title}</Text>
                    <Text className="text-[13px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>{option.desc}</Text>
                  </View>
                  {importMethod === option.id && <StyledFeather name="check-circle" size={20} className="text-accent" />}
                </Pressable>
              ))}
            </View>
          )}

          {/* ─── Step 5.5: Feature Selection ────────────────── */}
          {currentStep === 5.5 && (
            <View className="gap-3">
              <Text className="text-[14px] text-muted-foreground" style={{ fontFamily: "Inter-Regular", lineHeight: 20 }}>
                Choose which features your team needs. You can change this later from Company Settings.
              </Text>

              <Pressable onPress={() => {
                const defaults = FEATURE_CATALOG.filter(f => f.defaultBySize[companySize as keyof typeof f.defaultBySize]).map(f => f.id);
                setEnabledFeatures(defaults);
                setEnabledLevels(DEFAULT_LEVELS_BY_SIZE[companySize as keyof typeof DEFAULT_LEVELS_BY_SIZE] || DEFAULT_LEVELS_BY_SIZE["1-10"]);
              }} style={({ pressed }) => ({ backgroundColor: surface, borderRadius: 12, padding: 12, alignItems: "center", opacity: pressed ? 0.92 : 1 })}>
                <Text className="text-[13px] font-semibold text-accent" style={{ fontFamily: "Inter-SemiBold" }}>Use recommended defaults</Text>
              </Pressable>

              {["employee", "hr", "advanced"].map(category => {
                const features = FEATURE_CATALOG.filter(f => f.category === category);
                if (features.length === 0) return null;
                return (
                  <View key={category}>
                    <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.6px] mt-3 mb-2" style={{ fontFamily: "Inter-SemiBold" }}>
                      {category === "employee" ? "Employee Self-Service" : category === "hr" ? "HR Tools" : "Advanced Features"}
                    </Text>
                    {features.map(feature => (
                      <Pressable key={feature.id} onPress={() => {
                        setEnabledFeatures(prev => prev.includes(feature.id) ? prev.filter(f => f !== feature.id) : [...prev, feature.id]);
                      }} style={({ pressed }) => ({ backgroundColor: surface, borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 1.5, borderColor: enabledFeatures.includes(feature.id) ? "#FF5A1F" : border, opacity: pressed ? 0.92 : 1 })}>
                        <View style={{ width: 20, height: 20, borderRadius: 6, borderWidth: 2, borderColor: enabledFeatures.includes(feature.id) ? "#FF5A1F" : border, alignItems: "center", justifyContent: "center" }}>
                          {enabledFeatures.includes(feature.id) && <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: "#FF5A1F" }} />}
                        </View>
                        <View className="flex-1">
                          <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>{feature.name}</Text>
                          <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>{feature.description}</Text>
                        </View>
                      </Pressable>
                    ))}
                  </View>
                );
              })}

              {/* Level hierarchy */}
              <View className="mt-3">
                <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.6px] mb-2" style={{ fontFamily: "Inter-SemiBold" }}>Level Hierarchy</Text>
                <View className="flex-row flex-wrap gap-2">
                  {ALL_LEVELS.map(level => (
                    <Pressable key={level} onPress={() => {
                      setEnabledLevels(prev => prev.includes(level) ? prev.filter(l => l !== level) : [...prev, level].sort((a, b) => a - b));
                    }} style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: enabledLevels.includes(level) ? "#FF5A1F" : surface, borderWidth: 1.5, borderColor: enabledLevels.includes(level) ? "#FF5A1F" : border }}>
                      <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 10, color: enabledLevels.includes(level) ? "#FFFFFF" : foreground }}>L{level}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>
          )}

          {/* ─── Step 5.6: Approval Policy ─────────────────── */}
          {currentStep === 5.6 && (
            <View className="gap-4">
              <Text className="text-[14px] text-muted-foreground" style={{ fontFamily: "Inter-Regular", lineHeight: 20 }}>
                Configure who can approve what. Defaults are based on your company size. You can change this later.
              </Text>

              <View>
                <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-2" style={{ fontFamily: "Inter-SemiBold" }}>Leave Approvers</Text>
                <TextInput value={leaveApprovers} onChangeText={setLeaveApprovers} style={{ backgroundColor: surface, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border }} placeholder="direct_manager,hr,owner" />
              </View>

              <View>
                <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-2" style={{ fontFamily: "Inter-SemiBold" }}>Expense Approvers</Text>
                <TextInput value={expenseApprovers} onChangeText={setExpenseApprovers} style={{ backgroundColor: surface, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border }} placeholder="direct_manager,hr,owner" />
              </View>

              <View>
                <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-2" style={{ fontFamily: "Inter-SemiBold" }}>Expense Auto-Approve Threshold (cents)</Text>
                <TextInput value={String(expenseThreshold)} onChangeText={(v) => setExpenseThreshold(parseInt(v) || 0)} keyboardType="numeric" style={{ backgroundColor: surface, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border }} placeholder="0" />
              </View>

              <View>
                <Text className="text-[12px] font-semibold text-muted-foreground uppercase tracking-[0.5px] mb-2" style={{ fontFamily: "Inter-SemiBold" }}>Document Verifiers</Text>
                <TextInput value={documentVerifiers} onChangeText={setDocumentVerifiers} style={{ backgroundColor: surface, borderRadius: 12, padding: 12, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, borderWidth: 1.5, borderColor: border }} placeholder="hr,owner" />
              </View>
            </View>
          )}

          {/* ─── Step 6: Complete ─────────────────────────── */}
          {currentStep === 6 && (
            <View className="items-center py-8">
              <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: "#22C55E", alignItems: "center", justifyContent: "center", marginBottom: 24 }}>
                <StyledFeather name="check" size={36} color="#FFFFFF" />
              </View>
              <Text className="text-[24px] font-bold text-foreground mb-2" style={{ fontFamily: "SpaceGrotesk-Bold" }}>
                Setup Complete!
              </Text>
              <Text className="text-[14px] text-muted-foreground text-center" style={{ fontFamily: "Inter-Regular", lineHeight: 20 }}>
                Your company is ready.{"\n"}You can change any of these settings later from Company Settings.
              </Text>
            </View>
          )}

          <View style={{ flex: 1 }} />
        </ScrollView>

        {/* ─── Navigation buttons ───────────────────────────── */}
        <View className="px-6 pb-4 flex-row gap-3">
          {canSkip && currentStep < 6 && (
            <Pressable
              onPress={() => { const next = currentStep === 5 ? 5.5 : currentStep === 5.5 ? 5.6 : currentStep === 5.6 ? 6 : Math.floor(currentStep) + 1; saveStep(next); setCurrentStep(next); }}
              style={({ pressed }) => ({ backgroundColor: surface, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 20, alignItems: "center", justifyContent: "center", opacity: pressed ? 0.92 : 1 })}
            >
              <Text className="text-[14px] font-semibold text-muted-foreground" style={{ fontFamily: "Inter-SemiBold" }}>Skip</Text>
            </Pressable>
          )}
          {currentStep > START_STEP && (
            <Pressable onPress={goBack} style={({ pressed }) => ({ backgroundColor: surface, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 20, alignItems: "center", justifyContent: "center", opacity: pressed ? 0.92 : 1 })}>
              <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>Back</Text>
            </Pressable>
          )}
          <Pressable
            onPress={currentStep === 6 ? completeSetup : goNext}
            disabled={saving || !canProceed}
            style={({ pressed }) => ({ flex: 1, backgroundColor: "#0E0F0C", borderRadius: 14, paddingVertical: 14, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8, opacity: pressed ? 0.92 : saving || !canProceed ? 0.5 : 1 })}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <>
                <Text className="text-[15px] font-semibold text-white" style={{ fontFamily: "Inter-SemiBold" }}>
                  {currentStep === 6 ? "Go to Dashboard" : "Continue"}
                </Text>
                {currentStep !== 6 && <StyledFeather name="arrow-right" size={18} color="#FFFFFF" />}
              </>
            )}
          </Pressable>
        </View>
      </View>
    </View>
  );
}
