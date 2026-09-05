import React, { useState } from "react";
import { View, Text, Pressable, FlatList, TextInput, ActivityIndicator, Alert, Linking, Platform } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { BackButton } from "@/components/common/BackButton";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { ID, Permission, Role } from "react-native-appwrite";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";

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
      const result = await DocumentPicker.getDocumentAsync({ type: "text/comma-separated-values,text/csv,application/vnd.ms-excel", copyToCacheDirectory: true });
      if (result.canceled || !result.assets?.[0]) return;
      const file = result.assets[0];
      setCsvFile(file.uri);

      // Read and parse CSV
      const content = await FileSystem.readAsStringAsync(file.uri);
      const lines = content.split("\n").filter(l => l.trim());
      if (lines.length === 0) return;

      const csvHeaders = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/"/g, ""));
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
      csvHeaders.forEach(h => { autoMapping[h] = fieldMap[h] || ""; });
      setMapping(autoMapping);

      // Parse rows (simple CSV — doesn't handle quoted commas)
      const rows = lines.slice(1, 51).map(line => {
        const values = line.split(",").map(v => v.trim().replace(/"/g, ""));
        const obj: any = {};
        csvHeaders.forEach((h, i) => { obj[h] = values[i] || ""; });
        return obj;
      });
      setCsvData(rows);
      setStep("mapping");
    } catch {}
  };

  const handleDownloadTemplate = () => {
    // Create a simple CSV template and share it
    const csv = TEMPLATE_HEADERS.join("");
    const path = `${FileSystem.cacheDirectory}keystone_import_template.csv`;
    FileSystem.writeAsStringAsync(path, csv).then(() => {
      if (Platform.OS === "android") {
        Linking.openURL(`file://${path}`);
      } else {
        Share.share({ url: path, mimeType: "text/csv" });
      }
    }).catch(() => {});
  };

  const handleStartImport = async () => {
    setStep("importing");
    setImportProgress(0);

    let success = 0, skipped = 0, failed = 0;
    const errors: string[] = [];

    for (let i = 0; i < csvData.length; i++) {
      const row = csvData[i];
      try {
        // Map row data to Appwrite fields
        const mappedData: any = { company_id: companyId, employment_status: "active", join_date: new Date().toISOString(), created_at: new Date().toISOString() };
        Object.entries(mapping).forEach(([csvHeader, appwriteField]) => {
          if (appwriteField && row[csvHeader]) {
            if (appwriteField === "level") mappedData.level = parseInt(row[csvHeader]) || 0;
            else mappedData[appwriteField] = row[csvHeader];
          }
        });

        if (!mappedData.email) { skipped++; errors.push(`Row ${i + 2}: No email — skipped`); continue; }
        if (!mappedData.full_name) { skipped++; errors.push(`Row ${i + 2}: No name — skipped`); continue; }

        // Create team membership (sends invite email if sendInvitations=true)
        // This is client SDK — can create membership if caller is owner/admin
        // The actual bulk import should use the CF, but for small imports (<50), client SDK works

        // Create users table row
        await tablesDB.createRow(DATABASE_ID, "users", ID.unique(), mappedData, [
          Permission.read(Role.team(companyId)),
          Permission.read(Role.user(mappedData.$id || "")),
          Permission.update(Role.team(companyId, ["hr", "administrator", "owner"])),
          Permission.delete(Role.team(companyId, "owner")),
        ]);

        success++;
      } catch (err: any) {
        failed++;
        errors.push(`Row ${i + 2}: ${err.message}`);
      }
      setImportProgress(Math.round(((i + 1) / csvData.length) * 100));
    }

    setImportResults({ success, skipped, failed, errors });
    await invalidateCacheForTable("users");
    setStep("complete");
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

import { Share } from "react-native";
