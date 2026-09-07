import React from "react";
import { View, Text, Pressable, ScrollView, Alert, Linking } from "react-native";
import { useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { DetachedBottomSheet } from "@/components/ui/DetachedBottomSheet";
import type { AssetRow, UserProfileRow } from "./data";
import {
  categoryEmoji,
  formatDate,
  formatCurrency,
  initialsFromName,
  statusLabel,
  STATUS_COLORS,
} from "./data";

const StyledFeather = withUniwind(Feather);

type AssetDetailSheetProps = {
  asset: AssetRow | null;
  assignee: UserProfileRow | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  canManage: boolean;
  canDelete: boolean;
  onAssign?: () => void;
  onReturn?: () => void;
  onMarkDamaged?: () => void;
  onRetire?: () => void;
  onDelete?: () => void;
};

const DetailCell = ({
  iconName,
  label,
  value,
  valueColor,
}: {
  iconName: "hash" | "dollar-sign" | "calendar" | "refresh-cw" | "tag";
  label: string;
  value: string;
  valueColor?: string;
}) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <View
      style={{
        backgroundColor: background,
        borderRadius: 14,
        padding: 14,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
          marginBottom: 6,
        }}
      >
        <StyledFeather name={iconName} size={14} color="#8A8A82" />
        <Text
          style={{
            fontFamily: "Inter-Medium",
            fontSize: 11,
            color: mutedForeground,
            textTransform: "uppercase",
            letterSpacing: 0.5,
          }}
        >
          {label}
        </Text>
      </View>
      <Text
        style={{
          fontFamily:
            iconName === "dollar-sign" ? "SpaceGrotesk-Bold" : "Inter-SemiBold",
          fontSize: iconName === "dollar-sign" ? 15 : 13,
          color: valueColor || foreground,
        }}
      >
        {value}
      </Text>
    </View>
  );
};

