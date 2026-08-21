import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { Dialog, useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { Asset } from "./data";

const StyledFeather = withUniwind(Feather);

type AssetDetailDialogProps = {
  asset: Asset | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  isAdmin: boolean;
};

const formatCurrency = (value: number) =>
  value.toLocaleString("en-US", { minimumFractionDigits: 2 });

const DetailCell = ({
  iconName,
  label,
  value,
  valueColor,
}: {
  iconName: "hash" | "dollar-sign" | "calendar" | "refresh-cw";
  label: string;
  value: string;
  valueColor?: string;
}) => {
  const background = useThemeColor("background");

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
          color: valueColor || "#0E0F0C",
        }}
      >
        {value}
      </Text>
    </View>
  );
};

const AssetDetailDialog = ({
  asset,
  isOpen,
  onOpenChange,
  isAdmin,
}: AssetDetailDialogProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");
  if (!asset) return null;
  const isInactive = asset.assignee && !asset.assignee.active;
  const showActions = isAdmin && asset.status === "assigned";

  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} animation="disable-all">
      <Dialog.Portal>
        <Dialog.Overlay />
        <Dialog.Content
          style={{
            backgroundColor: surface,
            borderRadius: 24,
            padding: 24,
            maxHeight: "85%",
          }}
        >
          <Dialog.Close variant="ghost" />

          <View
            style={{
              flexDirection: "row",
              alignItems: "flex-start",
              marginBottom: 20,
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
              <Text style={{ fontSize: 26 }}>{asset.emoji}</Text>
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
                  fontSize: 13,
                  color: mutedForeground,
                }}
              >
                {asset.id}
              </Text>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 400 }}>
            {isInactive && (
              <View
                style={{
                  backgroundColor: "#FFF3E0",
                  borderWidth: 1,
                  borderColor: "#FFB74D",
                  borderRadius: 16,
                  padding: 14,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                  marginBottom: 20,
                }}
              >
                <StyledFeather name="alert-triangle" size={20} color="#FF8F00" />
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontFamily: "Inter-SemiBold",
                      fontSize: 13,
                      color: "#E65100",
                      marginBottom: 2,
                    }}
                  >
                    Employee Inactive
                  </Text>
                  <Text
                    style={{
                      fontFamily: "Inter-Regular",
                      fontSize: 11,
                      color: "#BF360C",
                    }}
                  >
                    {asset.assignee?.name} is no longer active. Consider
                    reassigning this asset.
                  </Text>
                </View>
              </View>
            )}

            <View
              style={{
                backgroundColor: background,
                borderRadius: 16,
                padding: 16,
                marginBottom: 20,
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
                Status Flow
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                {[
                  { key: "in_stock", label: "in stock" },
                  { key: "assigned", label: "assigned" },
                  { key: "returned", label: "returned" },
                ].map((step, idx) => {
                  const isCurrent = step.key === asset.status;
                  return (
                    <View
                      key={step.key}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        flex: idx === 2 ? 0 : 1,
                      }}
                    >
                      <View
                        style={{
                          alignItems: "center",
                          gap: 4,
                        }}
                      >
                        <StyledFeather
                          name={isCurrent ? "check-circle" : "circle"}
                          size={20}
                          color={isCurrent ? "#FF5A1F" : "#D6D4CC"}
                        />
                        <Text
                          style={{
                            fontFamily: isCurrent
                              ? "Inter-SemiBold"
                              : "Inter-Medium",
                            fontSize: 10,
                            color: isCurrent ? "#FF5A1F" : "#8A8A82",
                            textTransform: "capitalize",
                          }}
                        >
                          {step.label.replace("_", " ")}
                        </Text>
                      </View>
                      {idx < 2 && (
                        <View
                          style={{
                            flex: 1,
                            height: 2,
                            backgroundColor: "#D6D4CC",
                            marginHorizontal: 8,
                            marginTop: -14,
                          }}
                        />
                      )}
                    </View>
                  );
                })}
              </View>
            </View>

            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 12,
                marginBottom: 20,
              }}
            >
              <View style={{ width: "48%" }}>
                <DetailCell
                  iconName="hash"
                  label="Serial No."
                  value={asset.serialNumber}
                />
              </View>
              <View style={{ width: "48%" }}>
                <DetailCell
                  iconName="dollar-sign"
                  label="Purchase Value"
                  value={`$${formatCurrency(asset.purchaseValue)}`}
                />
              </View>
              <View style={{ width: "48%" }}>
                <DetailCell
                  iconName="calendar"
                  label="Purchased"
                  value={asset.purchaseDate}
                />
              </View>
              <View style={{ width: "48%" }}>
                <DetailCell
                  iconName="refresh-cw"
                  label="Assigned"
                  value={asset.assignedDate || "Not assigned"}
                  valueColor={asset.assignedDate ? "#0E0F0C" : "#8A8A82"}
                />
              </View>
            </View>

            {asset.assignee && (
              <View
                style={{
                  backgroundColor: background,
                  borderRadius: 16,
                  padding: 16,
                  marginBottom: 20,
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
                        fontSize: 14,
                        color: "#FFFFFF",
                      }}
                    >
                      {asset.assignee.initials}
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
                      {asset.assignee.name}
                    </Text>
                    <Text
                      style={{
                        fontFamily: "Inter-Medium",
                        fontSize: 12,
                        color: mutedForeground,
                      }}
                    >
                      {asset.assignee.department}
                      {!asset.assignee.active && (
                        <Text
                          style={{ color: "#EF4444", marginLeft: 8, fontFamily: "Inter-SemiBold", fontWeight: "600" }}
                        >
                          {" • Inactive"}
                        </Text>
                      )}
                    </Text>
                  </View>
                </View>
              </View>
            )}

            <View
              style={{
                backgroundColor: background,
                borderRadius: 16,
                padding: 16,
                marginBottom: 20,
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

            {showActions && (
              <View style={{ flexDirection: "row", gap: 12 }}>
                <Pressable
                  style={{
                    flex: 1,
                    height: 48,
                    backgroundColor: background,
                    borderRadius: 14,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                  }}
                >
                  <StyledFeather name="rotate-ccw" size={18} color="#22C55E" />
                  <Text
                    style={{
                      fontFamily: "Inter-SemiBold",
                      fontSize: 14,
                      color: "#22C55E",
                    }}
                  >
                    Return to Stock
                  </Text>
                </Pressable>
                <Pressable
                  style={{
                    flex: 1,
                    height: 48,
                    backgroundColor: surface,
                    borderRadius: 14,
                    borderWidth: 1.5,
                    borderColor: "#EF4444",
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                  }}
                >
                  <StyledFeather name="trash-2" size={18} color="#EF4444" />
                  <Text
                    style={{
                      fontFamily: "Inter-SemiBold",
                      fontSize: 14,
                      color: "#EF4444",
                    }}
                  >
                    Dispose
                  </Text>
                </Pressable>
              </View>
            )}
          </ScrollView>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog>
  );
};

export default AssetDetailDialog;
