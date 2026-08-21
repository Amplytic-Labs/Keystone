import React, { useState } from "react";
import { View, FlatList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import {
  Header,
  FilterTabs,
  EmployeeCard,
  QuickActionsBar,
  ActionModal,
  EMPLOYEES,
  type ActionItem,
  type Employee,
  type FilterType,
  type ModalAction,
} from "@/components/screens/admin/employee-mgmt";

const EmployeeManagementScreen = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [expandedEmployeeId, setExpandedEmployeeId] = useState<number | null>(
    null,
  );
  const [modalAction, setModalAction] = useState<ModalAction | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null,
  );

  const filteredEmployees = EMPLOYEES.filter((emp) => {
    const matchesFilter = activeFilter === "all" || emp.status === activeFilter;
    const matchesSearch =
      emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.department.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleEmployeeClick = (employee: Employee) => {
    setExpandedEmployeeId(
      expandedEmployeeId === employee.id ? null : employee.id,
    );
  };

  const openModal = (action: ActionItem, employee: Employee) => {
    setSelectedEmployee(employee);
    setModalAction(action.action);
  };

  const closeModal = () => {
    setModalAction(null);
    setSelectedEmployee(null);
  };

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList
          data={filteredEmployees}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <View style={{ paddingHorizontal: 24 }}>
              <EmployeeCard
                employee={item}
                isExpanded={expandedEmployeeId === item.id}
                onToggle={handleEmployeeClick}
                onAction={openModal}
              />
            </View>
          )}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          ListHeaderComponent={
            <View>
              <Header searchQuery={searchQuery} onSearchChange={setSearchQuery} />
              <FilterTabs
                activeFilter={activeFilter}
                onSelect={setActiveFilter}
                count={filteredEmployees.length}
              />
            </View>
          }
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        />

        <View>
          <QuickActionsBar
            onAdd={() => {}}
            onBulk={() => {}}
            onExport={() => {}}
          />
        </View>
      </View>

      <ActionModal
        visible={modalAction !== null}
        action={modalAction}
        employee={selectedEmployee}
        onClose={closeModal}
      />
    </View>
  );
};

export default EmployeeManagementScreen;
