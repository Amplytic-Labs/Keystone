import React, { useState, useMemo } from "react";
import { View, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import {
  EmployeeHeader,
  DepartmentFilterPills,
  EmployeeList,
  EMPLOYEES,
  DEPARTMENTS,
  type Employee,
} from "@/components/screens/tabs/employees";

const EmployeeDirectoryScreen = () => {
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
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
          <EmployeeHeader
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
          <DepartmentFilterPills
            departments={DEPARTMENTS}
            active={activeDepartment}
            onSelect={setActiveDepartment}
          />
          <EmployeeList
            employees={filteredEmployees}
            onPressEmployee={handleEmployeePress}
          />
        </ScrollView>
      </View>
    </View>
  );
};

export default EmployeeDirectoryScreen;
