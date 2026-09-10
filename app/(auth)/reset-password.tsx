import React, { useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, ActivityIndicator } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { BackButton } from "@/components/common/BackButton";
import { account, teams } from "@/components/common/SessionProvider";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

export default function ResetPasswordScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { userId, secret } = useLocalSearchParams<{ userId: string; secret: string }>();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  const accent = useThemeColor("accent");

  const validatePassword = (pwd: string): string | null => {
    if (pwd.length < 8) return "Password must be at least 8 characters.";
    if (!/[A-Z]/.test(pwd)) return "Password must contain at least one uppercase letter.";
    if (!/[a-z]/.test(pwd)) return "Password must contain at least one lowercase letter.";
    if (!/[0-9]/.test(pwd)) return "Password must contain at least one number.";
    if (!/[^A-Za-z0-9]/.test(pwd)) return "Password must contain at least one special character.";
    return null;
  };

  const handleReset = async () => {
    setError(null);

    const validationError = validatePassword(newPassword);
    if (validationError) {
      setError(validationError);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!userId || !secret) {
      setExpired(true);
      return;
    }

    setLoading(true);
    try {
      // Step 1: Update the password via the recovery secret
      await account.updateRecovery({ userId, secret, password: newPassword });

      // Step 2: Auto-login (create a new session with the new password)
      // We need the email to login — but we don't have it from the params.
      // Appwrite's updateRecovery doesn't return the email.
      // Option: just redirect to login with a success toast.
      // OR: the user is already logged in (if they clicked the link from within the app).
      // For now, redirect to login — the user logs in with their new password.

      router.replace("/(auth)/login");
    } catch (err: any) {
      const msg = err?.message || "";
      if (err.code === 400 || msg.includes("invalid") || msg.includes("expired")) {
        setExpired(true);
      } else {
        setError(err.message || "Failed to reset password. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 }}>
            <BackButton onPress={() => router.back()} />
          </View>

          <View style={{ paddingHorizontal: 28, paddingTop: 32, flex: 1 }}>
            {!expired ? (
              <>
                <View style={{ alignItems: "center", marginBottom: 40 }}>
                  <View
                    style={{
                      width: 72,
                      height: 72,
                      borderRadius: 24,
                      backgroundColor: "rgba(255, 90, 31, 0.1)",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: 20,
                    }}
                  >
                    <StyledFeather name="lock" size={32} color="#FF5A1F" />
                  </View>
                  <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 28, color: foreground, letterSpacing: -0.5, marginBottom: 8 }}>
                    Reset Password
                  </Text>
                  <Text style={{ fontFamily: "Inter-Regular", fontSize: 14, color: mutedForeground, textAlign: "center", lineHeight: 20 }}>
                    Enter your new password below.
                  </Text>
                </View>

                <View style={{ marginBottom: 16 }}>
                  <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground, marginBottom: 8, paddingLeft: 4 }}>
                    New Password
                  </Text>
                  <View
                    style={{
                      height: 54,
                      flexDirection: "row",
                      alignItems: "center",
                      paddingLeft: 18,
                      paddingRight: 16,
                      backgroundColor: surface,
                      borderRadius: 16,
                      borderWidth: 2,
                      borderColor: border,
                    }}
                  >
                    <StyledFeather name="lock" size={18} color="#8A8A82" />
                    <TextInput
                      value={newPassword}
                      onChangeText={setNewPassword}
                      placeholder="••••••••"
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      placeholderTextColor="#C4C4BE"
                      selectionColor="#FF5A1F"
                      style={{ flex: 1, marginLeft: 12, fontFamily: "Inter-Regular", fontSize: 15, color: foreground }}
                    />
                    <Pressable onPress={() => setShowPassword((s) => !s)} hitSlop={8}>
                      <StyledFeather name={showPassword ? "eye-off" : "eye"} size={18} color="#8A8A82" />
                    </Pressable>
                  </View>
                </View>

                <View style={{ marginBottom: 24 }}>
                  <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground, marginBottom: 8, paddingLeft: 4 }}>
                    Confirm Password
                  </Text>
                  <View
                    style={{
                      height: 54,
                      flexDirection: "row",
                      alignItems: "center",
                      paddingLeft: 18,
                      paddingRight: 16,
                      backgroundColor: surface,
                      borderRadius: 16,
                      borderWidth: 2,
                      borderColor: border,
                    }}
                  >
                    <StyledFeather name="lock" size={18} color="#8A8A82" />
                    <TextInput
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      placeholder="••••••••"
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      placeholderTextColor="#C4C4BE"
                      selectionColor="#FF5A1F"
                      style={{ flex: 1, marginLeft: 12, fontFamily: "Inter-Regular", fontSize: 15, color: foreground }}
                    />
                  </View>
                </View>

                {error && (
                  <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: "#EF4444", marginBottom: 16 }}>
                    {error}
                  </Text>
                )}

                <Pressable
                  onPress={handleReset}
                  disabled={loading || !newPassword || !confirmPassword}
                  style={({ pressed }) => ({
                    width: "100%",
                    height: 56,
                    backgroundColor: "#0E0F0C",
                    borderRadius: 18,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 10,
                    opacity: pressed ? 0.92 : loading || !newPassword || !confirmPassword ? 0.5 : 1,
                  })}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 15, color: "#FFFFFF", letterSpacing: 0.3 }}>
                      Reset Password
                    </Text>
                  )}
                </Pressable>
              </>
            ) : (
              <View style={{ alignItems: "center", paddingVertical: 20 }}>
                <View
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 32,
                    backgroundColor: "#EF4444",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 20,
                  }}
                >
                  <StyledFeather name="x" size={32} color="#FFFFFF" />
                </View>
                <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 22, color: foreground, marginBottom: 8 }}>
                  Link Expired
                </Text>
                <Text style={{ fontFamily: "Inter-Regular", fontSize: 14, color: mutedForeground, textAlign: "center", lineHeight: 20, marginBottom: 24 }}>
                  This password reset link has expired or is invalid. Please request a new one.
                </Text>
                <Pressable
                  onPress={() => router.replace("/(auth)/forgot-password")}
                  style={({ pressed }) => ({
                    height: 48,
                    paddingHorizontal: 32,
                    backgroundColor: "#0E0F0C",
                    borderRadius: 14,
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: pressed ? 0.92 : 1,
                  })}
                >
                  <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FFFFFF" }}>Request New Link</Text>
                </Pressable>
              </View>
            )}
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
