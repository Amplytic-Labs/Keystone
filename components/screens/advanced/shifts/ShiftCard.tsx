import React from "react";
import { View, Text, Pressable } from "react-native";
import { Card, useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { ShiftRow, OrgUserRow, DepartmentRow, LocationRow } from "./data";
import { shiftColor, shiftBadgeTextColor, shiftLabel, shiftTimeDisplay, colorForUser, initialsFromName } from "./data";

const StyledFeather = withUniwind(Feather);

type ShiftCardProps = {
  shift: ShiftRow;
  user?: OrgUserRow | null;
  department?: DepartmentRow | null;
  location?: LocationRow | null;
  canManage?: boolean;
  onPress?: () => void;
  onSwap?: () => void;
};

const ShiftCard = ({ shift, user, department, location, canManage, onPress, onSwap }: ShiftCardProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const backgroundColor = shiftColor(shift.shift_type);
  const badgeTextColor = shiftBadgeTextColor(shift.shift_type);
  const label = shiftLabel(shift.shift_type);
  const isMorning = shift.shift_type?.toLowerCase() === "morning";

  return (
    <Card
      className="bg-surface"
      style={{
        borderRadius: 20,
        padding: 16,
        marginBottom: 12,
        flexDirection: "row",
        gap: 14,
        alignItems: "flex-start",
      }}
    >
      <Pressable
        onPress={onPress}
        disabled={!onPress}
        style={{ flexDirection: "row", flex: 1, gap: 14, alignItems: "flex-start" }}
      >
        <View style={{ alignItems: "center", minWidth: 52 }}>
          <StyledFeather name="clock" size={16} color="#8A8A82" />
          <View style={{ marginTop: 6, alignItems: "center" }}>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-SemiBold",
                fontSize: 14,
                color: foreground,
                lineHeight: 18,
              }}
            >
              {shiftTimeDisplay(shift.start_time)}
            </Text>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Regular",
                fontSize: 12,
                color: mutedForeground,
                lineHeight: 16,
              }}
            >
              {shiftTimeDisplay(shift.end_time)}
            </Text>
          </View>
        </View>

        <View style={{ flex: 1, gap: 10 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flexShrink: 1 }}>
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: colorForUser(shift.user_id),
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{
                    fontFamily: "SpaceGrotesk-SemiBold",
                    fontSize: 12,
                    color: isMorning ? "#FFFFFF" : "#0E0F0C",
                  }}
                >
                  {initialsFromName(user?.full_name)}
                </Text>
              </View>
              <View style={{ flexShrink: 1 }}>
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 13,
                    color: foreground,
                    lineHeight: 18,
                  }}
                  numberOfLines={1}
                >
                  {user?.full_name || "Unassigned"}
                </Text>
                <Text
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 11,
                    color: mutedForeground,
                    lineHeight: 14,
                  }}
                  numberOfLines={1}
                >
                  {department?.name || "—"}
                </Text>
              </View>
            </View>

            <View
              style={{
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 20,
                backgroundColor: backgroundColor,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 10,
                  letterSpacing: 0.5,
                  color: badgeTextColor,
                  textTransform: "capitalize",
                }}
              >
                {label}
              </Text>
            </View>
          </View>

          {shift.notes ? (
            <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 6 }}>
              <StyledFeather name="file-text" size={12} color="#8A8A82" />
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 11,
                  color: mutedForeground,
                  flex: 1,
                }}
                numberOfLines={2}
              >
                {shift.notes}
              </Text>
            </View>
          ) : null}

          {location?.name ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <StyledFeather name="map-pin" size={12} color="#8A8A82" />
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 11,
                  color: mutedForeground,
                }}
              >
                {location.name}
              </Text>
            </View>
          ) : null}
        </View>
      </Pressable>

      {canManage && onSwap ? (
        <Pressable
          onPress={onSwap}
          hitSlop={8}
          style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1, marginTop: 4 })}
        >
          <StyledFeather name="refresh-cw" size={16} color="#8A8A82" />
        </Pressable>
      ) : null}
    </Card>
  );
};

export default ShiftCard;
