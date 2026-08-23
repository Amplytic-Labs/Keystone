import React from "react";
import { View, Text, Pressable } from "react-native";
import { Chip, useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { Asset } from "./data";

const StyledFeather = withUniwind(Feather);

type AssetCardProps = {
  asset: Asset;
  isAdmin: boolean;
  onPress: () => void;
  onReturn?: () => void;
  onDispose?: () => void;
};

const formatCurrency = (value: number) =>
  value.toLocaleString("en-US", { minimumFractionDigits: 2 });

const AssetCard = ({
  asset,
  isAdmin,
  onPress,
  onReturn,
  onDispose,
}: AssetCardProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");
  const showActions = isAdmin && asset.status === "assigned";
  const isInactive = asset.assignee && !asset.assignee.active;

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
              <Text style={{ fontSize: 22 }}>{asset.emoji}</Text>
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
                {asset.id}
              </Text>
            </View>
          </View>

          <View style={{ alignItems: "flex-end", gap: 4, marginLeft: 12 }}>
            <Chip
              variant="secondary"
              animation="disable-all"
              style={{
                backgroundColor:
                  asset.status === "assigned"
                    ? "rgba(255, 90, 31, 0.12)"
                    : "rgba(138, 138, 130, 0.12)",
                paddingHorizontal: 0,
                paddingVertical: 0,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 11,
                  color:
                    asset.status === "assigned" ? "#FF5A1F" : "#8A8A82",
                }}
              >
                {asset.status === "assigned" ? "✓ Assigned" : "○ In Stock"}
              </Text>
            </Chip>

            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <View
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor:
                    asset.status === "in_stock" ? "#FF5A1F" : "#22C55E",
                }}
              />
              <View
                style={{
                  width: 12,
                  height: 2,
                  backgroundColor:
                    asset.status === "assigned" ||
                    asset.status === "returned" ||
                    asset.status === "disposed"
                      ? "#22C55E"
                      : "#D6D4CC",
                }}
              />
              <View
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor:
                    asset.status === "assigned"
                      ? "#FF5A1F"
                      : asset.status === "returned" ||
                        asset.status === "disposed"
                      ? "#22C55E"
                      : "#D6D4CC",
                }}
              />
              <View
                style={{
                  width: 12,
                  height: 2,
                  backgroundColor:
                    asset.status === "returned" || asset.status === "disposed"
                      ? "#22C55E"
                      : "#D6D4CC",
                }}
              />
              <View
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor:
                    asset.status === "returned"
                      ? "#22C55E"
                      : asset.status === "disposed"
                      ? "#EF4444"
                      : "#D6D4CC",
                }}
              />
            </View>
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
              maxWidth: 80,
            }}
          >
            {asset.serialNumber}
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
            {asset.purchaseDate}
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
            ${formatCurrency(asset.purchaseValue)}
          </Text>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
          <StyledFeather name="refresh-cw" size={12} color="#8A8A82" />
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 10,
              color: asset.assignedDate ? "#0E0F0C" : "#8A8A82",
            }}
          >
            {asset.assignedDate || "—"}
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
          {asset.assignee ? (
            <>
              <View
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 10,
                  backgroundColor: asset.assignee.active
                    ? "#FF5A1F"
                    : "#8A8A82",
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
                  {asset.assignee.initials}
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
                  {asset.assignee.name}
                </Text>
                <Text
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 10,
                    color: mutedForeground,
                  }}
                >
                  {asset.assignee.department}
                  {!asset.assignee.active && (
                    <Text style={{ color: "#EF4444", marginLeft: 4 }}>
                      {" • Inactive"}
                    </Text>
                  )}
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
              <Pressable
                onPress={(e) => {
                  e.stopPropagation?.();
                  onReturn?.();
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
              <Pressable
                onPress={(e) => {
                  e.stopPropagation?.();
                  onDispose?.();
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
                <StyledFeather name="trash-2" size={14} color="#EF4444" />
              </Pressable>
            </View>
          ) : (
            <StyledFeather name="chevron-right" size={18} color="#8A8A82" />
          )}
        </View>
      </View>

      {isInactive && (
        <View
          style={{
            marginHorizontal: 16,
            marginBottom: 16,
            backgroundColor: "#FFF8E6",
            borderRadius: 10,
            paddingVertical: 10,
            paddingHorizontal: 12,
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
          }}
        >
          <StyledFeather name="alert-triangle" size={14} color="#F59E0B" />
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 11,
              color: "#B45309",
              flex: 1,
            }}
          >
            Employee inactive — consider reassignment
          </Text>
        </View>
      )}
    </Pressable>
  );
};

export default AssetCard;
