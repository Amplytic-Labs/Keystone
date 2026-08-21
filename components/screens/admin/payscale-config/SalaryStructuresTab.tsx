import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { DEPARTMENTS, SALARY_STRUCTURES, type SalaryStructure } from "./data";

const StyledFeather = withUniwind(Feather);

type DepartmentSelectorProps = {
  selected: string;
  onChange: (dept: string) => void;
};

const DepartmentSelector = ({ selected, onChange }: DepartmentSelectorProps) => {
  const selectedLabel = DEPARTMENTS.find((d) => d.id === selected)?.label || "Select Department";

  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 4,
        gap: 4,
        borderWidth: 1,
        borderColor: "#E3E0D7",
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          paddingVertical: 12,
          paddingHorizontal: 14,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <StyledFeather name="briefcase" size={18} color="#FF5A1F" />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 14,
              color: "#0E0F0C",
            }}
          >
            {selectedLabel}
          </Text>
        </View>
        <StyledFeather name="chevron-down" size={18} color="#8A8A82" />
      </View>

      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 6,
          paddingHorizontal: 10,
          paddingBottom: 8,
        }}
      >
        {DEPARTMENTS.map((dept) => {
          const isSelected = selected === dept.id;
          const isAvailable = SALARY_STRUCTURES[dept.id] !== undefined;
          return (
            <Pressable
              key={dept.id}
              onPress={() => onChange(dept.id)}
              style={{
                paddingVertical: 6,
                paddingHorizontal: 12,
                borderRadius: 8,
                backgroundColor: isSelected ? "#0E0F0C" : "#F4F2EC",
                opacity: isAvailable ? 1 : 0.5,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-Medium",
                  fontSize: 12,
                  color: isSelected ? "#FFFFFF" : "#8A8A82",
                }}
              >
                {dept.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

type SalaryStructureTableProps = {
  structures: SalaryStructure[];
};

const SalaryStructureTable = ({ structures }: SalaryStructureTableProps) => {
  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: "#E3E0D7",
      }}
    >
      <View
        style={{
          flexDirection: "row",
          paddingVertical: 14,
          paddingHorizontal: 16,
          backgroundColor: "#F4F2EC",
          borderBottomWidth: 1,
          borderBottomColor: "#E3E0D7",
        }}
      >
        <Text
          style={{
            flex: 1.5,
            fontFamily: "Inter-Bold",
            fontSize: 11,
            color: "#8A8A82",
            textTransform: "uppercase",
            letterSpacing: 0.5,
          }}
        >
          Role / Position
        </Text>
        <Text
          style={{
            flex: 1.2,
            fontFamily: "Inter-Bold",
            fontSize: 11,
            color: "#8A8A82",
            textTransform: "uppercase",
            letterSpacing: 0.5,
          }}
        >
          Base Salary
        </Text>
        <Text
          style={{
            flex: 0.9,
            fontFamily: "Inter-Bold",
            fontSize: 11,
            color: "#8A8A82",
            textTransform: "uppercase",
            letterSpacing: 0.5,
          }}
        >
          Bonus %
        </Text>
        <Text
          style={{
            flex: 0.9,
            fontFamily: "Inter-Bold",
            fontSize: 11,
            color: "#8A8A82",
            textTransform: "uppercase",
            letterSpacing: 0.5,
          }}
        >
          Allow.
        </Text>
      </View>

      {structures.map((item, index) => (
        <View
          key={index}
          style={{
            flexDirection: "row",
            paddingVertical: 14,
            paddingHorizontal: 16,
            alignItems: "center",
            borderBottomWidth: index < structures.length - 1 ? 1 : 0,
            borderBottomColor: "#EBE8E0",
          }}
        >
          <Text
            style={{
              flex: 1.5,
              fontFamily: "Inter-Medium",
              fontSize: 13,
              color: "#0E0F0C",
            }}
            numberOfLines={1}
          >
            {item.role}
          </Text>
          <Text
            style={{
              flex: 1.2,
              fontFamily: "SpaceGrotesk-SemiBold",
              fontSize: 13,
              color: "#0E0F0C",
            }}
            numberOfLines={1}
          >
            {item.baseRange}
          </Text>
          <View style={{ flex: 0.9 }}>
            <View
              style={{
                backgroundColor: "rgba(255, 90, 31, 0.08)",
                paddingVertical: 4,
                paddingHorizontal: 8,
                borderRadius: 6,
                alignSelf: "flex-start",
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-Medium",
                  fontSize: 13,
                  color: "#FF5A1F",
                }}
              >
                {item.variableBonus}
              </Text>
            </View>
          </View>
          <Text
            style={{
              flex: 0.9,
              fontFamily: "SpaceGrotesk-SemiBold",
              fontSize: 13,
              color: "#0E0F0C",
            }}
            numberOfLines={1}
          >
            {item.allowances}
          </Text>
        </View>
      ))}
    </View>
  );
};

type SalaryStructuresTabProps = {
  selectedDepartment: string;
  onDepartmentChange: (dept: string) => void;
};

const SalaryStructuresTab = ({ selectedDepartment, onDepartmentChange }: SalaryStructuresTabProps) => {
  const structures = SALARY_STRUCTURES[selectedDepartment] || [];
  const deptLabel = DEPARTMENTS.find((d) => d.id === selectedDepartment)?.label || selectedDepartment;
  const capitalized = deptLabel.charAt(0).toUpperCase() + deptLabel.slice(1);

  return (
    <View style={{ gap: 16 }}>
      <DepartmentSelector selected={selectedDepartment} onChange={onDepartmentChange} />

      <View
        style={{
          backgroundColor: "#0E0F0C",
          borderRadius: 20,
          padding: 20,
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <View style={{ gap: 4 }}>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 11,
              color: "rgba(244, 242, 236, 0.6)",
              textTransform: "uppercase",
              letterSpacing: 1,
            }}
          >
            {capitalized} Team
          </Text>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 24,
              color: "#FFFFFF",
            }}
          >
            {structures.length} Roles
          </Text>
        </View>
        <View
          style={{
            width: 48,
            height: 48,
            backgroundColor: "rgba(255, 90, 31, 0.2)",
            borderRadius: 12,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <StyledFeather name="briefcase" size={24} color="#FF5A1F" />
        </View>
      </View>

      <SalaryStructureTable structures={structures} />

      <Pressable
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          paddingVertical: 16,
          paddingHorizontal: 16,
          borderRadius: 20,
          borderWidth: 2,
          borderColor: "#D6D4CC",
          borderStyle: "dashed",
          opacity: pressed ? 0.85 : 1,
        })}
      >
        <StyledFeather name="plus" size={20} color="#8A8A82" />
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 14,
            color: "#8A8A82",
          }}
        >
          Add New Role
        </Text>
      </Pressable>
    </View>
  );
};

export default SalaryStructuresTab;
