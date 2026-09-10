import React, { useState } from "react";
import { apiUrl } from "@/lib/api-url";
import { View, Text, Pressable, FlatList, TextInput, ActivityIndicator, Alert, Linking } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { BackButton } from "@/components/common/BackButton";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID, account } from "@/components/common/SessionProvider";
import { invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { ID, Permission, Role } from "react-native-appwrite";
import { teamAllRoles, teamAdminRoles, teamOwnerOnly, teamPermission } from "@/lib/appwrite-helpers";
import { File, Paths, EncodingType } from "expo-file-system";

const StyledFeather = withUniwind(Feather);

type Step = "select" | "upload" | "mapping" | "preview" | "importing" | "complete";

const TEMPLATE_HEADERS = ["full_name,email,phone,job_title,department,level,reports_to,employment_type,leave_type_id\n"];

export default function DataImportScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, profile } = useSession();
  const [foreground, muted, surface, border, accent] = useThemeColor(["foreground", "muted", "surface", "border", "accent"]);
  const [step, setStep] = useState<Step>("select");
  const [csvFile, setCsvFile] = useState<string | null>(null);
  const [csvData, setCsvData] = useState<any[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [sendInvitations, setSendInvitations] = useState(true);
  const [importProgress, setImportProgress] = useState(0);
  const [importResults, setImportResults] = useState<{ success: number; skipped: number; failed: number; errors: string[] }>({ success: 0, skipped: 0, failed: 0, errors: [] });

  const companyId = profile?.company_id || "";

  const handlePickFile = async () => {
    try {
      const pickedFileResult = await File.pickFileAsync({ mimeTypes: ["text/comma-separated-values", "text/csv", "application/vnd.ms-excel"] });
      if (pickedFileResult.canceled || !pickedFileResult.result) return;
      const pickedFile = pickedFileResult.result;
      setCsvFile(pickedFile.uri);

      // Read and parse CSV
      const content = await pickedFile.text();
      // Handle both Unix (\n) and Windows (\r\n) line endings
      const lines = content.split(/\r?\n/).filter((l: string) => l.trim());
      if (lines.length === 0) return;

      const csvHeaders = lines[0].split(",").map((h: string) => h.trim().toLowerCase().replace(/"/g, ""));
      setHeaders(csvHeaders);

      // Auto-map headers to Appwrite fields
      const fieldMap: Record<string, string> = {
        "full_name": "full_name", "name": "full_name", "employee_name": "full_name",
        "email": "email", "email_address": "email",
        "phone": "phone", "mobile": "phone",
        "job_title": "job_title", "title": "job_title", "position": "job_title",
        "department": "department_id", "dept": "department_id",
        "level": "level", "grade": "level",
        "reports_to": "reports_to", "manager": "reports_to",
        "employment_type": "employment_type", "type": "employment_type",
      };
      const autoMapping: Record<string, string> = {};
      csvHeaders.forEach((h: string) => { autoMapping[h] = fieldMap[h] || ""; });
      setMapping(autoMapping);

      // Parse rows (simple CSV — doesn't handle quoted commas)
      const rows = lines.slice(1, 501).map((line: string) => {
        const values = line.split(",").map((v: string) => v.trim().replace(/"/g, ""));
        const obj: any = {};
        csvHeaders.forEach((h: string, i: number) => { obj[h] = values[i] || ""; });
        return obj;
      });
      setCsvData(rows);
      setStep("mapping");
    } catch (err: any) { console.warn("Operation failed:", err?.message); }
  };

  const handleDownloadTemplate = () => {
    const csv = TEMPLATE_HEADERS.join("");
    try {
      const file = new File(Paths.cache, "keystone_import_template.csv");
      file.write(csv, { encoding: EncodingType.UTF8 });
      Linking.openURL(file.uri);
    } catch (err: any) { console.warn("Operation failed:", err?.message); }
  };

  const handleStartImport = async () => {
    setStep("importing");
    setImportProgress(0);

    // Build the rows payload for the bulk-import API endpoint. The endpoint
    // delegates to the Appwrite CF `bulkImportEmployees` which creates Appwrite
    // Auth accounts + team memberships + label syncs + users table rows +
    // users_sensitive rows in one batch. Per docs §3.0 this MUST be a CF —
    // each row needs 3 sequential SDK calls (account.create +
    // teams.createMembership + users.updateLabels) which exceeds Workers'
    // 30s limit even for small imports.
    const rows: any[] = csvData.map((row, i) => {
      const mapped: any = {};
      Object.entries(mapping).forEach(([csvHeader, appwriteField]) => {
        if (appwriteField && row[csvHeader]) {
          if (appwriteField === "level") mapped.level = parseInt(row[csvHeader]) || 0;
          else mapped[appwriteField] = row[csvHeader];
        }
      });
      return mapped;
    }).filter((r) => r.email && r.full_name);
    // Note: rows without email or full_name are silently filtered out.
    // The bulk-import API endpoint also validates and returns skipped count
    // with error messages, so the user will see how many were skipped.

    try {
      // Get a JWT to authenticate the API call
      const jwtRes = await account.createJWT();
      const response = await fetch(apiUrl("/api/employees/bulk-import"), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${jwtRes.jwt}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          companyId,
          rows,
          sendInvitations,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || data.error || `Bulk import failed (${response.status})`);
      }

      setImportProgress(100);
      setImportResults({
        success: data.success || 0,
        skipped: data.skipped || 0,
        failed: data.failed || 0,
        errors: data.errors || [],
      });
      await invalidateCacheForTable("users");
      setStep("complete");
    } catch (err: any) {
      setImportResults({
        success: 0,
        skipped: 0,
        failed: rows.length,
        errors: [err.message || "Bulk import failed"],
      });
      setStep("complete");
    }
  };

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        {/* Header */}
        <View className="px-6 pt-4 pb-2 flex-row items-center justify-between">
          <BackButton onPress={() => router.back()} />
          <Text className="text-[18px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold" }}>Import Employees</Text>
          <View style={{ width: 40 }} />
        </View>

        <View className="flex-1 px-6">
          {/* Step: Select */}
          {step === "select" && (
            <View className="flex-1 items-center justify-center gap-4">
              <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: "rgba(255, 90, 31, 0.1)", alignItems: "center", justifyContent: "center", marginBottom: 8 }}>
                <StyledFeather name="upload" size={32} color="#FF5A1F" />
              </View>
              <Text className="text-[20px] font-bold text-foreground text-center" style={{ fontFamily: "SpaceGrotesk-Bold" }}>Import from CSV</Text>
              <Text className="text-[14px] text-muted-foreground text-center" style={{ fontFamily: "Inter-Regular", lineHeight: 20 }}>
                Upload a CSV file with employee data.{"\n"}Max 500 rows per import.
              </Text>
              <Pressable onPress={handleDownloadTemplate} style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: 6, opacity: pressed ? 0.7 : 1 })}>
                <StyledFeather name="download" size={14} className="text-accent" />
                <Text className="text-[13px] font-semibold text-accent" style={{ fontFamily: "Inter-SemiBold" }}>Download template</Text>
              </Pressable>
              <Pressable onPress={handlePickFile} style={({ pressed }) => ({ backgroundColor: "#0E0F0C", borderRadius: 14, paddingVertical: 14, paddingHorizontal: 32, alignItems: "center", opacity: pressed ? 0.92 : 1 })}>
                <Text className="text-[15px] font-semibold text-white" style={{ fontFamily: "Inter-SemiBold" }}>Select CSV File</Text>
              </Pressable>
            </View>
          )}

          {/* Step: Mapping */}
          {step === "mapping" && (
            <View className="flex-1 gap-3">
              <Text className="text-[16px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold" }}>Map Columns</Text>
              <Text className="text-[13px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>Match your CSV columns to Keystone fields.</Text>

              <FlatList
                data={headers}
                keyExtractor={(item) => item}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 100 }}
                renderItem={({ item: csvHeader }) => (
                  <View style={{ backgroundColor: surface, borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: "row", alignItems: "center", gap: 12 }}>
                    <View style={{ flex: 1 }}>
                      <Text className="text-[11px] text-muted-foreground uppercase" style={{ fontFamily: "Inter-Regular" }}>CSV Column</Text>
                      <Text className="text-[14px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>{csvHeader}</Text>
                    </View>
                    <StyledFeather name="arrow-right" size={16} className="text-muted-foreground" />
                    <View style={{ flex: 1 }}>
                      <Text className="text-[11px] text-muted-foreground uppercase" style={{ fontFamily: "Inter-Regular" }}>Keystone Field</Text>
                      <TextInput
                        value={mapping[csvHeader] || ""}
                        onChangeText={(v) => setMapping(prev => ({ ...prev, [csvHeader]: v }))}
                        placeholder="—"
                        style={{ fontFamily: "Inter-Regular", fontSize: 14, color: foreground, padding: 0 }}
                        placeholderTextColor="#C4C4BE"
                      />
                    </View>
                  </View>
                )}
              />

              <Pressable onPress={() => setStep("preview")} style={({ pressed }) => ({ backgroundColor: "#0E0F0C", borderRadius: 14, paddingVertical: 14, alignItems: "center", opacity: pressed ? 0.92 : 1 })}>
                <Text className="text-[15px] font-semibold text-white" style={{ fontFamily: "Inter-SemiBold" }}>Preview Data</Text>
              </Pressable>
            </View>
          )}

          {/* Step: Preview */}
          {step === "preview" && (
            <View className="flex-1 gap-3">
              <Text className="text-[16px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold" }}>Preview ({csvData.length} rows)</Text>

              <FlatList
                data={csvData.slice(0, 10)}
                keyExtractor={(_, i) => i.toString()}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 100 }}
                renderItem={({ item, index }) => (
                  <View style={{ backgroundColor: surface, borderRadius: 12, padding: 14, marginBottom: 8 }}>
                    <Text className="text-[14px] font-semibold text-foreground mb-1" style={{ fontFamily: "Inter-SemiBold" }}>
                      {index + 1}. {item[Object.keys(item)[0]] || `Row ${index + 1}`}
                    </Text>
                    {Object.entries(item).slice(0, 4).map(([key, val]) => (
                      <Text key={key} className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>{key}: {String(val)}</Text>
                    ))}
                  </View>
                )}
                ListFooterComponent={csvData.length > 10 ? <Text className="text-[12px] text-muted-foreground text-center py-4" style={{ fontFamily: "Inter-Regular" }}>... and {csvData.length - 10} more rows</Text> : null}
              />

              <Pressable onPress={() => setSendInvitations(s => !s)} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <View style={{ width: 20, height: 20, borderRadius: 6, borderWidth: 2, borderColor: sendInvitations ? "#FF5A1F" : border, alignItems: "center", justifyContent: "center" }}>
                  {sendInvitations && <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: "#FF5A1F" }} />}
                </View>
                <Text className="text-[14px] text-foreground" style={{ fontFamily: "Inter-Regular" }}>Send invitation emails</Text>
              </Pressable>

              <Pressable onPress={handleStartImport} style={({ pressed }) => ({ backgroundColor: "#0E0F0C", borderRadius: 14, paddingVertical: 14, alignItems: "center", opacity: pressed ? 0.92 : 1 })}>
                <Text className="text-[15px] font-semibold text-white" style={{ fontFamily: "Inter-SemiBold" }}>Start Import ({csvData.length} employees)</Text>
              </Pressable>
            </View>
          )}

          {/* Step: Importing */}
          {step === "importing" && (
            <View className="flex-1 items-center justify-center gap-4">
              <ActivityIndicator color="#FF5A1F" size="large" />
              <Text className="text-[16px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold" }}>Importing... {importProgress}%</Text>
              <View style={{ width: "80%", height: 6, backgroundColor: surface, borderRadius: 3, overflow: "hidden" }}>
                <View style={{ width: `${importProgress}%`, height: 6, backgroundColor: "#FF5A1F" }} />
              </View>
            </View>
          )}

          {/* Step: Complete */}
          {step === "complete" && (
            <View className="flex-1 items-center justify-center gap-4">
              <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: "#22C55E", alignItems: "center", justifyContent: "center", marginBottom: 8 }}>
                <StyledFeather name="check" size={36} color="#FFFFFF" />
              </View>
              <Text className="text-[20px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold" }}>Import Complete</Text>
              <View style={{ backgroundColor: surface, borderRadius: 16, padding: 20, width: "100%", gap: 8 }}>
                <View className="flex-row justify-between"><Text className="text-[14px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>Imported</Text><Text className="text-[16px] font-bold text-green-500" style={{ fontFamily: "SpaceGrotesk-Bold" }}>{importResults.success}</Text></View>
                <View className="flex-row justify-between"><Text className="text-[14px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>Skipped</Text><Text className="text-[16px] font-bold text-yellow-500" style={{ fontFamily: "SpaceGrotesk-Bold" }}>{importResults.skipped}</Text></View>
                <View className="flex-row justify-between"><Text className="text-[14px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }}>Failed</Text><Text className="text-[16px] font-bold text-red-500" style={{ fontFamily: "SpaceGrotesk-Bold" }}>{importResults.failed}</Text></View>
              </View>
              {importResults.errors.length > 0 && (
                <View style={{ maxHeight: 150, width: "100%" }}>
                  <FlatList data={importResults.errors} keyExtractor={(_, i) => i.toString()} renderItem={({ item }) => <Text className="text-[11px] text-red-400" style={{ fontFamily: "Inter-Regular" }}>• {item}</Text>} />
                </View>
              )}
              <Pressable onPress={() => router.replace("/(admin-tabs)/employees")} style={({ pressed }) => ({ backgroundColor: "#0E0F0C", borderRadius: 14, paddingVertical: 14, paddingHorizontal: 32, alignItems: "center", opacity: pressed ? 0.92 : 1 })}>
                <Text className="text-[15px] font-semibold text-white" style={{ fontFamily: "Inter-SemiBold" }}>View Employees</Text>
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}
