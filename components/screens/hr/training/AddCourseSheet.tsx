import React, { useState } from "react";
import { View, Text, Pressable, TextInput, ScrollView, ActivityIndicator, Alert } from "react-native";
import { useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { DetachedBottomSheet } from "@/components/ui/DetachedBottomSheet";
import { DEFAULT_CATEGORIES } from "./data";

const StyledFeather = withUniwind(Feather);

type AddCourseSheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: {
    title: string;
    description: string;
    category: string;
    durationHours: number;
    contentUrl: string;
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

const AddCourseSheet = ({ isOpen, onOpenChange, onSubmit }: AddCourseSheetProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(DEFAULT_CATEGORIES[1]);
  const [duration, setDuration] = useState("2");
  const [contentUrl, setContentUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setCategory(DEFAULT_CATEGORIES[1]);
    setDuration("2");
    setContentUrl("");
    setError(null);
  };

  const handleClose = (open: boolean) => {
    if (!open) resetForm();
    onOpenChange(open);
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        category,
        durationHours: parseFloat(duration) || 1,
        contentUrl: contentUrl.trim(),
      });
      handleClose(false);
    } catch (err: any) {
      setError(err.message || "Failed to create course.");
      Alert.alert("Error", err.message || "Failed to create course.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DetachedBottomSheet isOpen={isOpen} onOpenChange={handleClose}>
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
            Add New Course
          </Text>
          <Pressable onPress={() => handleClose(false)} hitSlop={8}>
            <StyledFeather name="x" size={22} color={mutedForeground} />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 480 }}>
          <View style={{ gap: 16 }}>
            <View>
              <FieldLabel>Course Title *</FieldLabel>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="e.g., Leadership Essentials"
                placeholderTextColor="#8A8A82"
                style={inputStyle}
              />
            </View>

            <View>
              <FieldLabel>Description</FieldLabel>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="What will learners take away from this course?"
                placeholderTextColor="#8A8A82"
                multiline
                style={{ ...inputStyle, minHeight: 80, textAlignVertical: "top" }}
              />
            </View>

            <View>
              <FieldLabel>Category</FieldLabel>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 4 }}>
                {DEFAULT_CATEGORIES.filter((c) => c !== "All").map((cat) => {
                  const isSelected = category === cat;
                  return (
                    <Pressable
                      key={cat}
                      onPress={() => setCategory(cat)}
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
                        {cat}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            <View>
              <FieldLabel>Duration (hours)</FieldLabel>
              <TextInput
                value={duration}
                onChangeText={setDuration}
                placeholder="2"
                placeholderTextColor="#8A8A82"
                keyboardType="numeric"
                style={inputStyle}
              />
            </View>

            <View>
              <FieldLabel>Content URL (Optional)</FieldLabel>
              <TextInput
                value={contentUrl}
                onChangeText={setContentUrl}
                placeholder="https://..."
                placeholderTextColor="#8A8A82"
                keyboardType="url"
                autoCapitalize="none"
                autoCorrect={false}
                style={inputStyle}
              />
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
            onPress={() => handleClose(false)}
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
                <StyledFeather name="plus" size={16} color="#FFFFFF" />
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 14,
                    color: "#FFFFFF",
                  }}
                >
                  Create Course
                </Text>
              </>
            )}
          </Pressable>
        </View>
      </View>
    </DetachedBottomSheet>
  );
};

export default AddCourseSheet;
