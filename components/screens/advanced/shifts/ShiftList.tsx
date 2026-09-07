import React, { useMemo } from "react";
import { View, Text, FlatList, ActivityIndicator } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import ShiftCard from "./ShiftCard";
import ShiftFilter from "./ShiftFilter";
import type { ShiftRow, OrgUserRow, DepartmentRow, LocationRow } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type ShiftListProps = {
  shifts: ShiftRow[];
  userMap: Record<string, OrgUserRow>;
  departmentMap: Record<string, DepartmentRow>;
  locationMap: Record<string, LocationRow>;
  isLoading?: boolean;
  canManage?: boolean;
  dayLabel: string;
  daySubLabel: string;
  filterValue: string;
  filterOptions: { value: string; label: string }[];
  onFilterChange: (value: string) => void;
  onPressShift?: (shift: ShiftRow) => void;
  onSwapShift?: (shift: ShiftRow) => void;
};

const ShiftList = ({
  shifts,
  userMap,
  departmentMap,
  locationMap,
  isLoading,
  canManage,
  dayLabel,
  daySubLabel,
  filterValue,
  filterOptions,
  onFilterChange,
  onPressShift,
  onSwapShift,
}: ShiftListProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");

  const filteredShifts = useMemo(() => {
    if (filterValue === "all") return shifts;
    if (filterValue === "my") return shifts;
    return shifts.filter((s) => s.shift_type?.toLowerCase() === filterValue);
  }, [shifts, filterValue]);

  const renderItem = ({ item }: { item: ShiftRow }) => (
    <ShiftCard
      shift={item}
      user={item.user_id ? userMap[item.user_id] : null}
      department={item.department_id ? departmentMap[item.department_id] : null}
      location={item.location_id ? locationMap[item.location_id] : null}
      canManage={canManage}
      onPress={() => onPressShift?.(item)}
      onSwap={() => onSwapShift?.(item)}
    />
  );

  return (
    <View style={{ paddingHorizontal: 20, paddingBottom: 20 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-SemiBold",
              fontSize: 17,
              color: foreground,
              lineHeight: 22,
              marginBottom: 2,
            }}
          >
            {dayLabel}
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 12,
              color: mutedForeground,
            }}
          >
            {daySubLabel}
          </Text>
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            paddingHorizontal: 12,
            paddingVertical: 6,
            backgroundColor: surfaceSecondary,
            borderRadius: 20,
          }}
        >
          <StyledFeather name="users" size={14} color="#0E0F0C" />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 12,
              color: foreground,
            }}
          >
            {shifts.length} staff
          </Text>
        </View>
      </View>

      <View style={{ marginBottom: 12 }}>
        <ShiftFilter value={filterValue} options={filterOptions} onValueChange={onFilterChange} />
      </View>

      {isLoading ? (
        <View style={{ alignItems: "center", paddingVertical: 24 }}>
          <ActivityIndicator color="#FF5A1F" size="small" />
        </View>
      ) : (
        <FlatList
          data={filteredShifts}
          keyExtractor={(item) => item.$id}
          renderItem={renderItem}
          scrollEnabled={false}
          ListEmptyComponent={
            <View
              style={{
                alignItems: "center",
                justifyContent: "center",
                paddingVertical: 32,
                backgroundColor: surface,
                borderRadius: 20,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-Medium",
                  fontSize: 14,
                  color: mutedForeground,
                }}
              >
                No shifts match this filter.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
};

export default ShiftList;
