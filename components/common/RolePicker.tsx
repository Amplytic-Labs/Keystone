import React, { useState, type ComponentProps } from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useRole, type UserRole } from "./RoleContext";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type IconName = ComponentProps<typeof Feather>["name"];

type RoleOption = {
  id: UserRole;
  label: string;
  description: string;
  iconName: IconName;
  bgColor: string;
  iconColor: string;
};

const ROLE_OPTIONS: RoleOption[] = [
  {
    id: "admin",
    label: "Admin",
    description: "Full access & controls",
    iconName: "shield",
    bgColor: "#0E0F0C",
    iconColor: "#FFFFFF",
  },
  {
    id: "hr",
    label: "HR Manager",
    description: "People & operations",
    iconName: "briefcase",
    bgColor: "#FF5A1F",
    iconColor: "#FFFFFF",
  },
  {
    id: "employee",
    label: "Employee",
    description: "Self-service view",
    iconName: "user",
    bgColor: "#EBE8E0",
    iconColor: "#0E0F0C",
  },
];

const RolePicker = () => {
  const border = useThemeColor("border");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const separator = useThemeColor("separator");
  const [isOpen, setIsOpen] = useState(false);
  const { userRole, setUserRole } = useRole();

  const currentRole =
    ROLE_OPTIONS.find((r) => r.id === userRole) || ROLE_OPTIONS[2];

  const selectRole = (role: UserRole) => {
    setUserRole(role);
    setIsOpen(false);
  };

  return (
    <>
      <View
        style={{
          position: "absolute",
          top: 80,
          right: 16,
          zIndex: 9999,
        }}
      >
        <View style={{ alignItems: "flex-end", gap: 8 }}>
          {isOpen && (
            <View
              style={{
                backgroundColor: surface,
                borderRadius: 20,
                padding: 8,
                minWidth: 240,
                shadowColor: "#000000",
                shadowOpacity: 0.15,
                shadowRadius: 24,
                shadowOffset: { width: 0, height: 12 },
                elevation: 16,
                borderWidth: 1,
                borderColor: border,
              }}
            >
              <View
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  borderBottomWidth: 1,
                  borderBottomColor: separator,
                  marginBottom: 4,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 11,
                    letterSpacing: 1,
                    textTransform: "uppercase",
                    color: mutedForeground,
                  }}
                >
                  Simulate View As
                </Text>
              </View>

              {ROLE_OPTIONS.map((role) => {
                const isActive = userRole === role.id;
                return (
                  <Pressable
                    key={role.id}
                    onPress={() => selectRole(role.id)}
                    style={({ pressed }) => ({
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 12,
                      paddingHorizontal: 14,
                      paddingVertical: 12,
                      borderRadius: 14,
                      backgroundColor: isActive
                        ? "#F4F2EC"
                        : pressed
                        ? "#FAFAF8"
                        : "transparent",
                      borderWidth: isActive ? 1 : 0,
                      borderColor: isActive ? "#0E0F0C" : "transparent",
                    })}
                  >
                    <View
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        backgroundColor: role.bgColor,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <StyledFeather
                        name={role.iconName}
                        size={18}
                        color={role.iconColor}
                      />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontFamily: "Inter-SemiBold",
                          fontSize: 13,
                          color: foreground,
                          lineHeight: 18,
                        }}
                      >
                        {role.label}
                      </Text>
                      <Text
                        style={{
                          fontFamily: "Inter-Regular",
                          fontSize: 11,
                          color: mutedForeground,
                          lineHeight: 14,
                        }}
                      >
                        {role.description}
                      </Text>
                    </View>

                    {isActive && (
                      <View
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: "#FF5A1F",
                        }}
                      />
                    )}
                  </Pressable>
                );
              })}

              <View
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                  borderTopWidth: 1,
                  borderTopColor: separator,
                  marginTop: 4,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 10,
                    color: "#B8B8B0",
                    textAlign: "center",
                  }}
                >
                  Changes reflect across all screens
                </Text>
              </View>
            </View>
          )}

          <Pressable
            onPress={() => setIsOpen(!isOpen)}
            style={({ pressed }) => ({
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              backgroundColor: surface,
              borderRadius: 9999,
              paddingHorizontal: 16,
              paddingVertical: 10,
              height: 44,
              shadowColor: "#000000",
              shadowOpacity: 0.08,
              shadowRadius: 16,
              shadowOffset: { width: 0, height: 4 },
              elevation: 8,
              borderWidth: 1,
              borderColor: border,
              opacity: pressed ? 0.9 : 1,
            })}
          >
            <View
              style={{
                width: 26,
                height: 26,
                borderRadius: 8,
                backgroundColor: currentRole.bgColor,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <StyledFeather
                name={currentRole.iconName}
                size={14}
                color={currentRole.iconColor}
              />
            </View>
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 13,
                color: foreground,
                letterSpacing: 0.2,
              }}
            >
              {currentRole.label}
            </Text>
            <StyledFeather
              name={isOpen ? "chevron-up" : "chevron-down"}
              size={16}
              color="#8A8A82"
            />
          </Pressable>
        </View>
      </View>

      {isOpen && (
        <Pressable
          onPress={() => setIsOpen(false)}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "transparent",
            zIndex: 9998,
          }}
        />
      )}
    </>
  );
};

export default RolePicker;
