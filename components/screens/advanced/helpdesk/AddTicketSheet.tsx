import React, { useState } from "react";
import { View, Text, Pressable, TextInput, ScrollView, ActivityIndicator } from "react-native";
import { useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { DetachedBottomSheet } from "@/components/ui/DetachedBottomSheet";
import { CATEGORY_OPTIONS, PRIORITY_COLORS } from "./data";

const StyledFeather = withUniwind(Feather);

type AddTicketSheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: {
    subject: string;
    description: string;
    category: string;
    priority: string;
  }) => Promise<void>;
};

const FieldLabel = ({ children }: { children: React.ReactNode }) => {
  const foreground = useThemeColor("foreground");
  return (
    <Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground, marginBottom: 6 }}>
      {children}
    </Text>
  );
};

const AddTicketSheet = ({ isOpen, onOpenChange, onSubmit }: AddTicketSheetProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");

  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(CATEGORY_OPTIONS[0].value);
  const [priority, setPriority] = useState("medium");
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

  const handleClose = (open: boolean) => {
    if (!open) {
      setSubject("");
      setDescription("");
      setCategory(CATEGORY_OPTIONS[0].value);
      setPriority("medium");
      setError(null);
    }
    onOpenChange(open);
  };

  const handleSubmit = async () => {
    if (!subject.trim()) {
      setError("Subject is required.");
      return;
    }
    if (!description.trim()) {
      setError("Description is required.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        subject: subject.trim(),
        description: description.trim(),
        category,
        priority,
      });
      handleClose(false);
    } catch (err: any) {
      setError(err.message || "Failed to create ticket.");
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
          <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 20, color: foreground }}>
            New Ticket
          </Text>
          <Pressable onPress={() => handleClose(false)} hitSlop={8}>
            <StyledFeather name="x" size={22} color={muted} />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 480 }}>
          <View style={{ gap: 16 }}>
            <View>
              <FieldLabel>Subject *</FieldLabel>
              <TextInput
                value={subject}
                onChangeText={setSubject}
                placeholder="Brief summary of the issue"
                placeholderTextColor="#8A8A82"
                style={inputStyle}
              />
            </View>

            <View>
              <FieldLabel>Description *</FieldLabel>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Describe the issue in detail…"
                placeholderTextColor="#8A8A82"
                multiline
                maxLength={2000}
                style={{ ...inputStyle, minHeight: 100, textAlignVertical: "top" }}
              />
            </View>

            <View>
              <FieldLabel>Category</FieldLabel>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8, paddingRight: 4 }}
              >
                {CATEGORY_OPTIONS.map((cat) => {
                  const isSelected = category === cat.value;
                  return (
                    <Pressable
                      key={cat.value}
                      onPress={() => setCategory(cat.value)}
                      style={({ pressed }) => ({
                        opacity: pressed ? 0.9 : 1,
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 6,
                        paddingVertical: 10,
                        paddingHorizontal: 14,
                        borderRadius: 12,
                        backgroundColor: isSelected ? "#0E0F0C" : surface,
                        borderWidth: 1.5,
                        borderColor: isSelected ? "#0E0F0C" : surfaceSecondary,
                      })}
                    >
                      <StyledFeather name={cat.icon as any} size={14} color={isSelected ? "#FFFFFF" : "#8A8A82"} />
                      <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: isSelected ? "#FFFFFF" : foreground }}>
                        {cat.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            <View>
              <FieldLabel>Priority</FieldLabel>
              <View style={{ flexDirection: "row", gap: 8 }}>
                {Object.entries(PRIORITY_COLORS).map(([key, val]) => {
                  const isSelected = priority === key;
                  return (
                    <Pressable
                      key={key}
                      onPress={() => setPriority(key)}
                      style={({ pressed }) => ({
                        opacity: pressed ? 0.9 : 1,
                        flex: 1,
                        paddingVertical: 12,
                        alignItems: "center",
                        borderRadius: 12,
                        backgroundColor: isSelected ? val.bg : surface,
                        borderWidth: 1.5,
                        borderColor: isSelected ? val.border : surfaceSecondary,
                      })}
                    >
                      <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: isSelected ? val.dot : foreground }}>
                        {val.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {error ? (
              <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: "#DC2626" }}>
                {error}
              </Text>
            ) : null}
          </View>
        </ScrollView>

        <View style={{ flexDirection: "row", gap: 12, marginTop: 18 }}>
          <Pressable
            onPress={() => handleClose(false)}
            style={({ pressed }) => ({
              flex: 1,
              opacity: pressed ? 0.9 : 1,
              paddingVertical: 14,
              backgroundColor: background,
              borderRadius: 14,
              alignItems: "center",
              justifyContent: "center",
            })}
          >
            <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: foreground }}>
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
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FFFFFF" }}>
                  Create Ticket
                </Text>
              </>
            )}
          </Pressable>
        </View>
      </View>
    </DetachedBottomSheet>
  );
};

export default AddTicketSheet;
