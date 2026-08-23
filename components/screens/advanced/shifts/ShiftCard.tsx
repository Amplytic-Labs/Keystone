import React from "react";
import { View, Text } from "react-native";
import { Card, useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import {
  getAvatarColor,
  getAvatarTextColor,
  getShiftColor,
  type Shift,
} from "./data";

const StyledFeather = withUniwind(Feather);

type ShiftCardProps = {
  shift: Shift;
};

const ShiftCard = ({ shift }: ShiftCardProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const shiftColor = getShiftColor(shift.type);
  const isMorning = shift.type === "Morning";
  const badgeTextColor = isMorning ? "#FFFFFF" : "#0E0F0C";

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
            {shift.timeStart}
          </Text>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Regular",
              fontSize: 12,
              color: mutedForeground,
              lineHeight: 16,
            }}
          >
            {shift.timeEnd}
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
                backgroundColor: getAvatarColor(shift.employeeInitials),
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-SemiBold",
                  fontSize: 12,
                  color: getAvatarTextColor(shift.employeeInitials),
                }}
              >
                {shift.employeeInitials}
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
                {shift.employeeName}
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
                {shift.department}
              </Text>
            </View>
          </View>

          <View
            style={{
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 20,
              backgroundColor: shiftColor,
            }}
          >
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 10,
                letterSpacing: 0.5,
                color: badgeTextColor,
              }}
            >
              {shift.type}
            </Text>
          </View>
        </View>

        {shift.location ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <StyledFeather name="map-pin" size={12} color="#8A8A82" />
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 11,
                color: mutedForeground,
              }}
            >
              {shift.location}
            </Text>
          </View>
        ) : null}
      </View>
    </Card>
  );
};

export default ShiftCard;
