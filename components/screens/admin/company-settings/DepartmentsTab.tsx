import React, { useState } from "react";
import { View, Text, Modal, TextInput, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import {
  SettingsBadge,
  SettingsButton,
  SettingsCard,
  SettingsInputField,
  SettingsSectionHeader,
} from "./SettingsControls";
import { DEPARTMENTS, DEPARTMENT_COLORS } from "./data";
import type { Department } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

const DepartmentsTab = () => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const separator = useThemeColor("separator");
  const [departments, setDepartments] = useState<Department[]>(DEPARTMENTS);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [newDeptName, setNewDeptName] = useState("");
  const [newDeptHead, setNewDeptHead] = useState("");
  const [newDeptDesc, setNewDeptDesc] = useState("");

  const resetForm = () => {
    setNewDeptName("");
    setNewDeptHead("");
    setNewDeptDesc("");
  };

  const closeModal = () => {
    setShowAddModal(false);
    setEditingDept(null);
    resetForm();
  };

  const handleAddDepartment = () => {
    if (!newDeptName.trim()) return;
    const newDept: Department = {
      id: Date.now().toString(),
      name: newDeptName,
      head: newDeptHead || "Unassigned",
      employeeCount: 0,
      color: DEPARTMENT_COLORS[departments.length % DEPARTMENT_COLORS.length],
    };
    setDepartments([...departments, newDept]);
    closeModal();
  };

  const handleDeleteDepartment = (id: string) => {
    setDepartments(departments.filter((d) => d.id !== id));
  };

  const startEdit = (dept: Department) => {
    setEditingDept(dept);
    setNewDeptName(dept.name);
    setNewDeptHead(dept.head);
  };

  const saveEdit = () => {
    if (!editingDept || !newDeptName.trim()) return;
    setDepartments(
      departments.map((d) =>
        d.id === editingDept.id
          ? { ...d, name: newDeptName, head: newDeptHead }
          : d,
      ),
    );
    closeModal();
  };

  const isEditMode = editingDept !== null;

  return (
    <View style={{ gap: 8 }}>
      <SettingsCard>
        <SettingsSectionHeader title={`Departments (${departments.length})`} />

        {departments.map((dept, index) => (
          <View
            key={dept.id}
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingVertical: 14,
              borderBottomWidth: index < departments.length - 1 ? 1 : 0,
              borderBottomColor: separator,
            }}
          >
            <View
              style={{
                width: 4,
                height: 44,
                borderRadius: 2,
                backgroundColor: dept.color,
                marginRight: 14,
              }}
            />
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-SemiBold",
                  fontSize: 15,
                  color: foreground,
                  lineHeight: 20,
                  marginBottom: 2,
                }}
              >
                {dept.name}
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                  flexWrap: "wrap",
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <StyledFeather name="user" size={12} color="#8A8A82" />
                  <Text
                    style={{
                      fontFamily: "Inter-Regular",
                      fontSize: 12,
                      color: mutedForeground,
                    }}
                  >
                    {dept.head}
                  </Text>
                </View>
                <SettingsBadge
                  text={`${dept.employeeCount} employees`}
                  color={dept.color}
                />
              </View>
            </View>

            <View style={{ flexDirection: "row", gap: 4, marginLeft: 8 }}>
              <Pressable
                onPress={() => startEdit(dept)}
                hitSlop={4}
                style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
              >
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    backgroundColor: background,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <StyledFeather name="edit-2" size={14} color="#8A8A82" />
                </View>
              </Pressable>
              <Pressable
                onPress={() => handleDeleteDepartment(dept.id)}
                hitSlop={4}
                style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
              >
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    backgroundColor: "#FEE2E2",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <StyledFeather name="trash-2" size={14} color="#DC2626" />
                </View>
              </Pressable>
            </View>
          </View>
        ))}
      </SettingsCard>

      <View style={{ paddingHorizontal: 4 }}>
        <SettingsButton
          label="Add Department"
          variant="outline"
          iconName="plus"
          fullWidth
          onPress={() => setShowAddModal(true)}
        />
      </View>

      <Modal
        visible={showAddModal || isEditMode}
        transparent
        animationType="fade"
        onRequestClose={closeModal}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}
        >
          <View
            style={{
              backgroundColor: surface,
              borderRadius: 24,
              padding: 24,
              width: "100%",
              maxWidth: 360,
            }}
          >
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 20,
                color: foreground,
                marginBottom: 20,
              }}
            >
              {isEditMode ? "Edit Department" : "Add New Department"}
            </Text>

            <SettingsInputField
              label="Department Name *"
              value={newDeptName}
              onChangeText={setNewDeptName}
              placeholder="e.g., Product Development"
              iconName="briefcase"
            />
            <SettingsInputField
              label="Head of Department"
              value={newDeptHead}
              onChangeText={setNewDeptHead}
              placeholder="Select or type name..."
              iconName="user"
            />
            {!isEditMode && (
              <SettingsInputField
                label="Description (Optional)"
                value={newDeptDesc}
                onChangeText={setNewDeptDesc}
                placeholder="Brief description..."
                multiline
              />
            )}

            <View style={{ flexDirection: "row", gap: 12, marginTop: 20 }}>
              <View style={{ flex: 1 }}>
                <SettingsButton
                  label="Cancel"
                  variant="outline"
                  fullWidth
                  onPress={closeModal}
                />
              </View>
              <View style={{ flex: 1 }}>
                <SettingsButton
                  label={isEditMode ? "Save Changes" : "Add Department"}
                  variant="primary"
                  fullWidth
                  onPress={isEditMode ? saveEdit : handleAddDepartment}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default DepartmentsTab;
