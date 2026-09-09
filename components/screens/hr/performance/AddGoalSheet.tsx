import React, { useState, useEffect } from "react";
import { View, Text, Pressable, TextInput, ScrollView, ActivityIndicator, Alert } from "react-native";
import { useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { DetachedBottomSheet } from "@/components/ui/DetachedBottomSheet";
import type { UserProfileRow, PerformanceCycleRow } from "./data";
import { initialsFromName } from "./data";

const StyledFeather = withUniwind(Feather);

type AddGoalSheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  users: UserProfileRow[];
  cycle: PerformanceCycleRow | null;
  onSubmit: (payload: {
    userId: string;
    title: string;
    description: string;
    category: string;
    dueDate: string;
    keyResults: { title: string; description: string; weight: number }[];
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

const AddGoalSheet = ({
  isOpen,
  onOpenChange,
  users,
  cycle,
  onSubmit,
}: AddGoalSheetProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");
  const accent = useThemeColor("accent");

  const [userId, setUserId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Team Goals");
  const [dueDate, setDueDate] = useState("");
  const [krTitles, setKrTitles] = useState<string[]>([""]);
  const [krWeights, setKrWeights] = useState<string[]>(["100"]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setUserId("");
      setTitle("");
      setDescription("");
      setCategory("Team Goals");
      setDueDate("");
      setKrTitles([""]);
      setKrWeights(["100"]);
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

  const totalWeight = krWeights.reduce((sum, w) => sum + (parseFloat(w) || 0), 0);
  const isWeightComplete = totalWeight === 100;

  const addKr = () => {
    setKrTitles((prev) => [...prev, ""]);
    setKrWeights((prev) => [...prev, "0"]);
  };

  const removeKr = (idx: number) => {
    setKrTitles((prev) => prev.filter((_, i) => i !== idx));
    setKrWeights((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError("Goal title is required.");
      return;
    }
    if (!userId) {
      setError("Please select a goal owner.");
      return;
    }
    if (!dueDate.trim()) {
      setError("Due date is required.");
      return;
    }
    const cleanedKrs = krTitles.map((t, i) => ({
      title: t.trim(),
      description: "",
      weight: parseFloat(krWeights[i]) || 0,
    })).filter((k) => k.title);
    if (cleanedKrs.length === 0) {
      setError("Add at least one key result.");
      return;
    }
    if (!isWeightComplete) {
      setError(`Total weight must be 100% (currently ${totalWeight}%).`);
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        userId,
        title: title.trim(),
        description: description.trim(),
        category,
        dueDate: dueDate.trim(),
        keyResults: cleanedKrs,
      });
      onOpenChange(false);
    } catch (err: any) {
      setError(err.message || "Failed to create goal.");
      Alert.alert("Error", err.message || "Failed to create goal.");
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
            Add New Goal
          </Text>
          <Pressable onPress={() => onOpenChange(false)} hitSlop={8}>
            <StyledFeather name="x" size={22} color={mutedForeground} />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 520 }}>
          <View style={{ gap: 14 }}>
            <View>
              <FieldLabel>Goal Owner *</FieldLabel>
              <View style={{ gap: 6, maxHeight: 160 }}>
                {users.slice(0, 30).map((u) => {
                  const isSelected = userId === u.$id;
                  return (
                    <Pressable
                      key={u.$id}
                      onPress={() => setUserId(u.$id)}
                      style={({ pressed }) => ({
                        opacity: pressed ? 0.95 : 1,
                        padding: 10,
                        borderRadius: 12,
                        backgroundColor: isSelected ? "rgba(255, 90, 31, 0.08)" : background,
                        borderWidth: 1.5,
                        borderColor: isSelected ? "#FF5A1F" : surfaceSecondary,
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 8,
                      })}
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
                          {initialsFromName(u.full_name || "?")}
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
                          {u.full_name || "Unknown"}
                        </Text>
                        <Text
                          style={{
                            fontFamily: "Inter-Regular",
                            fontSize: 10,
                            color: mutedForeground,
                          }}
                          numberOfLines={1}
                        >
                          {u.job_title || "—"}
                        </Text>
                      </View>
                      {isSelected && (
                        <StyledFeather name="check" size={16} color={accent} />
                      )}
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View>
              <FieldLabel>Goal Title *</FieldLabel>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="e.g., Increase team productivity by 15%"
                placeholderTextColor="#8A8A82"
                style={inputStyle}
              />
            </View>

            <View>
              <FieldLabel>Description</FieldLabel>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Optional context for this goal"
                placeholderTextColor="#8A8A82"
                multiline
                style={{ ...inputStyle, minHeight: 60, textAlignVertical: "top" }}
              />
            </View>

            <View style={{ flexDirection: "row", gap: 12 }}>
              <View style={{ flex: 1 }}>
                <FieldLabel>Category</FieldLabel>
                <TextInput
                  value={category}
                  onChangeText={setCategory}
                  placeholder="Team Goals"
                  placeholderTextColor="#8A8A82"
                  style={inputStyle}
                />
              </View>
              <View style={{ flex: 1 }}>
                <FieldLabel>Due Date *</FieldLabel>
                <TextInput
                  value={dueDate}
                  onChangeText={setDueDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#8A8A82"
                  style={inputStyle}
                />
              </View>
            </View>

            <View>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 8,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 13,
                    color: foreground,
                  }}
                >
                  Key Results
                </Text>
                <Pressable
                  onPress={addKr}
                  style={({ pressed }) => ({
                    opacity: pressed ? 0.85 : 1,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 4,
                    paddingVertical: 6,
                    paddingHorizontal: 10,
                    backgroundColor: "#0E0F0C",
                    borderRadius: 10,
                  })}
                >
                  <StyledFeather name="plus" size={12} color="#FFFFFF" />
                  <Text
                    style={{
                      fontFamily: "Inter-SemiBold",
                      fontSize: 11,
                      color: "#FFFFFF",
                    }}
                  >
                    Add KR
                  </Text>
                </Pressable>
              </View>

              <View style={{ gap: 8 }}>
                {krTitles.map((_, idx) => (
                  <View
                    key={idx}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <TextInput
                      value={krTitles[idx]}
                      onChangeText={(t) => {
                        setKrTitles((prev) => prev.map((x, i) => (i === idx ? t : x)));
                      }}
                      placeholder={`KR #${idx + 1} title`}
                      placeholderTextColor="#8A8A82"
                      style={{ ...inputStyle, flex: 1 }}
                    />
                    <TextInput
                      value={krWeights[idx]}
                      onChangeText={(w) => {
                        setKrWeights((prev) => prev.map((x, i) => (i === idx ? w : x)));
                      }}
                      placeholder="100"
                      placeholderTextColor="#8A8A82"
                      keyboardType="numeric"
                      style={{ ...inputStyle, width: 60 }}
                    />
                    {krTitles.length > 1 && (
                      <Pressable onPress={() => removeKr(idx)} hitSlop={8}>
                        <StyledFeather name="x" size={20} color="#EF4444" />
                      </Pressable>
                    )}
                  </View>
                ))}
              </View>
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 11,
                  color: isWeightComplete ? "#22C55E" : "#FF5A1F",
                  marginTop: 6,
                  textAlign: "right",
                }}
              >
                Total Weight: {totalWeight}% / 100%
              </Text>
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
              backgroundColor: "#0E0F0C",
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
                <StyledFeather name="plus" size={16} color="#FFFFFF" />
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 14,
                    color: "#FFFFFF",
                  }}
                >
                  Create Goal
                </Text>
              </>
            )}
          </Pressable>
        </View>
      </View>
    </DetachedBottomSheet>
  );
};

export default AddGoalSheet;
