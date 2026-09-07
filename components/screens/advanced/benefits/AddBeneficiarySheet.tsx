import React, { useState } from "react";
import { View, Text, Pressable, TextInput, ScrollView, ActivityIndicator } from "react-native";
import { useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { DetachedBottomSheet } from "@/components/ui/DetachedBottomSheet";
import { RELATIONSHIP_OPTIONS } from "./data";

const StyledFeather = withUniwind(Feather);

type AddBeneficiarySheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: {
    name: string;
    relationship: string;
    dateOfBirth: string | null;
    isPrimary: boolean;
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

const AddBeneficiarySheet = ({ isOpen, onOpenChange, onSubmit }: AddBeneficiarySheetProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");

  const [name, setName] = useState("");
  const [relationship, setRelationship] = useState(RELATIONSHIP_OPTIONS[0].value);
  const [dob, setDob] = useState("");
  const [isPrimary, setIsPrimary] = useState(false);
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
    setName("");
    setRelationship(RELATIONSHIP_OPTIONS[0].value);
    setDob("");
    setIsPrimary(false);
    setError(null);
  };

  const handleClose = (open: boolean) => {
    if (!open) resetForm();
    onOpenChange(open);
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError("Dependent name is required.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        name: name.trim(),
        relationship,
        dateOfBirth: dob.trim() ? dob.trim() : null,
        isPrimary,
      });
      handleClose(false);
    } catch (err: any) {
      setError(err.message || "Failed to add dependent.");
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
            Add Dependent
          </Text>
          <Pressable onPress={() => handleClose(false)} hitSlop={8}>
            <StyledFeather name="x" size={22} color={muted} />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 480 }}>
          <View style={{ gap: 16 }}>
            <View>
              <FieldLabel>Full Name *</FieldLabel>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Enter dependent's full name"
                placeholderTextColor="#8A8A82"
                style={inputStyle}
              />
            </View>

            <View>
              <FieldLabel>Relationship</FieldLabel>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8, paddingRight: 4 }}
              >
                {RELATIONSHIP_OPTIONS.map((opt) => {
                  const isSelected = relationship === opt.value;
                  return (
                    <Pressable
                      key={opt.value}
                      onPress={() => setRelationship(opt.value)}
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
                        {opt.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            <View>
              <FieldLabel>Date of Birth (YYYY-MM-DD)</FieldLabel>
              <TextInput
                value={dob}
                onChangeText={setDob}
                placeholder="1995-06-12"
                placeholderTextColor="#8A8A82"
                style={inputStyle}
              />
            </View>

            <Pressable
              onPress={() => setIsPrimary(!isPrimary)}
              style={({ pressed }) => ({
                opacity: pressed ? 0.9 : 1,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingVertical: 12,
                paddingHorizontal: 14,
                backgroundColor: surface,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: isPrimary ? "#FF5A1F" : surfaceSecondary,
              })}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground }}>
                  Mark as primary beneficiary
                </Text>
                <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted, marginTop: 2 }}>
                  Primary dependents are listed first on your plan
                </Text>
              </View>
              <StyledFeather
                name={isPrimary ? "check-square" : "square"}
                size={22}
                color={isPrimary ? "#FF5A1F" : "#8A8A82"}
              />
            </Pressable>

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
              paddingHorizontal: 20,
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
                <StyledFeather name="user-plus" size={16} color="#FFFFFF" />
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FFFFFF" }}>
                  Add Dependent
                </Text>
              </>
            )}
          </Pressable>
        </View>
      </View>
    </DetachedBottomSheet>
  );
};

export default AddBeneficiarySheet;