const AssetDetailSheet = ({
  asset,
  assignee,
  isOpen,
  onOpenChange,
  canManage,
  canDelete,
  onAssign,
  onReturn,
  onMarkDamaged,
  onRetire,
  onDelete,
}: AssetDetailSheetProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");
  if (!asset) return null;

  const statusColor = STATUS_COLORS[asset.status] || STATUS_COLORS.available;
  const isAssigned = asset.status === "assigned";
  const isRetired = asset.status === "retired";
  const isDamaged = asset.status === "damaged";

  const handleRetire = () => {
    Alert.alert("Retire Asset", "Are you sure you want to retire this asset?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Retire",
        style: "destructive",
        onPress: () => onRetire?.(),
      },
    ]);
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Asset",
      `Permanently delete "${asset.name}"? This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => onDelete?.(),
        },
      ]
    );
  };

  return (
    <DetachedBottomSheet isOpen={isOpen} onOpenChange={onOpenChange}>
      <View style={{ paddingBottom: 12 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-start",
            marginBottom: 16,
            gap: 12,
          }}
        >
          <View
            style={{
              width: 56,
              height: 56,
              backgroundColor: surfaceSecondary,
              borderRadius: 18,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 26 }}>{categoryEmoji(asset.category)}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 18,
                color: foreground,
              }}
            >
              {asset.name}
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 12,
                color: mutedForeground,
                marginTop: 2,
              }}
            >
              Added {formatDate(asset.created_at)}
            </Text>
            <View
              style={{
                marginTop: 6,
                backgroundColor: statusColor.bg,
                paddingVertical: 4,
                paddingHorizontal: 10,
                borderRadius: 9999,
                alignSelf: "flex-start",
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 11,
                  color: statusColor.color,
                }}
              >
                {statusLabel(asset.status)}
              </Text>
            </View>
          </View>
          <Pressable onPress={() => onOpenChange(false)} hitSlop={8}>
            <StyledFeather name="x" size={22} color={mutedForeground} />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 360 }}>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 12,
              marginBottom: 14,
            }}
          >
            <View style={{ width: "48%" }}>
              <DetailCell
                iconName="hash"
                label="Serial No."
                value={asset.serial_number || "—"}
              />
            </View>
            <View style={{ width: "48%" }}>
              <DetailCell
                iconName="dollar-sign"
                label="Purchase Value"
                value={formatCurrency(asset.purchase_value)}
              />
            </View>
            <View style={{ width: "48%" }}>
              <DetailCell
                iconName="calendar"
                label="Purchased"
                value={formatDate(asset.purchase_date)}
              />
            </View>
            <View style={{ width: "48%" }}>
              <DetailCell
                iconName="refresh-cw"
                label="Assigned"
                value={formatDate(asset.assigned_at)}
                valueColor={asset.assigned_at ? foreground : "#8A8A82"}
              />
            </View>
          </View>

          {assignee ? (
            <View
              style={{
                backgroundColor: background,
                borderRadius: 16,
                padding: 16,
                marginBottom: 14,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 12,
                  color: mutedForeground,
                  marginBottom: 12,
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                }}
              >
                Current Assignee
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 14,
                    backgroundColor: "#FF5A1F",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Inter-SemiBold",
                      fontSize: 14,
                      color: "#FFFFFF",
                    }}
                  >
                    {initialsFromName(assignee.full_name)}
                  </Text>
                </View>
                <View>
                  <Text
                    style={{
                      fontFamily: "Inter-SemiBold",
                      fontSize: 15,
                      color: foreground,
                      marginBottom: 2,
                    }}
                  >
                    {assignee.full_name}
                  </Text>
                  <Text
                    style={{
                      fontFamily: "Inter-Medium",
                      fontSize: 12,
                      color: mutedForeground,
                    }}
                  >
                    {assignee.job_title || "—"} · {assignee.email}
                  </Text>
                </View>
              </View>
            </View>
          ) : null}

          {asset.notes ? (
            <View
              style={{
                backgroundColor: background,
                borderRadius: 16,
                padding: 16,
                marginBottom: 14,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                  marginBottom: 10,
                }}
              >
                <StyledFeather name="file-text" size={14} color="#8A8A82" />
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 12,
                    color: mutedForeground,
                    textTransform: "uppercase",
                    letterSpacing: 0.5,
                  }}
                >
                  Notes / Condition
                </Text>
              </View>
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 13,
                  color: foreground,
                  lineHeight: 20,
                }}
              >
                {asset.notes}
              </Text>
            </View>
          ) : null}
        </ScrollView>

        {canManage && !isRetired && (
          <View style={{ flexDirection: "row", gap: 10, marginTop: 8, flexWrap: "wrap" }}>
            {isAssigned && onReturn ? (
              <Pressable
                onPress={onReturn}
                style={({ pressed }) => ({
                  flex: 1,
                  opacity: pressed ? 0.9 : 1,
                  paddingVertical: 12,
                  paddingHorizontal: 14,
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
                <StyledFeather name="rotate-ccw" size={14} color="#16A34A" />
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 12,
                    color: "#16A34A",
                  }}
                >
                  Return
                </Text>
              </Pressable>
            ) : null}

            {!isAssigned && onAssign ? (
              <Pressable
                onPress={onAssign}
                style={({ pressed }) => ({
                  flex: 1,
                  opacity: pressed ? 0.9 : 1,
                  paddingVertical: 12,
                  paddingHorizontal: 14,
                  backgroundColor: "#FF5A1F",
                  borderRadius: 12,
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "row",
                  gap: 6,
                })}
              >
                <StyledFeather name="user-plus" size={14} color="#FFFFFF" />
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 12,
                    color: "#FFFFFF",
                  }}
                >
                  Assign
                </Text>
              </Pressable>
            ) : null}

            {!isDamaged && onMarkDamaged ? (
              <Pressable
                onPress={onMarkDamaged}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.9 : 1,
                  paddingVertical: 12,
                  paddingHorizontal: 14,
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
                <StyledFeather name="alert-triangle" size={14} color="#DC2626" />
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 12,
                    color: "#DC2626",
                  }}
                >
                  Damaged
                </Text>
              </Pressable>
            ) : null}

            {onRetire ? (
              <Pressable
                onPress={handleRetire}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.9 : 1,
                  paddingVertical: 12,
                  paddingHorizontal: 14,
                  backgroundColor: "rgba(107, 114, 128, 0.1)",
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: "rgba(107, 114, 128, 0.3)",
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "row",
                  gap: 6,
                })}
              >
                <StyledFeather name="archive" size={14} color="#6B7280" />
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 12,
                    color: "#6B7280",
                  }}
                >
                  Retire
                </Text>
              </Pressable>
            ) : null}
          </View>
        )}

        {canDelete && onDelete && (
          <Pressable
            onPress={handleDelete}
            style={({ pressed }) => ({
              opacity: pressed ? 0.9 : 1,
              marginTop: 10,
              paddingVertical: 12,
              paddingHorizontal: 14,
              backgroundColor: background,
              borderRadius: 12,
              borderWidth: 1.5,
              borderColor: "rgba(239, 68, 68, 0.3)",
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "row",
              gap: 6,
            })}
          >
            <StyledFeather name="trash-2" size={14} color="#DC2626" />
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 12,
                color: "#DC2626",
              }}
            >
              Delete Asset
            </Text>
          </Pressable>
        )}
      </View>
    </DetachedBottomSheet>
  );
};

export default AssetDetailSheet;
