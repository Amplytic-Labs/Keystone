import React, { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import FormField from "./FormField";
import type { AdminRole } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type Step2Data = {
  adminName: string;
  adminEmail: string;
  adminPhone: string;
  password: string;
  confirmPassword: string;
  role: AdminRole;
};

type Step2AdminSetupProps = {
  data: Step2Data;
  onUpdate: (field: string, value: string) => void;
};

type PwdStrength = {
  strength: number;
  label: string;
  color: string;
};

const getPasswordStrength = (pwd: string): PwdStrength => {
  if (!pwd) return { strength: 0, label: "", color: "#E3E0D7" };
  let score = 0;
  if (pwd.length >= 8) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  const labels = ["", "Weak", "Fair", "Good", "Strong"];
  const colors = ["#EF4444", "#F59E0B", "#84CC16", "#22C55E"];
  return {
    strength: score,
    label: labels[score],
    color: colors[score - 1] ?? "#E3E0D7",
  };
};

const Step2AdminSetup = ({ data, onUpdate }: Step2AdminSetupProps) => {
  const foreground = useThemeColor("foreground");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const pwdStrength = getPasswordStrength(data.password);

  const passwordEye = (
    <Pressable
      onPress={() => setShowPassword((s) => !s)}
      hitSlop={6}
      style={{ padding: 4 }}
    >
      <StyledFeather
        name={showPassword ? "eye-off" : "eye"}
        size={18}
        color="#8A8A82"
      />
    </Pressable>
  );

  const confirmEye = (
    <Pressable
      onPress={() => setShowConfirmPassword((s) => !s)}
      hitSlop={6}
      style={{ padding: 4 }}
    >
      <StyledFeather
        name={showConfirmPassword ? "eye-off" : "eye"}
        size={18}
        color="#8A8A82"
      />
    </Pressable>
  );

  const passwordCaption = data.password ? (
    <View style={{ gap: 6, marginTop: 4 }}>
      <View style={{ flexDirection: "row", gap: 4 }}>
        {[1, 2, 3, 4].map((i) => (
          <View
            key={i}
            style={{
              flex: 1,
              height: 4,
              borderRadius: 2,
              backgroundColor:
                i <= pwdStrength.strength ? pwdStrength.color : "#E3E0D7",
            }}
          />
        ))}
      </View>
      <Text
        style={{
          fontFamily: "Inter-Medium",
          fontSize: 12,
          color: pwdStrength.color,
        }}
      >
        {pwdStrength.label}
      </Text>
    </View>
  ) : null;

  const confirmMatched =
    data.confirmPassword && data.password === data.confirmPassword;
  const confirmMismatched =
    data.confirmPassword && data.password !== data.confirmPassword;

  const roles: { value: AdminRole; label: string; desc: string }[] = [
    { value: "owner", label: "Owner", desc: "Full access" },
    { value: "hr_manager", label: "HR Manager", desc: "HR and People ops" },
  ];

  return (
    <View style={{ gap: 14 }}>
      <FormField
        label="Full Name"
        value={data.adminName}
        onChangeText={(v) => onUpdate("adminName", v)}
        placeholder="John Smith"
        iconName="user"
        filled={!!data.adminName}
        trailingIcon={data.adminName ? "check" : null}
        trailingIconColor="#FF5A1F"
      />

      <FormField
        label="Work Email"
        value={data.adminEmail}
        onChangeText={(v) => onUpdate("adminEmail", v)}
        placeholder="john@acme.com"
        iconName="mail"
        keyboardType="email-address"
        filled={!!data.adminEmail}
        trailingIcon={data.adminEmail.includes("@") ? "check" : null}
        trailingIconColor="#FF5A1F"
      />

      <FormField
        label="Phone Number (Optional)"
        value={data.adminPhone}
        onChangeText={(v) => onUpdate("adminPhone", v)}
        placeholder="+1 (555) 000-0000"
        iconName="phone"
        keyboardType="phone-pad"
      />

      <FormField
        label="Create Password"
        value={data.password}
        onChangeText={(v) => onUpdate("password", v)}
        placeholder="Min. 8 characters"
        iconName="lock"
        secureTextEntry={!showPassword}
        filled={!!data.password}
        rightAction={passwordEye}
        caption={passwordCaption}
      />

      <FormField
        label="Confirm Password"
        value={data.confirmPassword}
        onChangeText={(v) => onUpdate("confirmPassword", v)}
        placeholder="Re-enter password"
        iconName="lock"
        secureTextEntry={!showConfirmPassword}
        filled={!!data.confirmPassword}
        rightAction={
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            {confirmEye}
            {confirmMatched && (
              <StyledFeather name="check-circle" size={18} color="#22C55E" />
            )}
            {confirmMismatched && (
              <StyledFeather name="alert-circle" size={18} color="#EF4444" />
            )}
          </View>
        }
      />

      <View style={{ flexDirection: "column", gap: 8 }}>
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 13,
            color: foreground,
            letterSpacing: 0.6,
            textTransform: "uppercase",
          }}
        >
          Your Role
        </Text>
        <View style={{ flexDirection: "row", gap: 10 }}>
          {roles.map((role) => {
            const isSelected = data.role === role.value;
            return (
              <Pressable
                key={role.value}
                onPress={() => onUpdate("role", role.value)}
                hitSlop={4}
                style={{ flex: 1 }}
              >
                <View
                  style={{
                    borderRadius: 16,
                    paddingHorizontal: 16,
                    paddingVertical: 14,
                    backgroundColor: isSelected ? "#0E0F0C" : "#FFFFFF",
                    borderWidth: 1,
                    borderColor: isSelected ? "transparent" : "#E3E0D7",
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                      marginBottom: 4,
                    }}
                  >
                    <StyledFeather
                      name="shield"
                      size={16}
                      color={isSelected ? "#FFFFFF" : "#0E0F0C"}
                    />
                    <Text
                      style={{
                        fontFamily: "Inter-SemiBold",
                        fontSize: 14,
                        color: isSelected ? "#FFFFFF" : "#0E0F0C",
                      }}
                    >
                      {role.label}
                    </Text>
                  </View>
                  <Text
                    style={{
                      fontFamily: "Inter-Regular",
                      fontSize: 12,
                      color: isSelected ? "#FFFFFF" : "#8A8A82",
                      opacity: isSelected ? 0.7 : 1,
                      marginLeft: 24,
                    }}
                  >
                    {role.desc}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
};

export default Step2AdminSetup;
