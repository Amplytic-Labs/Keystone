import React, { useState, useEffect } from "react";
import { View, Text, Pressable, ScrollView, ActivityIndicator, TextInput, Alert } from "react-native";
import { useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { DetachedBottomSheet } from "@/components/ui/DetachedBottomSheet";
import type {
  OnboardingTemplateRow,
  UserProfileRow,
} from "./data";
import { initialsFromName } from "./data";

const StyledFeather = withUniwind(Feather);

type AssignTemplateSheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  users: UserProfileRow[];
  templates: OnboardingTemplateRow[];
  usersLoading?: boolean;
  templatesLoading?: boolean;
  onSubmit: (payload: { userId: string; templateId: string }) => Promise<void>;
};

const FieldLabel = ({ children }: { children: React.ReactNode }) => {
  const foreground = useThemeColor("foreground");
  return (
    <Text
      style={{
        fontFamily: "Inter-Medium",
        fontSize: 13,
        color: foreground,
        marginBottom: 6,
      }}
    >
      {children}
    </Text>
  );
};

const AssignTemplateSheet = ({
  isOpen,
  onOpenChange,
  users,
  templates,
  usersLoading = false,
  templatesLoading = false,
  onSubmit,
}: AssignTemplateSheetProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");
  const accent = useThemeColor("accent");

  const [search, setSearch] = useState("");
  const [userId, setUserId] = useState<string>("");
  const [templateId, setTemplateId] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSearch("");
      setUserId("");
      setTemplateId("");
      setError(null);
    }
  }, [isOpen]);

  const inputStyle = {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: surfaceSecondary,
    borderRadius: 12,
    fontFamily: "Inter-Regular" as const,
    fontSize: 14,
    color: foreground,
    backgroundColor: surface,
  };

  const filteredUsers = users.filter(
    (u) =>
      !search.trim() ||
      (u.full_name || "").toLowerCase().includes(search.toLowerCase()) ||
      (u.email || "").toLowerCase().includes(search.toLowerCase())
  );
  const activeTemplates = templates.filter((t) => t.is_active);

  const handleSubmit = async () => {
    if (!userId) {
      setError("Please select an employee.");
      return;
    }
    if (!templateId) {
      setError("Please select a template.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({ userId, templateId });
      onOpenChange(false);
    } catch (err: any) {
      setError(err.message || "Failed to assign template.");
      Alert.alert("Error", err.message || "Failed to assign template.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DetachedBottomSheet isOpen={isOpen} onOpenChange={onOpenChange}>
      <View style={{ paddingBottom: 12 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 18,
          }}
        >
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 20,
              color: foreground,
            }}
          >
            Assign Onboarding Template
          </Text>
          <Pressable onPress={() => onOpenChange(false)} hitSlop={8}>
            <StyledFeather name="x" size={22} color={mutedForeground} />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 480 }}>
          <View style={{ gap: 16 }}>
            <View>
              <FieldLabel>Search Employee *</FieldLabel>
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Name or email..."
                placeholderTextColor="#8A8A82"
                style={inputStyle}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View>
              <FieldLabel>Active Employees ({filteredUsers.length})</FieldLabel>
              {usersLoading ? (
                <View style={{ alignItems: "center", paddingVertical: 20 }}>
                  <ActivityIndicator color="#FF5A1F" size="small" />
                </View>
              ) : filteredUsers.length === 0 ? (
                <View
                  style={{
                    backgroundColor: background,
                    borderRadius: 12,
                    padding: 14,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Inter-Regular",
                      fontSize: 12,
                      color: mutedForeground,
                    }}
                  >
                    No employees found.
                  </Text>
                </View>
              ) : (
                <View style={{ gap: 8, maxHeight: 220 }}>
                  {filteredUsers.slice(0, 30).map((u) => {
                    const isSelected = userId === u.$id;
                    return (
                      <Pressable
                        key={u.$id}
                        onPress={() => setUserId(u.$id)}
                        style={({ pressed }) => ({
                          opacity: pressed ? 0.95 : 1,
                          padding: 12,
                          borderRadius: 12,
                          backgroundColor: isSelected ? "rgba(255, 90, 31, 0.08)" : background,
                          borderWidth: 1.5,
                          borderColor: isSelected ? "#FF5A1F" : surfaceSecondary,
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 10,
                        })}
                      >
                        <View
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: 10,
                            backgroundColor: "#FF5A1F",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Text
                            style={{
                              fontFamily: "Inter-SemiBold",
                              fontSize: 11,
                              color: "#FFFFFF",
                            }}
                          >
                            {initialsFromName(u.full_name || "?")}
                          </Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text
                            style={{
                              fontFamily: "Inter-SemiBold",
                              fontSize: 13,
                              color: foreground,
                            }}
                            numberOfLines={1}
                          >
                            {u.full_name || "Unknown"}
                          </Text>
                          <Text
                            style={{
                              fontFamily: "Inter-Regular",
                              fontSize: 11,
                              color: mutedForeground,
                            }}
                            numberOfLines={1}
                          >
                            {u.email} · {u.job_title || "—"}
                          </Text>
                        </View>
                        {isSelected && (
                          <StyledFeather name="check" size={18} color={accent} />
                        )}
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>

            <View>
              <FieldLabel>Onboarding Template *</FieldLabel>
              {templatesLoading ? (
                <View style={{ alignItems: "center", paddingVertical: 20 }}>
                  <ActivityIndicator color="#FF5A1F" size="small" />
                </View>
              ) : activeTemplates.length === 0 ? (
                <View
                  style={{
                    backgroundColor: background,
                    borderRadius: 12,
                    padding: 14,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Inter-Regular",
                      fontSize: 12,
                      color: mutedForeground,
                    }}
                  >
                    No active templates. Use the Onboarding Builder to publish one first.
                  </Text>
                </View>
              ) : (
                <View style={{ gap: 8 }}>
                  {activeTemplates.map((t) => {
                    const isSelected = templateId === t.$id;
                    return (
                      <Pressable
                        key={t.$id}
                        onPress={() => setTemplateId(t.$id)}
                        style={({ pressed }) => ({
                          opacity: pressed ? 0.95 : 1,
                          padding: 12,
                          borderRadius: 12,
                          backgroundColor: isSelected ? "rgba(255, 90, 31, 0.08)" : background,
                          borderWidth: 1.5,
                          borderColor: isSelected ? "#FF5A1F" : surfaceSecondary,
                        })}
                      >
                        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                          <View style={{ flex: 1 }}>
                            <Text
                              style={{
                                fontFamily: "Inter-SemiBold",
                                fontSize: 13,
                                color: foreground,
                              }}
                              numberOfLines={1}
                            >
                              {t.name}
                            </Text>
                            {t.description ? (
                              <Text
                                style={{
                                  fontFamily: "Inter-Regular",
                                  fontSize: 11,
                                  color: mutedForeground,
                                  marginTop: 2,
                                }}
                                numberOfLines={2}
                              >
                                {t.description}
                              </Text>
                            ) : null}
                            <Text
                              style={{
                                fontFamily: "Inter-Regular",
                                fontSize: 11,
                                color: mutedForeground,
                                marginTop: 2,
                              }}
                            >
                              {t.duration_days || 30} days · Used {t.used_count || 0}x
                            </Text>
                          </View>
                          {isSelected && (
                            <StyledFeather name="check" size={18} color={accent} />
                          )}
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>

            {error && (
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 13,
                  color: "#DC2626",
                }}
              >
                {error}
              </Text>
            )}
          </View>
        </ScrollView>

        <View
          style={{
            flexDirection: "row",
            gap: 12,
            marginTop: 18,
          }}
        >
          <Pressable
            onPress={() => onOpenChange(false)}
            style={({ pressed }) => ({
              flex: 1,
              opacity: pressed ? 0.9 : 1,
              paddingVertical: 14,
              paddingHorizontal: 20,
              backgroundColor: background,
              borderRadius: 14,
              alignItems: "center",
              justifyContent: "center",
            })}
          >
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 14,
                color: foreground,
              }}
            >
              Cancel
            </Text>
          </Pressable>

          <Pressable
            onPress={handleSubmit}
            disabled={submitting}
            style={({ pressed }) => ({
              flex: 2,
              opacity: pressed ? 0.9 : submitting ? 0.5 : 1,
              paddingVertical: 14,
              paddingHorizontal: 20,
              backgroundColor: "#FF5A1F",
              borderRadius: 14,
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "row",
              gap: 8,
            })}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <>
                <StyledFeather name="check" size={16} color="#FFFFFF" />
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 14,
                    color: "#FFFFFF",
                  }}
                >
                  Assign & Start
                </Text>
              </>
            )}
          </Pressable>
        </View>
      </View>
    </DetachedBottomSheet>
  );
};

export default AssignTemplateSheet;
