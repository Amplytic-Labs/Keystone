import React, { useState } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { MOCK_IMPORTED_EMPLOYEES } from "./data";
import type { ImportedEmployee, ImportMethod } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type Step5ImportMigrateProps = {
  importMethod: ImportMethod;
  importedData: ImportedEmployee[];
  hasFile: boolean;
  onUpdate: (field: string, value: string | boolean | ImportedEmployee[]) => void;
};

const Step5ImportMigrate = ({
  importMethod,
  importedData,
  hasFile,
  onUpdate,
}: Step5ImportMigrateProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const accent = useThemeColor("accent");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  const separator = useThemeColor("separator");
  const [showPreview, setShowPreview] = useState(hasFile);

  const handleFileSelect = () => {
    onUpdate("hasFile", true);
    onUpdate("importedData", MOCK_IMPORTED_EMPLOYEES);
    setShowPreview(true);
  };

  const handleFileRemove = () => {
    onUpdate("hasFile", false);
    onUpdate("importedData", []);
  };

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
          How would you like to add employees?
        </Text>
        <View style={{ flexDirection: "row", gap: 10 }}>
          {(
            [
              {
                value: "csv" as const,
                title: "Import from CSV",
                desc: "Upload existing employee data",
                iconName: "file-text" as const,
              },
              {
                value: "fresh" as const,
                title: "Start Fresh",
                desc: "Add employees manually later",
                iconName: "zap" as const,
              },
            ]
          ).map((option) => {
            const isSelected = importMethod === option.value;
            return (
              <Pressable
                key={option.value}
                onPress={() => {
                  onUpdate("importMethod", option.value);
                  setShowPreview(false);
                }}
                hitSlop={4}
                style={{ flex: 1 }}
              >
                <View
                  style={{
                    borderRadius: 16,
                    paddingVertical: 16,
                    paddingHorizontal: 14,
                    backgroundColor: isSelected ? "#0E0F0C" : "#FFFFFF",
                    borderWidth: 1,
                    borderColor: isSelected ? "transparent" : "#E3E0D7",
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                      marginBottom: 6,
                    }}
                  >
                    <View
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        backgroundColor: isSelected ? "#FF5A1F" : "#F4F2EC",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <StyledFeather
                        name={option.iconName}
                        size={18}
                        color={isSelected ? "#FFFFFF" : "#8A8A82"}
                      />
                    </View>
                    <Text
                      style={{
                        fontFamily: "Inter-SemiBold",
                        fontSize: 14,
                        color: isSelected ? "#FFFFFF" : "#0E0F0C",
                      }}
                    >
                      {option.title}
                    </Text>
                  </View>
                  <Text
                    style={{
                      fontFamily: "Inter-Regular",
                      fontSize: 12,
                      color: isSelected ? "#FFFFFF" : "#8A8A82",
                      opacity: isSelected ? 0.7 : 0.6,
                      marginLeft: 46,
                    }}
                  >
                    {option.desc}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>

      {importMethod === "csv" && (
        <>
          {!hasFile ? (
            <Pressable
              onPress={handleFileSelect}
              hitSlop={4}
              style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
            >
              <View
                style={{
                  minHeight: 160,
                  backgroundColor: surface,
                  borderRadius: 16,
                  borderWidth: 2,
                  borderStyle: "dashed",
                  borderColor: border,
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 12,
                  padding: 24,
                }}
              >
                <View
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 14,
                    backgroundColor: background,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <StyledFeather name="upload" size={26} color="#8A8A82" />
                </View>
                <View style={{ alignItems: "center" }}>
                  <Text
                    style={{
                      fontFamily: "Inter-SemiBold",
                      fontSize: 15,
                      color: foreground,
                      marginBottom: 4,
                    }}
                  >
                    Drop your CSV file here
                  </Text>
                  <Text
                    style={{
                      fontFamily: "Inter-Regular",
                      fontSize: 13,
                      color: mutedForeground,
                    }}
                  >
                    or click to browse files
                  </Text>
                </View>
              </View>
            </Pressable>
          ) : (
            <View
              style={{
                backgroundColor: surface,
                borderRadius: 16,
                borderWidth: 2,
                borderColor: "#22C55E",
                padding: 16,
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
              }}
            >
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  backgroundColor: "#F0FDF4",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <StyledFeather name="file-text" size={22} color="#22C55E" />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 14,
                    color: foreground,
                    marginBottom: 2,
                  }}
                >
                  employees_import.csv
                </Text>
                <Text
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 12,
                    color: "#22C55E",
                  }}
                >
                  {importedData.length} employees found
                </Text>
              </View>
              <Pressable
                onPress={handleFileRemove}
                hitSlop={4}
                style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
              >
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    backgroundColor: "#FEF2F2",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <StyledFeather name="x" size={16} color="#EF4444" />
                </View>
              </Pressable>
            </View>
          )}

          <Pressable
            onPress={() => {}}
            hitSlop={4}
            style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
          >
            <View
              style={{
                height: 44,
                backgroundColor: surface,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: border,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <StyledFeather name="download" size={16} color="#0E0F0C" />
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 13,
                  color: foreground,
                }}
              >
                Download CSV Template
              </Text>
            </View>
          </Pressable>

          {hasFile && importedData.length > 0 && (
            <View style={{ gap: 10 }}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 13,
                    color: foreground,
                    letterSpacing: 0.6,
                    textTransform: "uppercase",
                  }}
                >
                  Import Preview
                </Text>
                <Pressable
                  onPress={() => setShowPreview(!showPreview)}
                  hitSlop={4}
                  style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: "Inter-SemiBold",
                        fontSize: 13,
                        color: accent,
                      }}
                    >
                      {showPreview ? "Hide" : "Show"} preview
                    </Text>
                    <StyledFeather
                      name="chevron-right"
                      size={14}
                      color="#FF5A1F"
                      style={{ transform: [{ rotate: showPreview ? "90deg" : "0deg" }] }}
                    />
                  </View>
                </Pressable>
              </View>

              {showPreview && (
                <View
                  style={{
                    backgroundColor: surface,
                    borderRadius: 14,
                    borderWidth: 1,
                    borderColor: border,
                    overflow: "hidden",
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      backgroundColor: background,
                      paddingVertical: 10,
                      paddingHorizontal: 12,
                      borderBottomWidth: 1,
                      borderBottomColor: border,
                    }}
                  >
                    {["First", "Last", "Email", "Dept", "Role"].map((h) => (
                      <Text
                        key={h}
                        style={{
                          flex: 1,
                          fontFamily: "Inter-SemiBold",
                          fontSize: 11,
                          color: mutedForeground,
                          letterSpacing: 0.5,
                          textTransform: "uppercase",
                        }}
                      >
                        {h}
                      </Text>
                    ))}
                  </View>
                  <ScrollView style={{ maxHeight: 180 }} showsVerticalScrollIndicator={false}>
                    {importedData.map((emp, idx) => (
                      <View
                        key={emp.id}
                        style={{
                          flexDirection: "row",
                          paddingVertical: 10,
                          paddingHorizontal: 12,
                          borderBottomWidth: idx < importedData.length - 1 ? 1 : 0,
                          borderBottomColor: separator,
                          alignItems: "center",
                        }}
                      >
                        <Text
                          style={{
                            flex: 1,
                            fontFamily: "Inter-Medium",
                            fontSize: 13,
                            color: foreground,
                          }}
                        >
                          {emp.firstName}
                        </Text>
                        <Text
                          style={{
                            flex: 1,
                            fontFamily: "Inter-Regular",
                            fontSize: 13,
                            color: foreground,
                          }}
                        >
                          {emp.lastName}
                        </Text>
                        <Text
                          style={{
                            flex: 1.5,
                            fontFamily: "Inter-Regular",
                            fontSize: 13,
                            color: mutedForeground,
                          }}
                          numberOfLines={1}
                        >
                          {emp.email}
                        </Text>
                        <View
                          style={{
                            flex: 1,
                            flexDirection: "row",
                          }}
                        >
                          <View
                            style={{
                              paddingVertical: 4,
                              paddingHorizontal: 8,
                              borderRadius: 6,
                              backgroundColor: background,
                            }}
                          >
                            <Text
                              style={{
                                fontFamily: "Inter-Regular",
                                fontSize: 12,
                                color: foreground,
                              }}
                            >
                              {emp.department}
                            </Text>
                          </View>
                        </View>
                        <Text
                          style={{
                            flex: 1,
                            fontFamily: "Inter-Regular",
                            fontSize: 12,
                            color: mutedForeground,
                          }}
                          numberOfLines={1}
                        >
                          {emp.role}
                        </Text>
                      </View>
                    ))}
                  </ScrollView>
                </View>
              )}
            </View>
          )}
        </>
      )}

      {importMethod === "fresh" && (
        <View
          style={{
            backgroundColor: surface,
            borderRadius: 16,
            padding: 24,
            borderWidth: 1,
            borderColor: border,
            alignItems: "center",
          }}
        >
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              backgroundColor: "#FFF5ED",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 16,
            }}
          >
            <StyledFeather name="users" size={28} color="#FF5A1F" />
          </View>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 18,
              color: foreground,
              marginBottom: 8,
            }}
          >
            Start with a clean slate
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 14,
              color: mutedForeground,
              lineHeight: 20,
              textAlign: "center",
            }}
          >
            You can always add employees manually or import them later from the dashboard.
          </Text>
        </View>
      )}
    </View>
  );
};

export default Step5ImportMigrate;
