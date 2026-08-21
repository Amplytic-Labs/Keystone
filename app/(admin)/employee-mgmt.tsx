import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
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
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          <Header searchQuery={searchQuery} onSearchChange={setSearchQuery} />

          <FilterTabs
            activeFilter={activeFilter}
            onSelect={setActiveFilter}
            count={filteredEmployees.length}
          />

          <View style={{ paddingHorizontal: 24, paddingBottom: 24, gap: 12 }}>
            {filteredEmployees.map((employee) => (
              <EmployeeCard
                key={employee.id}
                employee={employee}
                isExpanded={expandedEmployeeId === employee.id}
                onToggle={handleEmployeeClick}
                onAction={openModal}
              />
            ))}
          </View>
        </ScrollView>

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
