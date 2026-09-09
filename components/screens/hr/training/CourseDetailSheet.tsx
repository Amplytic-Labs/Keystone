import React from "react";
import { View, Text, Pressable, ScrollView, ActivityIndicator, Alert, Linking } from "react-native";
import { useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { DetachedBottomSheet } from "@/components/ui/DetachedBottomSheet";
import type { CourseRow, CourseAssignmentRow, UserProfileRow } from "./data";
import { initialsFromName } from "./data";

const StyledFeather = withUniwind(Feather);

type CourseDetailSheetProps = {
  course: CourseRow | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  assignments: CourseAssignmentRow[];
  userMap: Record<string, UserProfileRow>;
  isLoading?: boolean;
  canManage: boolean;
  canDelete: boolean;
  onAssign?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
};

const CourseDetailSheet = ({
  course,
  isOpen,
  onOpenChange,
  assignments,
  userMap,
  isLoading = false,
  canManage,
  canDelete,
  onAssign,
  onEdit,
  onDelete,
}: CourseDetailSheetProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");
  const accent = useThemeColor("accent");

  if (!course) return null;

  const activeAssignments = assignments.filter((a) => a.course_id === course.$id);
  const completedCount = activeAssignments.filter((a) => a.status === "completed").length;
  const inProgressCount = activeAssignments.filter((a) => a.status === "in_progress").length;
  const notStartedCount = activeAssignments.filter((a) => a.status === "not_started").length;

  const handleDelete = () => {
    Alert.alert(
      "Delete Course",
      `Delete "${course.title}"? This will remove it from the catalog. Existing assignments remain.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            onDelete?.();
          },
        },
      ]
    );
  };

  return (
    <DetachedBottomSheet isOpen={isOpen} onOpenChange={onOpenChange}>
      <View style={{ paddingBottom: 12 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-start",
            justifyContent: "space-between",
            marginBottom: 16,
            gap: 12,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 20,
                color: foreground,
                flexShrink: 1,
              }}
            >
              {course.title}
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 12,
                color: mutedForeground,
                marginTop: 4,
              }}
            >
              {course.category || "General"} · {course.duration_hours || 0}h · {course.enrolled_count || 0} enrolled
            </Text>
          </View>
          <Pressable onPress={() => onOpenChange(false)} hitSlop={8}>
            <StyledFeather name="x" size={22} color={mutedForeground} />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 440 }}>
          <View style={{ gap: 14 }}>
            {course.description ? (
              <View
                style={{
                  backgroundColor: background,
                  borderRadius: 14,
                  padding: 14,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 13,
                    color: foreground,
                    lineHeight: 18,
                  }}
                >
                  {course.description}
                </Text>
              </View>
            ) : null}

            {course.content_url ? (
              <Pressable
                onPress={() => {
                  Linking.openURL(course.content_url || "").catch(() => {});
                }}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.9 : 1,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                  paddingVertical: 12,
                  paddingHorizontal: 14,
                  backgroundColor: "rgba(255, 90, 31, 0.08)",
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: "rgba(255, 90, 31, 0.3)",
                })}
              >
                <StyledFeather name="external-link" size={16} color={accent} />
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 13,
                    color: accent,
                    flex: 1,
                  }}
                  numberOfLines={1}
                >
                  Open Course Content
                </Text>
              </Pressable>
            ) : null}

            <View>
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 13,
                  color: foreground,
                  marginBottom: 10,
                }}
              >
                Assignment Stats
              </Text>
              <View style={{ flexDirection: "row", gap: 10 }}>
                <View
                  style={{
                    flex: 1,
                    backgroundColor: background,
                    borderRadius: 12,
                    padding: 12,
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "SpaceGrotesk-Bold",
                      fontSize: 18,
                      color: "#22C55E",
                    }}
                  >
                    {completedCount}
                  </Text>
                  <Text
                    style={{
                      fontFamily: "Inter-Medium",
                      fontSize: 10,
                      color: mutedForeground,
                      marginTop: 2,
                    }}
                  >
                    Completed
                  </Text>
                </View>
                <View
                  style={{
                    flex: 1,
                    backgroundColor: background,
                    borderRadius: 12,
                    padding: 12,
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "SpaceGrotesk-Bold",
                      fontSize: 18,
                      color: accent,
                    }}
                  >
                    {inProgressCount}
                  </Text>
                  <Text
                    style={{
                      fontFamily: "Inter-Medium",
                      fontSize: 10,
                      color: mutedForeground,
                      marginTop: 2,
                    }}
                  >
                    In Progress
                  </Text>
                </View>
                <View
                  style={{
                    flex: 1,
                    backgroundColor: background,
                    borderRadius: 12,
                    padding: 12,
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "SpaceGrotesk-Bold",
                      fontSize: 18,
                      color: mutedForeground,
                    }}
                  >
                    {notStartedCount}
                  </Text>
                  <Text
                    style={{
                      fontFamily: "Inter-Medium",
                      fontSize: 10,
                      color: mutedForeground,
                      marginTop: 2,
                    }}
                  >
                    Not Started
                  </Text>
                </View>
              </View>
            </View>

            <View>
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 13,
                  color: foreground,
                  marginBottom: 10,
                }}
              >
                Assigned Employees ({activeAssignments.length})
              </Text>
              {isLoading ? (
                <View style={{ alignItems: "center", paddingVertical: 16 }}>
                  <ActivityIndicator color="#FF5A1F" size="small" />
                </View>
              ) : activeAssignments.length === 0 ? (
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
                      textAlign: "center",
                    }}
                  >
                    No assignments yet. Tap "Assign" to add learners.
                  </Text>
                </View>
              ) : (
                <View style={{ gap: 8, maxHeight: 200 }}>
                  {activeAssignments.slice(0, 30).map((a) => {
                    const u = userMap[a.user_id];
                    const name = u?.full_name || "Unknown";
                    return (
                      <View
                        key={a.$id}
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 10,
                          padding: 10,
                          backgroundColor: background,
                          borderRadius: 12,
                        }}
                      >
                        <View
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: 8,
                            backgroundColor: "#0E0F0C",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Text
                            style={{
                              fontFamily: "Inter-SemiBold",
                              fontSize: 10,
                              color: "#FFFFFF",
                            }}
                          >
                            {initialsFromName(name)}
                          </Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text
                            style={{
                              fontFamily: "Inter-SemiBold",
                              fontSize: 12,
                              color: foreground,
                            }}
                            numberOfLines={1}
                          >
                            {name}
                          </Text>
                          <Text
                            style={{
                              fontFamily: "Inter-Regular",
                              fontSize: 10,
                              color: mutedForeground,
                            }}
                          >
                            {a.status} · {a.progress || 0}%
                          </Text>
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          </View>
        </ScrollView>

        {canManage && (
          <View style={{ flexDirection: "row", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
            <Pressable
              onPress={onAssign}
              style={({ pressed }) => ({
                flex: 1,
                opacity: pressed ? 0.9 : 1,
                paddingVertical: 12,
                paddingHorizontal: 14,
                backgroundColor: "#FF5A1F",
                borderRadius: 12,
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "row",
                gap: 6,
              })}
            >
              <StyledFeather name="user-plus" size={14} color="#FFFFFF" />
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 13,
                  color: "#FFFFFF",
                }}
              >
                Assign
              </Text>
            </Pressable>

            <Pressable
              onPress={onEdit}
              style={({ pressed }) => ({
                flex: 1,
                opacity: pressed ? 0.9 : 1,
                paddingVertical: 12,
                paddingHorizontal: 14,
                backgroundColor: surface,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: surfaceSecondary,
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "row",
                gap: 6,
              })}
            >
              <StyledFeather name="edit-2" size={14} color="#0E0F0C" />
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 13,
                  color: foreground,
                }}
              >
                Edit
              </Text>
            </Pressable>

            {canDelete && (
              <Pressable
                onPress={handleDelete}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.9 : 1,
                  paddingVertical: 12,
                  paddingHorizontal: 14,
                  backgroundColor: "rgba(239, 68, 68, 0.1)",
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: "rgba(239, 68, 68, 0.3)",
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "row",
                  gap: 6,
                })}
              >
                <StyledFeather name="trash-2" size={14} color="#DC2626" />
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 13,
                    color: "#DC2626",
                  }}
                >
                  Delete
                </Text>
              </Pressable>
            )}
          </View>
        )}
      </View>
    </DetachedBottomSheet>
  );
};

export default CourseDetailSheet;
