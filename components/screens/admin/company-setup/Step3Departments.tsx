import React, { useState } from "react";
import { View, Text, Pressable, TextInput, ScrollView } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { PRESET_DEPARTMENTS } from "./data";
import type { Department } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type Step3DepartmentsProps = {
  departments: Department[];
  onUpdateDepartments: (deps: Department[]) => void;
};

const Step3Departments = ({
  departments,
  onUpdateDepartments,
}: Step3DepartmentsProps) => {
  const [background, surfaceTertiary] = useThemeColor(["background", "surface-tertiary"]);

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const accent = useThemeColor("accent");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  const [newDeptName, setNewDeptName] = useState("");

  const addDepartment = (name: string) => {
    if (!name.trim()) return;
    const newDept: Department = {
      id: Date.now().toString(),
      name: name.trim(),
      head: "",
    };
    onUpdateDepartments([...departments, newDept]);
    setNewDeptName("");
  };

  const removeDepartment = (id: string) => {
    onUpdateDepartments(departments.filter((d) => d.id !== id));
  };

  const updateDepartmentHead = (id: string, head: string) => {
    onUpdateDepartments(
      departments.map((d) => (d.id === id ? { ...d, head } : d)),
    );
  };

  const availablePresets = PRESET_DEPARTMENTS.filter(
    (preset) => !departments.some((d) => d.name === preset),
  );
  const allPresetsAdded = availablePresets.length === 0;

  return (
    <View style={{ gap: 14 }}>
      <View style={{ flexDirection: "column", gap: 8 }}>
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 13,
            color: foreground,
            letterSpacing: 0.6,
            textTransform: "uppercase",
          }}
        >
          Add Department
        </Text>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <View
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              height: 48,
              paddingHorizontal: 18,
              backgroundColor: surface,
              borderRadius: 16,
              borderWidth: 2,
              borderColor: "transparent",
              shadowColor: "#000",
              shadowOpacity: 0,
              shadowRadius: 0,
              shadowOffset: { width: 0, height: 0 },
              elevation: 0,
            }}
          >
            <TextInput
              value={newDeptName}
              onChangeText={setNewDeptName}
              placeholder="Enter department name..."
              placeholderTextColor="#C4C4BE"
              style={{
                flex: 1,
                fontFamily: "Inter-Regular",
                fontSize: 15,
                color: foreground,
                padding: 0,
              }}
            />
          </View>
          <Pressable
            onPress={() => addDepartment(newDeptName)}
            disabled={!newDeptName.trim()}
            hitSlop={4}
            style={({ pressed }) => ({
              opacity: !newDeptName.trim() ? 0.5 : pressed ? 0.85 : 1,
            })}
          >
            <View
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                backgroundColor: newDeptName.trim() ? "#FF5A1F" : "#E3E0D7",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <StyledFeather name="plus" size={20} color="#FFFFFF" />
            </View>
          </Pressable>
        </View>
      </View>

      <View style={{ flexDirection: "column", gap: 8 }}>
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 13,
            color: mutedForeground,
            letterSpacing: 0.6,
            textTransform: "uppercase",
          }}
        >
          Quick Add Common Departments
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {availablePresets.map((preset) => (
            <Pressable
              key={preset}
              onPress={() => addDepartment(preset)}
              hitSlop={4}
              style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                  paddingVertical: 8,
                  paddingHorizontal: 14,
                  borderRadius: 999,
                  backgroundColor: surface,
                  borderWidth: 1,
                  borderColor: border,
                }}
              >
                <StyledFeather name="plus" size={14} color="#0E0F0C" />
                <Text
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 13,
                    color: foreground,
                  }}
                >
                  {preset}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
        {allPresetsAdded && (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              marginTop: 4,
            }}
          >
            <StyledFeather name="check-circle" size={14} color="#22C55E" />
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 13,
                color: "#22C55E",
              }}
            >
              All common departments added!
            </Text>
          </View>
        )}
      </View>

      {departments.length > 0 && (
        <View style={{ flexDirection: "column", gap: 8 }}>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 13,
              color: foreground,
              letterSpacing: 0.6,
              textTransform: "uppercase",
            }}
          >
            Your Departments ({departments.length})
          </Text>
          <ScrollView
            style={{ maxHeight: 240 }}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ gap: 10, paddingRight: 4 }}
          >
            {departments.map((dept) => (
              <View
                key={dept.id}
                style={{
                  backgroundColor: surface,
                  borderRadius: 14,
                  padding: 16,
                  borderWidth: 1,
                  borderColor: border,
                  gap: 10,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                      flex: 1,
                    }}
                  >
                    <View
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        backgroundColor: background,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Text
                        style={{
                          fontFamily: "SpaceGrotesk-Bold",
                          fontSize: 14,
                          color: foreground,
                        }}
                      >
                        {dept.name.charAt(0)}
                      </Text>
                    </View>
                    <Text
                      style={{
                        fontFamily: "Inter-SemiBold",
                        fontSize: 15,
                        color: foreground,
                      }}
                    >
                      {dept.name}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => removeDepartment(dept.id)}
                    hitSlop={4}
                    style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
                  >
                    <View
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 8,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <StyledFeather name="trash-2" size={16} color="#C4C4BE" />
                    </View>
                  </Pressable>
                </View>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 8,
                    paddingLeft: 46,
                  }}
                >
                  <StyledFeather name="user" size={14} color="#8A8A82" />
                  <TextInput
                    value={dept.head}
                    onChangeText={(v) => updateDepartmentHead(dept.id, v)}
                    placeholder="Department head (optional)"
                    placeholderTextColor="#8A8A82"
                    style={{
                      flex: 1,
                      fontFamily: "Inter-Regular",
                      fontSize: 13,
                      color: foreground,
                      paddingVertical: 4,
                      paddingHorizontal: 0,
                    }}
                  />
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {departments.length > 0 && (
        <View
          style={{
            backgroundColor: surface,
            borderRadius: 16,
            padding: 16,
            borderWidth: 1,
            borderColor: border,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              marginBottom: 12,
            }}
          >
            <StyledFeather name="briefcase" size={16} color="#8A8A82" />
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 13,
                color: foreground,
              }}
            >
              Organization Preview
            </Text>
          </View>
          <View style={{ alignItems: "center", gap: 8 }}>
            <View
              style={{
                paddingVertical: 8,
                paddingHorizontal: 16,
                borderRadius: 10,
                backgroundColor: "#0E0F0C",
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 12,
                  color: "#FFFFFF",
                }}
              >
                Company
              </Text>
            </View>
            <View style={{ width: 2, height: 12, backgroundColor: surfaceTertiary }} />
            <View
              style={{
                width: Math.min(departments.length * 60, 300),
                height: 2,
                backgroundColor: surfaceTertiary,
              }}
            />
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: 8,
                maxWidth: 320,
              }}
            >
              {departments.slice(0, 6).map((dept) => (
                <View
                  key={dept.id}
                  style={{ alignItems: "center", gap: 4 }}
                >
                  <View
                    style={{ width: 2, height: 12, backgroundColor: surfaceTertiary }}
                  />
                  <View
                    style={{
                      paddingVertical: 6,
                      paddingHorizontal: 12,
                      borderRadius: 8,
                      backgroundColor: background,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: "Inter-Medium",
                        fontSize: 11,
                        color: foreground,
                      }}
                    >
                      {dept.name.length > 12
                        ? `${dept.name.substring(0, 12)}...`
                        : dept.name}
                    </Text>
                  </View>
                </View>
              ))}
              {departments.length > 6 && (
                <View
                  style={{
                    paddingVertical: 6,
                    paddingHorizontal: 12,
                    borderRadius: 8,
                    backgroundColor: "#FFF5ED",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Inter-SemiBold",
                      fontSize: 11,
                      color: accent,
                    }}
                  >
                    +{departments.length - 6} more
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default Step3Departments;
