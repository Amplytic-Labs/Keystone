import React from "react";
import { View, Text, Pressable } from "react-native";
import { Chip, useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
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

type AssetCardProps = {
  asset: AssetRow;
  assignee?: UserProfileRow | null;
  canManage: boolean;
  onPress: () => void;
  onReturn?: () => void;
  onMarkDamaged?: () => void;
};

const AssetCard = ({
  asset,
  assignee,
  canManage,
  onPress,
  onReturn,
  onMarkDamaged,
}: AssetCardProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");
  const showActions = canManage && asset.status === "assigned";
  const statusColor = STATUS_COLORS[asset.status] || STATUS_COLORS.available;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        opacity: pressed ? 0.97 : 1,
        backgroundColor: surface,
        borderRadius: 24,
        overflow: "hidden",
      })}
    >
      <View style={{ padding: 16, paddingBottom: 0 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-start",
            justifyContent: "space-between",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              flex: 1,
            }}
          >
            <View
              style={{
                width: 48,
                height: 48,
                backgroundColor: surfaceSecondary,
                borderRadius: 16,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 22 }}>{categoryEmoji(asset.category)}</Text>
            </View>

            <View style={{ flex: 1, minWidth: 0 }}>
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: "SpaceGrotesk-SemiBold",
                  fontSize: 15,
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
                }}
              >
                {categoryEmoji(asset.category)} · {formatDate(asset.created_at)}
              </Text>
            </View>
          </View>

          <View style={{ alignItems: "flex-end", gap: 4, marginLeft: 12 }}>
            <Chip
              variant="secondary"
              animation="disable-all"
              style={{
                backgroundColor: statusColor.bg,
                paddingHorizontal: 0,
                paddingVertical: 0,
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
            </Chip>
          </View>
        </View>
      </View>

      <View
        style={{
          height: 1,
          backgroundColor: background,
          marginVertical: 12,
          marginHorizontal: 16,
        }}
      />

      <View
        style={{
          paddingHorizontal: 16,
          flexDirection: "row",
          flexWrap: "wrap",
          rowGap: 8,
          columnGap: 16,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
          <StyledFeather name="hash" size={12} color="#8A8A82" />
          <Text
            numberOfLines={1}
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 10,
              color: foreground,
              maxWidth: 110,
            }}
          >
            {asset.serial_number || "—"}
          </Text>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
          <StyledFeather name="calendar" size={12} color="#8A8A82" />
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 10,
              color: foreground,
            }}
          >
            {formatDate(asset.purchase_date)}
          </Text>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
          <StyledFeather name="dollar-sign" size={12} color="#8A8A82" />
          <Text
            style={{
              fontFamily: "SpaceGrotesk-SemiBold",
              fontSize: 11,
              color: foreground,
            }}
          >
            {formatCurrency(asset.purchase_value)}
          </Text>
        </View>
      </View>

      <View
        style={{
          height: 1,
          backgroundColor: background,
          marginVertical: 12,
          marginHorizontal: 16,
        }}
      />

      <View
        style={{
          paddingHorizontal: 16,
          paddingBottom: 16,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            flex: 1,
            minWidth: 0,
          }}
        >
          {assignee ? (
            <>
              <View
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 10,
                  backgroundColor: "#FF5A1F",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 10,
                    color: "#FFFFFF",
                  }}
                >
                  {initialsFromName(assignee.full_name)}
                </Text>
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text
                  numberOfLines={1}
                  style={{
                    fontFamily: "Inter-Medium",
                    fontSize: 12,
                    color: foreground,
                  }}
                >
                  {assignee.full_name}
                </Text>
                <Text
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 10,
                    color: mutedForeground,
                  }}
                  numberOfLines={1}
                >
                  {assignee.job_title || "—"}
                </Text>
              </View>
            </>
          ) : (
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 12,
                color: mutedForeground,
              }}
            >
              Unassigned
            </Text>
          )}
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginLeft: 12 }}>
          {showActions ? (
            <View style={{ flexDirection: "row", gap: 6 }}>
              {onReturn && (
                <Pressable
                  onPress={(e) => {
                    e.stopPropagation?.();
                    onReturn();
                  }}
                  style={{
                    height: 32,
                    paddingHorizontal: 10,
                    backgroundColor: "#F0FDF4",
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor: "#BBF7D0",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <StyledFeather name="rotate-ccw" size={14} color="#22C55E" />
                </Pressable>
              )}
              {onMarkDamaged && (
                <Pressable
                  onPress={(e) => {
                    e.stopPropagation?.();
                    onMarkDamaged();
                  }}
                  style={{
                    height: 32,
                    paddingHorizontal: 10,
                    backgroundColor: "#FEF2F2",
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor: "#FECACA",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <StyledFeather name="alert-triangle" size={14} color="#EF4444" />
                </Pressable>
              )}
            </View>
          ) : (
            <StyledFeather name="chevron-right" size={18} color="#8A8A82" />
          )}
        </View>
      </View>
    </Pressable>
  );
};

export default AssetCard;
