import React, { useState } from "react";
import { View, Text, Pressable, TextInput, ScrollView, ActivityIndicator } from "react-native";
import { useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { DetachedBottomSheet } from "@/components/ui/DetachedBottomSheet";
import type { ExpenseClaimRow } from "./data";
import { formatAmount, formatDate, getCategoryStyle, statusLabel } from "./data";

const StyledFeather = withUniwind(Feather);

type RejectSheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  claim: ExpenseClaimRow | null;
  onSubmit: (reason: string) => Promise<void>;
};

const RejectSheet = ({ isOpen, onOpenChange, claim, onSubmit }: RejectSheetProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClose = (open: boolean) => {
    if (!open) {
      setReason("");
      setError(null);
    }
    onOpenChange(open);
  };

  const handleSubmit = async () => {
    if (!reason.trim()) {
      setError("Please provide a rejection reason.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(reason.trim());
      handleClose(false);
    } catch (err: any) {
      setError(err.message || "Failed to reject claim.");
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
            Reject Claim
          </Text>
          <Pressable onPress={() => handleClose(false)} hitSlop={8}>
            <StyledFeather name="x" size={22} color={muted} />
          </Pressable>
        </View>

        {claim ? (
          <View style={{ marginBottom: 16, padding: 14, backgroundColor: surface, borderRadius: 12 }}>
            <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground }}>
              {claim.merchant} · {formatAmount(claim.amount, claim.currency)}
            </Text>
            <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted, marginTop: 2 }}>
              {getCategoryStyle(claim.category).label} · {formatDate(claim.date)} · {statusLabel(claim.status)}
            </Text>
          </View>
        ) : null}

        <View>
          <Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground, marginBottom: 6 }}>
            Rejection Reason *
          </Text>
          <TextInput
            value={reason}
            onChangeText={setReason}
            placeholder="Tell the claimant why this claim is rejected…"
            placeholderTextColor="#8A8A82"
            multiline
            maxLength={500}
            style={{
              padding: 12,
              borderWidth: 1,
              borderColor: surfaceSecondary,
              borderRadius: 12,
              fontFamily: "Inter-Regular",
              fontSize: 14,
              color: foreground,
              backgroundColor: surface,
              minHeight: 100,
              textAlignVertical: "top",
            }}
          />
        </View>

        {error ? (
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: "#DC2626", marginTop: 8 }}>
            {error}
          </Text>
        ) : null}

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
              backgroundColor: "#DC2626",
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
                <StyledFeather name="x" size={16} color="#FFFFFF" />
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FFFFFF" }}>
                  Reject Claim
                </Text>
              </>
            )}
          </Pressable>
        </View>
      </View>
    </DetachedBottomSheet>
  );
};

export default RejectSheet;
