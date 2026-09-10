import React, { useMemo, useState, useCallback } from "react";
import { View, Text, FlatList, ActivityIndicator, Alert, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { AdvancedHeader } from "@/components/screens/advanced/_shared";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { Query, ID, Permission, Role } from "react-native-appwrite";
import { teamPermission, teamAllRoles, teamAdminRoles, selfPermission } from "@/lib/appwrite-helpers";
import { useMembershipCache } from "@/lib/membership-cache";

import {
  WeekNavigator,
  MiniCalendarGrid,
  ShiftLegend,
  ShiftList,
  QuickActionsBar,
  AddShiftSheet,
  startOfWeek,
  getWeekCells,
  formatWeekRange,
  shiftDateKey,
  shiftTimeDisplay,
  type ShiftRow,
  type DepartmentRow,
  type LocationRow,
  type OrgUserRow,
  type DayCell,
} from "@/components/screens/advanced/shifts";

const FEATURE_KEY = "shifts";

const ShiftSchedulingScreen = () => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, profile, isHR, isAdministrator, isOwner, enabledFeatures } = useSession();
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");

  const companyId = profile?.company_id || "";
  const { lookupMembership } = useMembershipCache(companyId);
  const userId = user?.$id || "";
  const canManage = isHR || isAdministrator || isOwner;
  const featureEnabled = enabledFeatures.includes(FEATURE_KEY);

  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [selectedDayIndex, setSelectedDayIndex] = useState(() => {
    const today = new Date();
    const start = startOfWeek(today);
    const diff = Math.floor((today.getTime() - start.getTime()) / 86400000);
    return diff >= 0 && diff < 7 ? diff : 0;
  });
  const [filterValue, setFilterValue] = useState("all");
  const [isAddOpen, setIsAddOpen] = useState(false);

  const { rangeLabel, subLabel } = useMemo(() => formatWeekRange(weekStart), [weekStart]);

  const weekRangeForQuery = useMemo(() => {
    const start = new Date(weekStart);
    const end = new Date(weekStart);
    end.setDate(start.getDate() + 7);
    return { start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) };
  }, [weekStart]);

  // Query shifts filtered by the selected week. Per-week cap raised to 100
  // because shifts are heavy: a 50-person company with 2 shifts/day for 7
  // days = 700 shifts/week — limit 25 silently lost the rest of the week.
  const { data: shifts, isLoading: shiftsLoading, hasMore: shiftsHasMore, loadMore: shiftsLoadMore } = useCachedQuery<ShiftRow>(
    "shifts",
    [
      Query.equal("company_id", companyId),
      Query.greaterThanEqual("date", weekRangeForQuery.start),
      Query.lessThan("date", weekRangeForQuery.end),
      Query.orderAsc("date"),
      Query.limit(100),
    ],
    { ttlMs: 30_000, limit: 100 }
  );

  const { data: users } = useCachedQuery<OrgUserRow>(
    "users",
    [
      Query.equal("company_id", companyId),
      Query.equal("employment_status", "active"),
      Query.limit(25),
    ],
    { ttlMs: 24 * 60 * 60_000, limit: 25 }
  );

  const { data: departments } = useCachedQuery<DepartmentRow>(
    "departments",
    [Query.equal("company_id", companyId), Query.orderAsc("name"), Query.limit(50)],
    { ttlMs: 24 * 60 * 60_000, limit: 50 }
  );

  const { data: locations } = useCachedQuery<LocationRow>(
    "locations",
    [Query.equal("company_id", companyId), Query.orderAsc("name"), Query.limit(50)],
    { ttlMs: 24 * 60 * 60_000, limit: 50 }
  );

  const userMap = useMemo(() => {
    const m: Record<string, OrgUserRow> = {};
    (users || []).forEach((u) => {
      m[u.$id] = u;
    });
    return m;
  }, [users]);

  const departmentMap = useMemo(() => {
    const m: Record<string, DepartmentRow> = {};
    (departments || []).forEach((d) => {
      m[d.$id] = d;
    });
    return m;
  }, [departments]);

  const locationMap = useMemo(() => {
    const m: Record<string, LocationRow> = {};
    (locations || []).forEach((l) => {
      m[l.$id] = l;
    });
    return m;
  }, [locations]);

  const weekShifts = useMemo(() => {
    const cells: DayCell[] = getWeekCells(weekStart, new Set());
    const startIso = weekRangeForQuery.start;
    const endIso = weekRangeForQuery.end;
    const cellsByIso: Record<string, DayCell> = {};
    cells.forEach((c) => {
      cellsByIso[c.date.toISOString().slice(0, 10)] = c;
    });
    const inWeek = (shifts || []).filter((s) => {
      const key = shiftDateKey(s);
      if (!key) return false;
      return key >= startIso && key < endIso;
    });
    const datesWithShifts = new Set(inWeek.map((s) => shiftDateKey(s)));
    const finalCells = cells.map((c) => {
      const iso = c.date.toISOString().slice(0, 10);
      return { ...c, hasShifts: datesWithShifts.has(iso) };
    });
    return { cells: finalCells, shifts: inWeek };
  }, [weekStart, shifts, weekRangeForQuery.start, weekRangeForQuery.end]);

  const dayLabel = useMemo(() => {
    const cell = weekShifts.cells[selectedDayIndex];
    if (!cell) return "";
    const dayNamesLong = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${dayNamesLong[cell.date.getDay()]}, ${monthNames[cell.date.getMonth()]} ${cell.date.getDate()}`;
  }, [weekShifts, selectedDayIndex]);

  const daySubLabel = useMemo(() => {
    const cell = weekShifts.cells[selectedDayIndex];
    if (!cell) return "0 shifts scheduled";
    const key = cell.date.toISOString().slice(0, 10);
    const count = weekShifts.shifts.filter((s) => shiftDateKey(s) === key).length;
    return `${count} shift${count === 1 ? "" : "s"} scheduled`;
  }, [weekShifts, selectedDayIndex]);

  const visibleShifts = useMemo(() => {
    const cell = weekShifts.cells[selectedDayIndex];
    if (!cell) return [];
    const key = cell.date.toISOString().slice(0, 10);
    let list = weekShifts.shifts.filter((s) => shiftDateKey(s) === key);
    if (filterValue === "my") {
      list = list.filter((s) => s.user_id === userId);
    } else if (filterValue !== "all") {
      list = list.filter((s) => s.shift_type?.toLowerCase() === filterValue);
    }
    return list;
  }, [weekShifts, selectedDayIndex, filterValue, userId]);

  const filterOptions = useMemo(() => {
    const opts = [
      { value: "all", label: "All Shifts" },
      { value: "my", label: "My Shifts" },
      { value: "morning", label: "Morning" },
      { value: "afternoon", label: "Afternoon" },
      { value: "night", label: "Night" },
    ];
    return opts;
  }, []);

  const handlePrevWeek = () => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() - 7);
    setWeekStart(d);
  };

  const handleNextWeek = () => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + 7);
    setWeekStart(d);
  };

  const handleToday = () => {
    setWeekStart(startOfWeek(new Date()));
    const today = new Date();
    const start = startOfWeek(today);
    const diff = Math.floor((today.getTime() - start.getTime()) / 86400000);
    setSelectedDayIndex(diff >= 0 && diff < 7 ? diff : 0);
  };

  const handleSelectDay = (index: number) => setSelectedDayIndex(index);

  const defaultShiftDate = useMemo(() => {
    const cell = weekShifts.cells[selectedDayIndex];
    return cell ? cell.date.toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);
  }, [weekShifts, selectedDayIndex]);

  const handleAddShift = async (payload: {
    userId: string;
    date: string;
    startTime: string;
    endTime: string;
    shiftType: string;
    departmentId: string | null;
    locationId: string | null;
    notes: string;
  }) => {
    if (!canManage) {
      Alert.alert("Permission denied", "Only HR+ can create shifts.");
      return;
    }
    try {
      await tablesDB.createRow({
        databaseId: DATABASE_ID,
        tableId: "shifts",
        rowId: ID.unique(),
        data: {
          company_id: companyId,
          user_id: payload.userId,
          date: payload.date,
          start_time: payload.startTime,
          end_time: payload.endTime,
          shift_type: payload.shiftType,
          department_id: payload.departmentId || null,
          location_id: payload.locationId || null,
          notes: payload.notes || null,
          created_at: new Date().toISOString(),
        },
        permissions: [
          // All company members can read shifts — needed for schedule coordination
          Permission.read(Role.team(companyId)),
          ...selfPermission("read", lookupMembership(payload.userId), payload.userId),
          ...teamPermission("update", companyId, teamAllRoles()),
          ...teamPermission("delete", companyId, teamAdminRoles()),
        ],
      });
      await invalidateCacheForTable("shifts");
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to create shift.");
      throw err;
    }
  };

  const handleSwap = (shift: ShiftRow) => {
    if (!canManage) {
      Alert.alert("Swap Request", "Reach out to your manager to request a shift swap.");
      return;
    }
    Alert.alert(
      "Swap Shift",
      `Reassign ${userMap[shift.user_id]?.full_name || "this employee"}'s ${shift.shift_type} shift on ${shiftDateKey(shift)}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Pick Employee",
          onPress: () => {
            const buttons: any[] = (users || [])
              .filter((u) => u.$id !== shift.user_id)
              .map((u) => ({
                text: u.full_name || "Unknown",
                onPress: async () => {
                  try {
                    await tablesDB.updateRow({
                      databaseId: DATABASE_ID,
                      tableId: "shifts",
                      rowId: shift.$id,
                      data: { user_id: u.$id },
                    });
                    await invalidateCacheForTable("shifts");
                    Alert.alert("Shift swapped", `Shift now assigned to ${u.full_name || "the new employee"}.`);
                  } catch (err: any) {
                    Alert.alert("Error", err.message || "Failed to swap shift.");
                  }
                },
              }));
            buttons.push({ text: "Cancel", style: "cancel" });
            Alert.alert("Reassign to", "Pick a new assignee:", buttons);
          },
        },
      ]
    );
  };

  const handleCopyWeek = () => {
    if (!canManage) return;
    Alert.alert(
      "Copy Week",
      "Duplicate last week's shifts onto this week?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Copy",
          onPress: async () => {
            try {
              const prevStart = new Date(weekStart);
              prevStart.setDate(prevStart.getDate() - 7);
              const prevStartIso = prevStart.toISOString().slice(0, 10);
              const prevEnd = new Date(prevStart);
              prevEnd.setDate(prevStart.getDate() + 7);
              const prevEndIso = prevEnd.toISOString().slice(0, 10);
              const prevShifts = (shifts || []).filter((s) => {
                const key = shiftDateKey(s);
                return key >= prevStartIso && key < prevEndIso;
              });
              if (prevShifts.length === 0) {
                Alert.alert("No shifts", "No shifts were found in the previous week to copy.");
                return;
              }
              // Create all copied shifts in PARALLEL.
              // react-native-appwrite doesn't have createRows batch — use
              // Promise.all for N× speedup vs sequential loop.
              await Promise.all(
                prevShifts.map((s) => {
                  const oldDate = new Date(shiftDateKey(s));
                  const newDate = new Date(oldDate);
                  newDate.setDate(oldDate.getDate() + 7);
                  const newDateStr = newDate.toISOString().slice(0, 10);
                  return tablesDB.createRow({
                    databaseId: DATABASE_ID,
                    tableId: "shifts",
                    rowId: ID.unique(),
                    data: {
                      company_id: companyId,
                      user_id: s.user_id,
                      date: newDateStr,
                      start_time: s.start_time,
                      end_time: s.end_time,
                      shift_type: s.shift_type,
                      department_id: s.department_id,
                      location_id: s.location_id,
                      notes: s.notes,
                      created_at: new Date().toISOString(),
                    },
                    permissions: [
                      // All company members can read shifts — needed for
                      // schedule coordination. Previously only granted to
                      // assigned user + hr/admin/owner.
                      Permission.read(Role.team(companyId)),
                      ...selfPermission("read", lookupMembership(s.user_id), s.user_id),
                      ...teamPermission("update", companyId, teamAllRoles()),
                      ...teamPermission("delete", companyId, teamAdminRoles()),
                    ],
                  });
                })
              );
              await invalidateCacheForTable("shifts");
              Alert.alert("Week copied", `${prevShifts.length} shifts copied to this week.`);
            } catch (err: any) {
              Alert.alert("Error", err.message || "Failed to copy week.");
            }
          },
        },
      ]
    );
  };

  const handlePressShift = (shift: ShiftRow) => {
    const user = shift.user_id ? userMap[shift.user_id] : null;
    const dept = shift.department_id ? departmentMap[shift.department_id] : null;
    const loc = shift.location_id ? locationMap[shift.location_id] : null;
    Alert.alert(
      "Shift Details",
      `Date: ${shiftDateKey(shift)}\nTime: ${shiftTimeDisplay(shift.start_time)} – ${shiftTimeDisplay(shift.end_time)}\nType: ${shift.shift_type}\nEmployee: ${user?.full_name || "Unassigned"}\nDepartment: ${dept?.name || "—"}\nLocation: ${loc?.name || "—"}${shift.notes ? `\nNotes: ${shift.notes}` : ""}`,
      canManage ? [
        { text: "OK" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await tablesDB.deleteRow({
                databaseId: DATABASE_ID,
                tableId: "shifts",
                rowId: shift.$id,
              });
              await invalidateCacheForTable("shifts");
            } catch (err: any) {
              Alert.alert("Error", err.message || "Failed to delete shift.");
            }
          },
        },
      ] : [{ text: "OK" }]
    );
  };

  const sections = useMemo(() => {
    return [
      { id: "weeknav", node: <WeekNavigator key="weeknav" rangeLabel={rangeLabel} subLabel={subLabel} onPrev={handlePrevWeek} onNext={handleNextWeek} onToday={handleToday} /> },
      { id: "grid", node: <MiniCalendarGrid key="grid" cells={weekShifts.cells} selectedIndex={selectedDayIndex} onSelect={handleSelectDay} /> },
      { id: "legend", node: <ShiftLegend key="legend" /> },
      { id: "list", node: (
        <ShiftList
          key="list"
          shifts={visibleShifts}
          userMap={userMap}
          departmentMap={departmentMap}
          locationMap={locationMap}
          isLoading={shiftsLoading}
          canManage={canManage}
          dayLabel={dayLabel}
          daySubLabel={daySubLabel}
          filterValue={filterValue}
          filterOptions={filterOptions}
          onFilterChange={setFilterValue}
          onPressShift={handlePressShift}
          onSwapShift={handleSwap}
        />
      ) },
      { id: "actions", node: <QuickActionsBar key="actions" canManage={canManage} onAddShift={() => setIsAddOpen(true)} onCopyWeek={handleCopyWeek} onSwap={() => Alert.alert("Swap Shift", "Pick a shift to swap from the list above.")} /> },
    ];
  }, [rangeLabel, subLabel, weekShifts, selectedDayIndex, visibleShifts, userMap, departmentMap, locationMap, shiftsLoading, canManage, dayLabel, daySubLabel, filterValue, filterOptions]);

  if (!featureEnabled) {
    return (
      <View className="flex-1 bg-background">
        <StatusBar />
        <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
          <AdvancedHeader title="Schedules" subtitle="Shift Scheduling" onBack={() => router.back()} />
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 24 }}>
            <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 20, color: foreground, textAlign: "center" }}>
              Shift Scheduling is disabled
            </Text>
            <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, textAlign: "center", marginTop: 8, lineHeight: 18 }}>
              Contact your company owner to enable the shifts feature.
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList
          data={sections}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => item.node}
          ListHeaderComponent={<AdvancedHeader title="Schedules" subtitle={subLabel} titleSize={17} onBack={() => router.back()} />}
          ListFooterComponent={shiftsHasMore ? <Pressable onPress={shiftsLoadMore} style={{ alignItems: "center", paddingVertical: 16 }}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FF5A1F" }}>Load More Shifts</Text></Pressable> : null}
          contentContainerStyle={{ paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
        />
      </View>

      <AddShiftSheet
        isOpen={isAddOpen}
        onOpenChange={setIsAddOpen}
        defaultDate={defaultShiftDate}
        users={users || []}
        departments={departments || []}
        locations={locations || []}
        onSubmit={handleAddShift}
      />
    </View>
  );
};

export default ShiftSchedulingScreen;
