import React, { useState } from "react";
import { View, Text, TextInput, Pressable, FlatList, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import { useSession } from "@/components/common/SessionProvider";
import { useCachedQuery } from "@/lib/local-cache/hooks";
import { Query } from "react-native-appwrite";

const StyledFeather = withUniwind(Feather);

export default function EmployeesScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile, isManager } = useSession();
  const [foreground, muted, surface, border, accent] = useThemeColor(["foreground", "muted", "surface", "border", "accent"]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeDepartment, setActiveDepartment] = useState("all");
  const [filterMode, setFilterMode] = useState<"all" | "reports">("all");
  const [cursor, setCursor] = useState<string | undefined>(undefined);
  const [allEmployees, setAllEmployees] = useState<any[]>([]);

  const companyId = profile?.company_id || "";
  const userId = profile?.$id || "";

  // ─── Departments (for filter pills) ───────────────────────
  const { data: departments } = useCachedQuery(
    "departments",
    [Query.equal("company_id", companyId), Query.orderAsc("name"), Query.limit(100)],
    { ttlMs: 60 * 60_000, limit: 100 }
  );

  // ─── Employee list (cursor pagination) ────────────────────
  const queries: any[] = [
    Query.equal("company_id", companyId),
    Query.equal("employment_status", "active"),
    ...(filterMode === "reports" ? [Query.equal("reports_to", userId)] : []),
    ...(activeDepartment !== "all" ? [Query.equal("department_id", activeDepartment)] : []),
    ...(searchQuery.trim() ? [Query.search("full_name", searchQuery.trim())] : []),
    Query.orderAsc("full_name"),
  ];

  const { data: pageData, isLoading, hasMore } = useCachedQuery("users", queries, { ttlMs: 5 * 60_000, limit: 25, cursor });

  React.useEffect(() => {
    if (pageData) {
      if (cursor) {
        setAllEmployees((prev) => [...prev, ...pageData]);
      } else {
        setAllEmployees(pageData);
      }
    }
  }, [pageData, cursor]);

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    setCursor(undefined);
    setAllEmployees([]);
  };

  const handleDeptFilter = (deptId: string) => {
    setActiveDepartment(deptId);
    setCursor(undefined);
    setAllEmployees([]);
  };

  const handleEmployeePress = (employeeId: string) => {
    router.push(`/(tabs)/profile?userId=${employeeId}`);
  };

  const renderEmployee = (emp: any) => (
    <Pressable
      key={emp.$id}
      onPress={() => handleEmployeePress(emp.$id)}
      style={({ pressed }) => ({
        backgroundColor: surface,
        borderRadius: 16,
        padding: 14,
        marginBottom: 8,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        opacity: pressed ? 0.92 : 1,
      })}
    >
      {/* Avatar */}
      <View style={{
        width: 44, height: 44, borderRadius: 22,
        backgroundColor: "rgba(255, 90, 31, 0.1)",
        alignItems: "center", justifyContent: "center",
      }}>
        <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 16, color: "#FF5A1F" }}>
          {(emp.full_name || "?").charAt(0).toUpperCase()}
        </Text>
      </View>

      {/* Info */}
      <View className="flex-1">
        <Text className="text-[15px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }} numberOfLines={1}>
          {emp.full_name || "Unknown"}
        </Text>
        <Text className="text-[12px] text-muted-foreground" style={{ fontFamily: "Inter-Regular" }} numberOfLines={1}>
          {emp.job_title || "Employee"}
        </Text>
      </View>

      {/* Status badge */}
      <View style={{
        backgroundColor: emp.employment_status === "active" ? "rgba(34, 197, 94, 0.1)" : "rgba(245, 158, 11, 0.1)",
        borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3,
      }}>
        <Text style={{
          fontFamily: "Inter-SemiBold", fontSize: 9,
          color: emp.employment_status === "active" ? "#22C55E" : "#F59E0B",
          textTransform: "uppercase",
        }}>
          {emp.employment_status || "active"}
        </Text>
      </View>
    </Pressable>
  );

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top }}>
        {/* Header */}
        <View className="px-6 pt-4 pb-2">
          <Text className="text-[22px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold", letterSpacing: -0.5 }}>
            Team
          </Text>
        </View>

        {/* Search bar */}
        <View className="px-6 mb-3">
          <View style={{
            backgroundColor: surface, borderRadius: 12,
            flexDirection: "row", alignItems: "center", paddingHorizontal: 14, height: 44,
            borderWidth: 1.5, borderColor: border,
          }}>
            <StyledFeather name="search" size={16} className="text-muted-foreground" />
            <TextInput
              value={searchQuery}
              onChangeText={handleSearch}
              placeholder="Search by name..."
              style={{ flex: 1, marginLeft: 10, fontFamily: "Inter-Regular", fontSize: 14, color: foreground }}
              placeholderTextColor="#C4C4BE"
              autoCapitalize="none"
              autoCorrect={false}
            />
            {searchQuery ? (
              <Pressable onPress={() => handleSearch("")} hitSlop={8}>
                <StyledFeather name="x-circle" size={16} className="text-muted-foreground" />
              </Pressable>
            ) : null}
          </View>
        </View>

        {/* Filter mode toggle (manager only) */}
        {isManager && (
          <View className="px-6 mb-2">
            <View style={{ backgroundColor: surface, borderRadius: 10, padding: 4, flexDirection: "row" }}>
              <Pressable
                onPress={() => { setFilterMode("all"); setCursor(undefined); setAllEmployees([]); }}
                style={{ flex: 1, paddingVertical: 6, borderRadius: 8, alignItems: "center", backgroundColor: filterMode === "all" ? "#FF5A1F" : "transparent" }}
              >
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: filterMode === "all" ? "#FFFFFF" : muted }}>All</Text>
              </Pressable>
              <Pressable
                onPress={() => { setFilterMode("reports"); setCursor(undefined); setAllEmployees([]); }}
                style={{ flex: 1, paddingVertical: 6, borderRadius: 8, alignItems: "center", backgroundColor: filterMode === "reports" ? "#FF5A1F" : "transparent" }}
              >
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: filterMode === "reports" ? "#FFFFFF" : muted }}>My Reports</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Department filter pills */}
        <View className="px-6 mb-3">
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={[{ $id: "all", name: "All" }, ...(departments || [])]}
            keyExtractor={(item) => item.$id}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => handleDeptFilter(item.$id)}
                style={{
                  paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12,
                  backgroundColor: activeDepartment === item.$id ? "#FF5A1F" : surface,
                  borderWidth: 1.5, borderColor: activeDepartment === item.$id ? "#FF5A1F" : border,
                  marginRight: 8,
                }}
              >
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: activeDepartment === item.$id ? "#FFFFFF" : foreground }}>
                  {item.name}
                </Text>
              </Pressable>
            )}
          />
        </View>

        {/* Employee list */}
        <FlatList
          data={allEmployees}
          keyExtractor={(item) => item.$id}
          renderItem={({ item }) => renderEmployee(item)}
          ListEmptyComponent={
            isLoading ? (
              <View className="items-center py-12">
                <ActivityIndicator color="#FF5A1F" size="large" />
              </View>
            ) : (
              <View className="items-center py-12 px-6">
                <StyledFeather name="users" size={40} className="text-muted-foreground" />
                <Text className="text-[14px] text-muted-foreground mt-3 text-center" style={{ fontFamily: "Inter-Regular" }}>
                  {filterMode === "reports" ? "No direct reports." : "No employees found."}
                </Text>
              </View>
            )
          }
          ListFooterComponent={
            hasMore && allEmployees.length > 0 ? (
              <Pressable
                onPress={() => { if (allEmployees.length > 0) setCursor(allEmployees[allEmployees.length - 1].$id); }}
                style={{ alignItems: "center", paddingVertical: 16 }}
              >
                <Text className="text-[14px] text-accent" style={{ fontFamily: "Inter-SemiBold" }}>Load More</Text>
              </Pressable>
            ) : null
          }
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
}
