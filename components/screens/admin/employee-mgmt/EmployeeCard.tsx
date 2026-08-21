import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import StatusBadge from "./StatusBadge";
import { ACTION_ITEMS } from "./data";
import type { ActionItem, Employee } from "./types";

const StyledFeather = withUniwind(Feather);

type EmployeeCardProps = {
  employee: Employee;
  isExpanded: boolean;
  onToggle: (employee: Employee) => void;
  onAction: (action: ActionItem, employee: Employee) => void;
};

const VARIANT_COLORS: Record<
  ActionItem["variant"],
  { text: string; bg: string; border: string }
> = {
  default: {
    text: "#0E0F0C",
    bg: "#FFFFFF",
    border: "#E3E0D7",
  },
  danger: {
    text: "#DC2626",
    bg: "#FFF5F5",
    border: "#FECACA",
  },
  success: {
    text: "#16A34A",
    bg: "#F0FDF4",
    border: "#BBF7D0",
  },
};

const EmployeeCard = ({
  employee,
  isExpanded,
  onToggle,
  onAction,
}: EmployeeCardProps) => {
  return (
    <View>
      <Pressable
        onPress={() => onToggle(employee)}
        hitSlop={4}
        style={({ pressed }) => ({ opacity: pressed ? 0.95 : 1 })}
      >
        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            borderBottomLeftRadius: isExpanded ? 0 : 24,
            borderBottomRightRadius: isExpanded ? 0 : 24,
            paddingVertical: 16,
            paddingHorizontal: 20,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 14, flex: 1 }}>
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: employee.avatarColor,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-SemiBold",
                  fontSize: 14,
                  color: "#FFFFFF",
                }}
              >
                {employee.initials}
              </Text>
            </View>
            <View style={{ gap: 4, flex: 1 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Text
                  style={{
                    fontFamily: "SpaceGrotesk-SemiBold",
                    fontSize: 15,
                    color: "#0E0F0C",
                    lineHeight: 20,
                  }}
                  numberOfLines={1}
                >
                  {employee.name}
                </Text>
                <StatusBadge status={employee.status} />
              </View>
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 12,
                  color: "#8A8A82",
                }}
                numberOfLines={1}
              >
                {employee.role} · {employee.department}
              </Text>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <Text
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 11,
                    color: "#8A8A82",
                  }}
                >
                  {employee.employeeId}
                </Text>
                <View
                  style={{
                    backgroundColor: "#F4F2EC",
                    borderRadius: 6,
                    paddingVertical: 2,
                    paddingHorizontal: 8,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "SpaceGrotesk-Medium",
                      fontSize: 11,
                      color: "#0E0F0C",
                    }}
                  >
                    {employee.salaryDisplay}
                  </Text>
                </View>
              </View>
            </View>
          </View>
          <StyledFeather
            name={isExpanded ? "chevron-up" : "chevron-down"}
            size={18}
            color={isExpanded ? "#0E0F0C" : "#8A8A82"}
          />
        </View>
      </Pressable>

      {isExpanded && (
        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderBottomLeftRadius: 24,
            borderBottomRightRadius: 24,
            paddingVertical: 16,
            paddingHorizontal: 20,
            gap: 10,
            borderTopWidth: 1,
            borderTopColor: "#F4F2EC",
          }}
        >
          {ACTION_ITEMS.map((item) => {
            const variant = VARIANT_COLORS[item.variant];
            return (
              <Pressable
                key={item.action}
                onPress={() => onAction(item, employee)}
                hitSlop={4}
                style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                    paddingVertical: 12,
                    paddingHorizontal: 16,
                    backgroundColor: variant.bg,
                    borderWidth: 1,
                    borderColor: variant.border,
                    borderRadius: 14,
                  }}
                >
                  <StyledFeather name={item.iconName} size={18} color={variant.text} />
                  <Text
                    style={{
                      fontFamily: "Inter-Medium",
                      fontSize: 13,
                      color: variant.text,
                      flex: 1,
                      textAlign: "left",
                    }}
                  >
                    {item.label}
                  </Text>
                  <StyledFeather name="chevron-right" size={16} color="#8A8A82" />
                </View>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
};

export default EmployeeCard;
