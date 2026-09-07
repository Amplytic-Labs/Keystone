import React, { useState } from "react";
import { View, Text, Pressable, TextInput, ScrollView, ActivityIndicator } from "react-native";
import { useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { DetachedBottomSheet } from "@/components/ui/DetachedBottomSheet";
import { BENEFIT_NAME_OPTIONS, planYearOptions } from "./data";

const StyledFeather = withUniwind(Feather);

type AddEnrollmentSheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: {
    benefitName: string;
    planName: string;
    monthlyCost: number;
    planYear: string;
    autoRenew: boolean;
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

const AddEnrollmentSheet = ({ isOpen, onOpenChange, onSubmit }: AddEnrollmentSheetProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");

  const [benefitName, setBenefitName] = useState(BENEFIT_NAME_OPTIONS[0].value);
  const [planName, setPlanName] = useState("");
  const [monthlyCost, setMonthlyCost] = useState("");
  const [planYear, setPlanYear] = useState(planYearOptions()[0].value);
  const [autoRenew, setAutoRenew] = useState(true);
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
    setBenefitName(BENEFIT_NAME_OPTIONS[0].value);
    setPlanName("");
    setMonthlyCost("");
    setPlanYear(planYearOptions()[0].value);
    setAutoRenew(true);
    setError(null);
  };

  const handleClose = (open: boolean) => {
    if (!open) resetForm();
    onOpenChange(open);
  };

  const handleSubmit = async () => {
    if (!planName.trim()) {
      setError("Plan name is required.");
      return;
    }
    const cost = Number(monthlyCost || 0);
    if (Number.isNaN(cost) || cost < 0) {
      setError("Monthly cost must be a non-negative number.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        benefitName,
        planName: planName.trim(),
        monthlyCost: cost,
        planYear,
        autoRenew,
      });
      handleClose(false);
    } catch (err: any) {
      setError(err.message || "Failed to enroll in benefit.");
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
            Enroll in a Benefit
          </Text>
          <Pressable onPress={() => handleClose(false)} hitSlop={8}>
            <StyledFeather name="x" size={22} color={muted} />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 480 }}>
          <View style={{ gap: 16 }}>
            <View>
              <FieldLabel>Benefit Type *</FieldLabel>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8, paddingRight: 4 }}
              >
                {BENEFIT_NAME_OPTIONS.map((opt) => {
                  const isSelected = benefitName === opt.value;
                  return (
                    <Pressable
                      key={opt.value}
                      onPress={() => setBenefitName(opt.value)}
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
              <FieldLabel>Plan Name *</FieldLabel>
              <TextInput
                value={planName}
                onChangeText={setPlanName}
                placeholder="e.g. PPO Platinum"
                placeholderTextColor="#8A8A82"
                style={inputStyle}
              />
            </View>

            <View>
              <FieldLabel>Monthly Cost (USD)</FieldLabel>
              <TextInput
                value={monthlyCost}
                onChangeText={setMonthlyCost}
                placeholder="0"
                placeholderTextColor="#8A8A82"
                keyboardType="numeric"
                style={inputStyle}
              />
            </View>

            <View>
              <FieldLabel>Plan Year</FieldLabel>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8, paddingRight: 4 }}
              >
                {planYearOptions().map((opt) => {
                  const isSelected = planYear === opt.value;
                  return (
                    <Pressable
                      key={opt.value}
                      onPress={() => setPlanYear(opt.value)}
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

            <Pressable
              onPress={() => setAutoRenew(!autoRenew)}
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
                borderColor: autoRenew ? "#22C55E" : surfaceSecondary,
              })}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground }}>
                  Auto-renew coverage
                </Text>
                <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted, marginTop: 2 }}>
                  Continue this benefit into next plan year
                </Text>
              </View>
              <StyledFeather
                name={autoRenew ? "check-square" : "square"}
                size={22}
                color={autoRenew ? "#22C55E" : "#8A8A82"}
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
                <StyledFeather name="plus" size={16} color="#FFFFFF" />
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FFFFFF" }}>
                  Enroll
                </Text>
              </>
            )}
          </Pressable>
        </View>
      </View>
    </DetachedBottomSheet>
  );
};

export default AddEnrollmentSheet;
