import React, { useState, useEffect, useMemo } from "react";
import { View, Text, Pressable, TextInput, ScrollView, ActivityIndicator, Alert } from "react-native";
import { useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { DetachedBottomSheet } from "@/components/ui/DetachedBottomSheet";
import { REVIEW_TYPES, type UserProfileRow, type PerformanceCycleRow } from "./data";
import { initialsFromName } from "./data";

const StyledFeather = withUniwind(Feather);

type AssignReviewSheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  users: UserProfileRow[];
  cycle: PerformanceCycleRow | null;
  usersLoading?: boolean;
  onSubmit: (payload: {
    revieweeId: string;
    reviewerId: string;
    type: string;
  }) => Promise<void>;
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

const AssignReviewSheet = ({
  isOpen,
  onOpenChange,
  users,
  cycle,
  usersLoading = false,
  onSubmit,
}: AssignReviewSheetProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");
  const accent = useThemeColor("accent");

  const [search, setSearch] = useState("");
  const [revieweeId, setRevieweeId] = useState<string>("");
  const [reviewerId, setReviewerId] = useState<string>("");
  const [type, setType] = useState<string>("manager");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSearch("");
      setRevieweeId("");
      setReviewerId("");
      setType("manager");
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

  const handleSubmit = async () => {
    if (!revieweeId) {
      setError("Please select the employee being reviewed.");
      return;
    }
    if (!reviewerId) {
      setError("Please select a reviewer.");
      return;
    }
    if (revieweeId === reviewerId && type !== "self") {
      setError("Reviewer cannot be the same as the reviewee (except for self reviews).");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({ revieweeId, reviewerId, type });
      onOpenChange(false);
    } catch (err: any) {
      setError(err.message || "Failed to assign review.");
      Alert.alert("Error", err.message || "Failed to assign review.");
    } finally {
      setSubmitting(false);
    }
  };

  const renderUserOption = (u: UserProfileRow, selectedId: string, onSelect: (id: string) => void) => {
    const isSelected = selectedId === u.$id;
    return (
      <Pressable
        key={u.$id}
        onPress={() => onSelect(u.$id)}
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
            width: 30,
            height: 30,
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
        {isSelected && <StyledFeather name="check" size={18} color={accent} />}
      </Pressable>
    );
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
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 20,
              color: foreground,
            }}
          >
            Assign Review
          </Text>
          <Pressable onPress={() => onOpenChange(false)} hitSlop={8}>
            <StyledFeather name="x" size={22} color={mutedForeground} />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 480 }}>
          <View style={{ gap: 16 }}>
            {!cycle && (
              <View
                style={{
                  backgroundColor: "rgba(245, 158, 11, 0.08)",
                  borderWidth: 1,
                  borderColor: "rgba(245, 158, 11, 0.3)",
                  borderRadius: 12,
                  padding: 12,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 12,
                    color: "#B45309",
                  }}
                >
                  No active review cycle — the review will be created without a cycle link.
                </Text>
              </View>
            )}

            <View>
              <FieldLabel>Review Type</FieldLabel>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 4 }}>
                {REVIEW_TYPES.map((t) => {
                  const isSelected = type === t.value;
                  return (
                    <Pressable
                      key={t.value}
                      onPress={() => setType(t.value)}
                      style={({ pressed }) => ({
                        opacity: pressed ? 0.9 : 1,
                        paddingVertical: 8,
                        paddingHorizontal: 14,
                        borderRadius: 12,
                        backgroundColor: isSelected ? "#FF5A1F" : surface,
                        borderWidth: 1.5,
                        borderColor: isSelected ? "#FF5A1F" : surfaceSecondary,
                      })}
                    >
                      <Text
                        style={{
                          fontFamily: "Inter-SemiBold",
                          fontSize: 12,
                          color: isSelected ? "#FFFFFF" : foreground,
                        }}
                      >
                        {t.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            <View>
              <FieldLabel>Search Employees</FieldLabel>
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
              <FieldLabel>Employee Being Reviewed *</FieldLabel>
              {usersLoading ? (
                <View style={{ alignItems: "center", paddingVertical: 20 }}>
                  <ActivityIndicator color="#FF5A1F" size="small" />
                </View>
              ) : filteredUsers.length === 0 ? (
                <View style={{ backgroundColor: background, borderRadius: 12, padding: 14 }}>
                  <Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: mutedForeground }}>
                    No employees found.
                  </Text>
                </View>
              ) : (
                <View style={{ gap: 8, maxHeight: 180 }}>
                  {filteredUsers.slice(0, 20).map((u) =>
                    renderUserOption(u, revieweeId, setRevieweeId)
                  )}
                </View>
              )}
            </View>

            {type !== "self" && (
              <View>
                <FieldLabel>Reviewer *</FieldLabel>
                {usersLoading ? (
                  <View style={{ alignItems: "center", paddingVertical: 20 }}>
                    <ActivityIndicator color="#FF5A1F" size="small" />
                  </View>
                ) : (
                  <View style={{ gap: 8, maxHeight: 180 }}>
                    {filteredUsers.slice(0, 20).map((u) =>
                      renderUserOption(u, reviewerId, setReviewerId)
                    )}
                  </View>
                )}
              </View>
            )}

            {type === "self" && revieweeId && (
              <View
                style={{
                  backgroundColor: "rgba(107, 114, 128, 0.1)",
                  borderRadius: 12,
                  padding: 12,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 12,
                    color: mutedForeground,
                  }}
                >
                  Self-review: {users.find((u) => u.$id === revieweeId)?.full_name} will review themselves.
                </Text>
              </View>
            )}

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
                  Assign Review
                </Text>
              </>
            )}
          </Pressable>
        </View>
      </View>
    </DetachedBottomSheet>
  );
};

export default AssignReviewSheet;
