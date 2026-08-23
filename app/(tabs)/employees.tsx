import React, { useState, useMemo } from "react";
import { View, FlatList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import {
  EmployeeHeader,
  DepartmentFilterPills,
  EmployeeCard,
  EMPLOYEES,
  DEPARTMENTS,
  type Employee,
} from "@/components/screens/tabs/employees";

const EmployeeDirectoryScreen = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeDepartment, setActiveDepartment] = useState("All");

  const filteredEmployees = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return EMPLOYEES.filter((emp) => {
      const matchesDepartment =
        activeDepartment === "All" || emp.department === activeDepartment;
      const matchesSearch =
        query.length === 0 ||
        emp.name.toLowerCase().includes(query) ||
        emp.role.toLowerCase().includes(query) ||
        emp.department.toLowerCase().includes(query);
      return matchesDepartment && matchesSearch;
    });
  }, [searchQuery, activeDepartment]);

  const handleEmployeePress = (_employee: Employee) => {};

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top }}>
        <FlatList
          data={filteredEmployees}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <View className="px-6">
              <EmployeeCard
                employee={item}
                onPress={handleEmployeePress}
              />
            </View>
          )}
          ItemSeparatorComponent={() => <View className="h-3" />}
          ListHeaderComponent={
            <View>
              <EmployeeHeader
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
              />
              <DepartmentFilterPills
                departments={DEPARTMENTS}
                active={activeDepartment}
                onSelect={setActiveDepartment}
              />
            </View>
          }
          contentContainerStyle={{ paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
};

export default EmployeeDirectoryScreen;
