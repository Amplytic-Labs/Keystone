import React, { useState } from "react";
import { View, Text, Pressable, TextInput, ScrollView, ActivityIndicator } from "react-native";
import { useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { DetachedBottomSheet } from "@/components/ui/DetachedBottomSheet";
import { SOURCE_OPTIONS, type PositionRow } from "./data";

const StyledFeather = withUniwind(Feather);

type AddCandidateSheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  positions: PositionRow[];
  onSubmit: (payload: {
    fullName: string;
    email: string;
    phone: string;
    appliedPosition: string;
    positionId: string | null;
    source: string;
    notes: string;
  }) => Promise<void>;
  existingEmails: string[];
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

const AddCandidateSheet = ({
  isOpen,
  onOpenChange,
  positions,
  onSubmit,
  existingEmails,
}: AddCandidateSheetProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [positionId, setPositionId] = useState<string>("");
  const [customPosition, setCustomPosition] = useState("");
  const [source, setSource] = useState(SOURCE_OPTIONS[0].value);
  const [notes, setNotes] = useState("");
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

  const isDuplicateEmail =
    email.length > 0 && existingEmails.includes(email.toLowerCase());

  const resetForm = () => {
    setName("");
    setEmail("");
    setPhone("");
    setPositionId("");
    setCustomPosition("");
    setSource(SOURCE_OPTIONS[0].value);
    setNotes("");
    setError(null);
  };

  const handleClose = (open: boolean) => {
    if (!open) resetForm();
    onOpenChange(open);
  };

  const handleSubmit = async () => {
    if (!name.trim() || !email.trim()) {
      setError("Name and email are required.");
      return;
    }
    if (isDuplicateEmail) {
      setError("A candidate with this email already exists.");
      return;
    }
    const appliedPosition =
      positionId && positions.find((p) => p.$id === positionId)?.title
        ? positions.find((p) => p.$id === positionId)!.title
        : customPosition.trim();
    if (!appliedPosition) {
      setError("Please pick or enter an applied position.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        fullName: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        appliedPosition,
        positionId: positionId || null,
        source,
        notes: notes.trim(),
      });
      handleClose(false);
    } catch (err: any) {
      setError(err.message || "Failed to add candidate.");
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
            Add New Candidate
          </Text>
          <Pressable onPress={() => handleClose(false)} hitSlop={8}>
            <StyledFeather name="x" size={22} color={mutedForeground} />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 480 }}>
          <View style={{ gap: 16 }}>
            <View>
              <FieldLabel>Full Name *</FieldLabel>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Enter candidate's full name"
                placeholderTextColor="#8A8A82"
                style={inputStyle}
              />
            </View>

            <View>
              <FieldLabel>Email Address *</FieldLabel>
              <TextInput
                value={email}
                onChangeText={(v) => setEmail(v.toLowerCase())}
                placeholder="Enter email address"
                placeholderTextColor="#8A8A82"
                keyboardType="email-address"
                autoCapitalize="none"
                style={{
                  ...inputStyle,
                  borderColor: isDuplicateEmail ? "#DC2626" : surfaceSecondary,
                }}
              />
              {isDuplicateEmail && (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 8,
                    marginTop: 8,
                    padding: 10,
                    backgroundColor: "rgba(239, 68, 68, 0.08)",
                    borderRadius: 10,
                    borderWidth: 1,
                    borderColor: "rgba(239, 68, 68, 0.2)",
                  }}
                >
                  <StyledFeather name="alert-triangle" size={16} color="#DC2626" />
                  <Text
                    style={{
                      fontFamily: "Inter-Medium",
                      fontSize: 12,
                      color: "#DC2626",
                    }}
                  >
                    A candidate with this email already exists
                  </Text>
                </View>
              )}
            </View>

            <View>
              <FieldLabel>Phone (Optional)</FieldLabel>
              <TextInput
                value={phone}
                onChangeText={setPhone}
                placeholder="Enter phone number"
                placeholderTextColor="#8A8A82"
                keyboardType="phone-pad"
                style={inputStyle}
              />
            </View>

            <View>
              <FieldLabel>Applied Position *</FieldLabel>
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: 8,
                  marginBottom: 8,
                }}
              >
                {positions
                  .filter((p) => p.status !== "closed")
                  .map((pos) => {
                    const isSelected = positionId === pos.$id;
                    return (
                      <Pressable
                        key={pos.$id}
                        onPress={() => {
                          setPositionId(pos.$id);
                          setCustomPosition("");
                        }}
                        style={({ pressed }) => ({
                          opacity: pressed ? 0.9 : 1,
                          paddingVertical: 8,
                          paddingHorizontal: 14,
                          borderRadius: 12,
                          backgroundColor: isSelected ? "#0E0F0C" : surface,
                          borderWidth: 1.5,
                          borderColor: isSelected ? "#0E0F0C" : surfaceSecondary,
                        })}
                      >
                        <Text
                          style={{
                            fontFamily: "Inter-SemiBold",
                            fontSize: 12,
                            color: isSelected ? "#FFFFFF" : foreground,
                          }}
                        >
                          {pos.title}
                        </Text>
                      </Pressable>
                    );
                  })}
              </View>
              <TextInput
                value={customPosition}
                onChangeText={(v) => {
                  setCustomPosition(v);
                  setPositionId("");
                }}
                placeholder="Or type a custom position"
                placeholderTextColor="#8A8A82"
                style={inputStyle}
              />
            </View>

            <View>
              <FieldLabel>Source (Optional)</FieldLabel>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8, paddingRight: 4 }}
              >
                {SOURCE_OPTIONS.map((opt) => {
                  const isSelected = source === opt.value;
                  return (
                    <Pressable
                      key={opt.value}
                      onPress={() => setSource(opt.value)}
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
                        {opt.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            <View>
              <FieldLabel>Initial Notes (Optional)</FieldLabel>
              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder="Interview feedback, observations..."
                placeholderTextColor="#8A8A82"
                multiline
                maxLength={500}
                style={{
                  ...inputStyle,
                  minHeight: 80,
                  textAlignVertical: "top",
                }}
              />
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 11,
                  color: mutedForeground,
                  marginTop: 4,
                  textAlign: "right",
                }}
              >
                {notes.length}/500 characters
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
                  Add Candidate
                </Text>
              </>
            )}
          </Pressable>
        </View>
      </View>
    </DetachedBottomSheet>
  );
};

export default AddCandidateSheet;
