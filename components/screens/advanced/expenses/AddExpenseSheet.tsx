import React, { useState } from "react";
import { View, Text, Pressable, TextInput, ScrollView, ActivityIndicator } from "react-native";
import { useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { DetachedBottomSheet } from "@/components/ui/DetachedBottomSheet";
import { CATEGORY_OPTIONS, CURRENCY_OPTIONS } from "./data";

const StyledFeather = withUniwind(Feather);

type AddExpenseSheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: {
    amount: number;
    currency: string;
    category: string;
    merchant: string;
    date: string;
    description: string;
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

const AddExpenseSheet = ({ isOpen, onOpenChange, onSubmit }: AddExpenseSheetProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");

  const today = new Date().toISOString().slice(0, 10);
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [category, setCategory] = useState(CATEGORY_OPTIONS[0].value);
  const [merchant, setMerchant] = useState("");
  const [date, setDate] = useState(today);
  const [description, setDescription] = useState("");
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
      setAmount("");
      setCurrency("USD");
      setCategory(CATEGORY_OPTIONS[0].value);
      setMerchant("");
      setDate(today);
      setDescription("");
      setError(null);
    }
    onOpenChange(open);
  };

  const handleSubmit = async () => {
    if (!merchant.trim()) {
      setError("Merchant is required.");
      return;
    }
    const num = Number(amount || 0);
    if (Number.isNaN(num) || num <= 0) {
      setError("Amount must be a positive number.");
      return;
    }
    if (!date.trim()) {
      setError("Date is required (YYYY-MM-DD).");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        amount: Math.round(num * 100), // Convert dollars → cents for storage
        currency,
        category,
        merchant: merchant.trim(),
        date: date.trim(),
        description: description.trim(),
      });
      handleClose(false);
    } catch (err: any) {
      setError(err.message || "Failed to submit claim.");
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
            New Expense Claim
          </Text>
          <Pressable onPress={() => handleClose(false)} hitSlop={8}>
            <StyledFeather name="x" size={22} color={muted} />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 480 }}>
          <View style={{ gap: 16 }}>
            <View style={{ flexDirection: "row", gap: 12 }}>
              <View style={{ flex: 1 }}>
                <FieldLabel>Amount *</FieldLabel>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 8,
                    borderWidth: 1,
                    borderColor: surfaceSecondary,
                    borderRadius: 12,
                    backgroundColor: surface,
                    paddingHorizontal: 12,
                  }}
                >
                  <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: muted }}>
                    {CURRENCY_OPTIONS.find((c) => c.value === currency)?.symbol || "$"}
                  </Text>
                  <TextInput
                    value={amount}
                    onChangeText={setAmount}
                    placeholder="0.00"
                    placeholderTextColor="#8A8A82"
                    keyboardType="decimal-pad"
                    style={{
                      flex: 1,
                      paddingVertical: 12,
                      fontFamily: "Inter-Regular",
                      fontSize: 14,
                      color: foreground,
                    }}
                  />
                </View>
              </View>
              <View style={{ flex: 1 }}>
                <FieldLabel>Currency</FieldLabel>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 6, paddingVertical: 12 }}
                >
                  {CURRENCY_OPTIONS.map((opt) => {
                    const isSelected = currency === opt.value;
                    return (
                      <Pressable
                        key={opt.value}
                        onPress={() => setCurrency(opt.value)}
                        style={({ pressed }) => ({
                          opacity: pressed ? 0.9 : 1,
                          paddingVertical: 8,
                          paddingHorizontal: 12,
                          borderRadius: 10,
                          backgroundColor: isSelected ? "#0E0F0C" : surface,
                          borderWidth: 1.5,
                          borderColor: isSelected ? "#0E0F0C" : surfaceSecondary,
                        })}
                      >
                        <Text
                          style={{
                            fontFamily: "Inter-SemiBold",
                            fontSize: 11,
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
            </View>

            <View>
              <FieldLabel>Category *</FieldLabel>
              <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
                {CATEGORY_OPTIONS.map((opt) => {
                  const isSelected = category === opt.value;
                  return (
                    <Pressable
                      key={opt.value}
                      onPress={() => setCategory(opt.value)}
                      style={({ pressed }) => ({
                        opacity: pressed ? 0.9 : 1,
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 6,
                        paddingVertical: 8,
                        paddingHorizontal: 12,
                        borderRadius: 12,
                        backgroundColor: isSelected ? opt.bg : surface,
                        borderWidth: 1.5,
                        borderColor: isSelected ? opt.color : surfaceSecondary,
                      })}
                    >
                      <StyledFeather name={opt.icon as any} size={12} color={isSelected ? opt.color : "#8A8A82"} />
                      <Text
                        style={{
                          fontFamily: "Inter-SemiBold",
                          fontSize: 12,
                          color: isSelected ? opt.color : foreground,
                        }}
                      >
                        {opt.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View>
              <FieldLabel>Merchant *</FieldLabel>
              <TextInput
                value={merchant}
                onChangeText={setMerchant}
                placeholder="e.g. United Airlines"
                placeholderTextColor="#8A8A82"
                style={inputStyle}
              />
            </View>

            <View>
              <FieldLabel>Date (YYYY-MM-DD) *</FieldLabel>
              <TextInput
                value={date}
                onChangeText={setDate}
                placeholder="2025-03-19"
                placeholderTextColor="#8A8A82"
                style={inputStyle}
              />
            </View>

            <View>
              <FieldLabel>Description (Optional)</FieldLabel>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Add context for approvers"
                placeholderTextColor="#8A8A82"
                multiline
                maxLength={500}
                style={{ ...inputStyle, minHeight: 80, textAlignVertical: "top" }}
              />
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
                <StyledFeather name="send" size={16} color="#FFFFFF" />
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FFFFFF" }}>
                  Submit Claim
                </Text>
              </>
            )}
          </Pressable>
        </View>
      </View>
    </DetachedBottomSheet>
  );
};

export default AddExpenseSheet;
