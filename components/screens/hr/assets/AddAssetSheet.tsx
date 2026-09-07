import React, { useState } from "react";
import { View, Text, Pressable, TextInput, ScrollView, ActivityIndicator, Alert } from "react-native";
import { useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { DetachedBottomSheet } from "@/components/ui/DetachedBottomSheet";
import { CATEGORIES } from "./data";

const StyledFeather = withUniwind(Feather);

type AddAssetSheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: {
    name: string;
    category: string;
    serialNumber: string;
    purchaseDate: string;
    purchaseValue: number;
    notes: string;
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

const AddAssetSheet = ({ isOpen, onOpenChange, onSubmit }: AddAssetSheetProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");

  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[1].value);
  const [serialNumber, setSerialNumber] = useState("");
  const [purchaseDate, setPurchaseDate] = useState("");
  const [purchaseValue, setPurchaseValue] = useState("");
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

  const resetForm = () => {
    setName("");
    setCategory(CATEGORIES[1].value);
    setSerialNumber("");
    setPurchaseDate("");
    setPurchaseValue("");
    setNotes("");
    setError(null);
  };

  const handleClose = (open: boolean) => {
    if (!open) resetForm();
    onOpenChange(open);
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError("Asset name is required.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        name: name.trim(),
        category,
        serialNumber: serialNumber.trim(),
        purchaseDate: purchaseDate.trim(),
        purchaseValue: parseFloat(purchaseValue) || 0,
        notes: notes.trim(),
      });
      handleClose(false);
    } catch (err: any) {
      setError(err.message || "Failed to add asset.");
      Alert.alert("Error", err.message || "Failed to add asset.");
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
            Add New Asset
          </Text>
          <Pressable onPress={() => handleClose(false)} hitSlop={8}>
            <StyledFeather name="x" size={22} color={mutedForeground} />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 480 }}>
          <View style={{ gap: 14 }}>
            <View>
              <FieldLabel>Asset Name *</FieldLabel>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="e.g., MacBook Pro 14"
                placeholderTextColor="#8A8A82"
                style={inputStyle}
              />
            </View>

            <View>
              <FieldLabel>Category</FieldLabel>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 4 }}>
                {CATEGORIES.filter((c) => c.value !== "all").map((cat) => {
                  const isSelected = category === cat.value;
                  return (
                    <Pressable
                      key={cat.value}
                      onPress={() => setCategory(cat.value)}
                      style={({ pressed }) => ({
                        opacity: pressed ? 0.9 : 1,
                        paddingVertical: 8,
                        paddingHorizontal: 14,
                        borderRadius: 12,
                        backgroundColor: isSelected ? "#FF5A1F" : surface,
                        borderWidth: 1.5,
                        borderColor: isSelected ? "#FF5A1F" : surfaceSecondary,
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 6,
                      })}
                    >
                      {cat.emoji ? <Text style={{ fontSize: 12 }}>{cat.emoji}</Text> : null}
                      <Text
                        style={{
                          fontFamily: "Inter-SemiBold",
                          fontSize: 12,
                          color: isSelected ? "#FFFFFF" : foreground,
                        }}
                      >
                        {cat.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            <View>
              <FieldLabel>Serial Number</FieldLabel>
              <TextInput
                value={serialNumber}
                onChangeText={setSerialNumber}
                placeholder="e.g., C02ZQ1K7MD6T"
                placeholderTextColor="#8A8A82"
                style={inputStyle}
                autoCapitalize="characters"
              />
            </View>

            <View style={{ flexDirection: "row", gap: 12 }}>
              <View style={{ flex: 1 }}>
                <FieldLabel>Purchase Date</FieldLabel>
                <TextInput
                  value={purchaseDate}
                  onChangeText={setPurchaseDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#8A8A82"
                  style={inputStyle}
                />
              </View>
              <View style={{ flex: 1 }}>
                <FieldLabel>Value ($)</FieldLabel>
                <TextInput
                  value={purchaseValue}
                  onChangeText={setPurchaseValue}
                  placeholder="2499.00"
                  placeholderTextColor="#8A8A82"
                  keyboardType="numeric"
                  style={inputStyle}
                />
              </View>
            </View>

            <View>
              <FieldLabel>Notes (Optional)</FieldLabel>
              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder="Condition, accessories, etc."
                placeholderTextColor="#8A8A82"
                multiline
                style={{ ...inputStyle, minHeight: 70, textAlignVertical: "top" }}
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
                  Add Asset
                </Text>
              </>
            )}
          </Pressable>
        </View>
      </View>
    </DetachedBottomSheet>
  );
};

export default AddAssetSheet;
