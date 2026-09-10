import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";
import type { ExpenseClaimRow, OrgUserRow } from "./data";
import { getCategoryStyle, statusStyle as getStatusStyle, statusLabel, formatAmount, formatDate } from "./data";

const StyledFeather = withUniwind(Feather);

type ExpenseClaimCardProps = {
  claim: ExpenseClaimRow;
  claimant?: OrgUserRow | null;
  approver?: OrgUserRow | null;
  canApprove?: boolean;
  showClaimant?: boolean;
  onPress?: (claim: ExpenseClaimRow) => void;
  onApprove?: (claim: ExpenseClaimRow) => void;
  onReject?: (claim: ExpenseClaimRow) => void;
};

const ExpenseClaimCard = ({
  claim,
  claimant,
  approver,
  canApprove,
  showClaimant,
  onPress,
  onApprove,
  onReject,
}: ExpenseClaimCardProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const iconStyle = getCategoryStyle(claim.category);
  const statusStyle = getStatusStyle(claim.status);
  const isPending = claim.status?.toLowerCase() === "pending";

  return (
    <Pressable
      onPress={() => onPress?.(claim)}
      style={({ pressed }) => ({
        opacity: pressed ? 0.95 : 1,
        marginBottom: 12,
      })}
    >
      <View
        style={{
          padding: 16,
          backgroundColor: surface,
          borderRadius: 20,
          gap: 12,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              backgroundColor: iconStyle.bg,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name={iconStyle.icon as any} size={20} color={iconStyle.color} />
          </View>

          <View style={{ flex: 1, gap: 4 }}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 8,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 14,
                  color: foreground,
                  flexShrink: 1,
                }}
                numberOfLines={1}
              >
                {claim.merchant}
              </Text>
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-Bold",
                  fontSize: 15,
                  color: foreground,
                }}
              >
                {formatAmount(claim.amount, claim.currency)}
              </Text>
            </View>

            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 11,
                  color: mutedForeground,
                }}
                numberOfLines={1}
              >
                {iconStyle.label} · {formatDate(claim.date)}
              </Text>
              <View
                style={{
                  backgroundColor: statusStyle.bg,
                  borderRadius: 9999,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 10,
                    letterSpacing: 0.3,
                    color: statusStyle.color,
                  }}
                >
                  {statusLabel(claim.status)}
                </Text>
              </View>
            </View>
          </View>

          <View
            style={{
              width: 36,
              height: 44,
              borderRadius: 8,
              backgroundColor: background,
              borderWidth: 1,
              borderColor: "#D5D3CC",
              borderStyle: "dashed",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name="paperclip" size={14} color="#8A8A82" />
          </View>
        </View>

        {showClaimant && claimant ? (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              paddingTop: 8,
              borderTopWidth: 1,
              borderTopColor: "#EBE8E0",
            }}
          >
            <StyledFeather name="user" size={12} color="#8A8A82" />
            <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: mutedForeground, flex: 1 }}>
              Submitted by {claimant.full_name || "Unknown"}
            </Text>
            {approver ? (
              <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: mutedForeground }}>
                Approved by {approver.full_name || "Manager"}
              </Text>
            ) : null}
          </View>
        ) : null}

        {claim.description ? (
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: mutedForeground, lineHeight: 16 }}>
            {claim.description}
          </Text>
        ) : null}

        {claim.rejection_reason ? (
          <View
            style={{
              backgroundColor: "rgba(239, 68, 68, 0.08)",
              borderRadius: 10,
              padding: 10,
            }}
          >
            <Text style={{ fontFamily: "Inter-Medium", fontSize: 11, color: "#DC2626", lineHeight: 14 }}>
              {claim.rejection_reason}
            </Text>
          </View>
        ) : null}

        {isPending && canApprove ? (
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Pressable
              onPress={() => onApprove?.(claim)}
              style={({ pressed }) => ({
                flex: 1,
                opacity: pressed ? 0.9 : 1,
                paddingVertical: 10,
                backgroundColor: "rgba(34, 197, 94, 0.1)",
                borderRadius: 12,
                borderWidth: 1,
                borderColor: "rgba(34, 197, 94, 0.3)",
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "row",
                gap: 6,
              })}
            >
              <StyledFeather name="check" size={14} color="#16A34A" />
              <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: "#16A34A" }}>
                Approve
              </Text>
            </Pressable>
            <Pressable
              onPress={() => onReject?.(claim)}
              style={({ pressed }) => ({
                flex: 1,
                opacity: pressed ? 0.9 : 1,
                paddingVertical: 10,
                backgroundColor: "rgba(239, 68, 68, 0.1)",
                borderRadius: 12,
                borderWidth: 1,
                borderColor: "rgba(239, 68, 68, 0.3)",
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "row",
                gap: 6,
              })}
            >
              <StyledFeather name="x" size={14} color="#DC2626" />
              <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: "#DC2626" }}>
                Reject
              </Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
};

export default ExpenseClaimCard;
