import React, { useState } from "react";
import { View, Text, Pressable, TextInput, ScrollView, ActivityIndicator, Alert } from "react-native";
import { useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { DetachedBottomSheet } from "@/components/ui/DetachedBottomSheet";

const StyledFeather = withUniwind(Feather);

type CreateCycleSheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: {
    name: string;
    startDate: string;
    endDate: string;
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

const CreateCycleSheet = ({ isOpen, onOpenChange, onSubmit }: CreateCycleSheetProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");

  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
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
    setStartDate("");
    setEndDate("");
    setError(null);
  };

  const handleClose = (open: boolean) => {
    if (!open) resetForm();
    onOpenChange(open);
  };

  const handleSubmit = async () => {
    if (!name.trim() || !startDate.trim() || !endDate.trim()) {
      setError("Name, start date, and end date are required.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        name: name.trim(),
        startDate: startDate.trim(),
        endDate: endDate.trim(),
      });
      handleClose(false);
    } catch (err: any) {
      setError(err.message || "Failed to create cycle.");
      Alert.alert("Error", err.message || "Failed to create cycle.");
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
            New Review Cycle
          </Text>
          <Pressable onPress={() => handleClose(false)} hitSlop={8}>
            <StyledFeather name="x" size={22} color={mutedForeground} />
          </Pressable>
        </View>

        <View style={{ gap: 16 }}>
          <View>
            <FieldLabel>Cycle Name *</FieldLabel>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g., Q1 2026 Performance Review"
              placeholderTextColor="#8A8A82"
              style={inputStyle}
            />
          </View>

          <View style={{ flexDirection: "row", gap: 12 }}>
            <View style={{ flex: 1 }}>
              <FieldLabel>Start Date *</FieldLabel>
              <TextInput
                value={startDate}
                onChangeText={setStartDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#8A8A82"
                style={inputStyle}
              />
            </View>
            <View style={{ flex: 1 }}>
              <FieldLabel>End Date *</FieldLabel>
              <TextInput
                value={endDate}
                onChangeText={setEndDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#8A8A82"
                style={inputStyle}
              />
            </View>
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
                  Create Cycle
                </Text>
              </>
            )}
          </Pressable>
        </View>
      </View>
    </DetachedBottomSheet>
  );
};

export default CreateCycleSheet;
