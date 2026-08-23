import React from "react";
import { View } from "react-native";
import EmployeeCard from "./EmployeeCard";
import { type Employee } from "./data";

type EmployeeListProps = {
  employees: Employee[];
  onPressEmployee?: (employee: Employee) => void;
};

const EmployeeList = ({ employees, onPressEmployee }: EmployeeListProps) => {
  return (
    <View className="px-6 pb-6 gap-3">
      {employees.map((employee) => (
        <EmployeeCard
          key={employee.id}
          employee={employee}
          onPress={onPressEmployee}
        />
      ))}
    </View>
  );
};

export default EmployeeList;
