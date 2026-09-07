import React, { useState, useEffect, useMemo } from "react";
import { View, Text, Pressable, ScrollView, TextInput, ActivityIndicator, Alert } from "react-native";
import { useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { DetachedBottomSheet } from "@/components/ui/DetachedBottomSheet";
import type { UserProfileRow } from "./data";
import { initialsFromName } from "./data";

const StyledFeather = withUniwind(Feather);

type AssignCourseSheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  users: UserProfileRow[];
  usersLoading?: boolean;
  alreadyAssignedUserIds: string[];
  onSubmit: (userIds: string[]) => Promise<void>;
};

const AssignCourseSheet = ({
  isOpen,
  onOpenChange,
  users,
  usersLoading = false,
  alreadyAssignedUserIds,
  onSubmit,
}: AssignCourseSheetProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");
  const accent = useThemeColor("accent");

  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSearch("");
      setSelectedIds([]);
    }
  }, [isOpen]);

  const filteredUsers = useMemo(
    () =>
      users.filter(
        (u) =>
          !search.trim() ||
          (u.full_name || "").toLowerCase().includes(search.toLowerCase()) ||
          (u.email || "").toLowerCase().includes(search.toLowerCase())
      ),
    [users, search]
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = async () => {
    if (selectedIds.length === 0) {
      Alert.alert("Select employees", "Please select at least one employee to assign.");
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit(selectedIds);
      onOpenChange(false);
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to assign course.");
    } finally {
      setSubmitting(false);
    }
  };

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

  return (
    <DetachedBottomSheet isOpen={isOpen} onOpenChange={onOpenChange}>
      <View style={{ paddingBottom: 12 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <View>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 20,
                color: foreground,
              }}
            >
              Assign to Employees
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 12,
                color: mutedForeground,
                marginTop: 2,
              }}
            >
              {selectedIds.length} selected
            </Text>
          </View>
          <Pressable onPress={() => onOpenChange(false)} hitSlop={8}>
            <StyledFeather name="x" size={22} color={mutedForeground} />
          </Pressable>
        </View>

        <View style={{ marginBottom: 12 }}>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search employees..."
            placeholderTextColor="#8A8A82"
            style={inputStyle}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 360 }}>
          {usersLoading ? (
            <View style={{ alignItems: "center", paddingVertical: 20 }}>
              <ActivityIndicator color="#FF5A1F" size="small" />
            </View>
          ) : filteredUsers.length === 0 ? (
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 13,
                color: mutedForeground,
                textAlign: "center",
                paddingVertical: 20,
              }}
            >
              No employees found.
            </Text>
          ) : (
            <View style={{ gap: 8 }}>
              {filteredUsers.slice(0, 50).map((u) => {
                const isSelected = selectedIds.includes(u.$id);
                const alreadyAssigned = alreadyAssignedUserIds.includes(u.$id);
                return (
                  <Pressable
                    key={u.$id}
                    onPress={() => toggleSelect(u.$id)}
                    disabled={alreadyAssigned}
                    style={({ pressed }) => ({
                      opacity: alreadyAssigned ? 0.5 : pressed ? 0.92 : 1,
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
                    {alreadyAssigned ? (
                      <Text
                        style={{
                          fontFamily: "Inter-SemiBold",
                          fontSize: 11,
                          color: mutedForeground,
                        }}
                      >
                        Assigned
                      </Text>
                    ) : isSelected ? (
                      <StyledFeather name="check-circle" size={20} color={accent} />
                    ) : (
                      <StyledFeather name="circle" size={20} color="#8A8A82" />
                    )}
                  </Pressable>
                );
              })}
            </View>
          )}
        </ScrollView>

        <View
          style={{
            flexDirection: "row",
            gap: 12,
            marginTop: 16,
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
            disabled={submitting || selectedIds.length === 0}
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
                <StyledFeather name="send" size={16} color="#FFFFFF" />
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 14,
                    color: "#FFFFFF",
                  }}
                >
                  Assign to {selectedIds.length}
                </Text>
              </>
            )}
          </Pressable>
        </View>
      </View>
    </DetachedBottomSheet>
  );
};

export default AssignCourseSheet;
