import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { type Employee, getStatusColor } from "./data";

const StyledFeather = withUniwind(Feather);

type EmployeeCardProps = {
  employee: Employee;
  onPress?: (employee: Employee) => void;
};

const EmployeeCard = ({ employee, onPress }: EmployeeCardProps) => {
  return (
    <Pressable
      onPress={() => onPress?.(employee)}
      className="bg-surface rounded-3xl py-4 px-5 flex-row items-center justify-between"
      style={({ pressed }) => ({ opacity: pressed ? 0.92 : 1 })}
    >
      <View className="flex-row items-center gap-3.5 flex-1">
        <View
          className="w-11 h-11 rounded-[22px] items-center justify-center"
          style={{ backgroundColor: employee.avatarColor }}
        >
          <Text className="text-[14px] font-semibold text-white" style={{fontFamily: "Inter-SemiBold"}}>
            {employee.initials}
          </Text>
        </View>
        <View className="flex-col gap-1 flex-1">
          <Text
            className="text-[15px] font-semibold text-foreground"
            style={{fontFamily: "Inter-SemiBold", lineHeight: 20 }}
          >
            {employee.name}
          </Text>
          <View className="flex-row items-center gap-2">
            <Text className="text-[12px] text-muted-foreground">
              {employee.role} · {employee.department}
            </Text>
            <View
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: getStatusColor(employee.status) }}
            />
          </View>
        </View>
      </View>
      <StyledFeather
        name="chevron-right"
        size={18}
        className="text-muted-foreground"
      />
    </Pressable>
  );
};

export default EmployeeCard;
