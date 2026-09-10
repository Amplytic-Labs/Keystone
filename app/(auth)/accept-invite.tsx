import React, { useState, useEffect } from "react";
import { apiUrl } from "@/lib/api-url";
import { View, Text, TextInput, Pressable, ScrollView, ActivityIndicator, Linking } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { BackButton } from "@/components/common/BackButton";
import { KeystoneLogo } from "@/components/common/KeystoneLogo";
import { account, teams, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { ID, Query } from "react-native-appwrite";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

export default function AcceptInviteScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { teamId, membershipId, secret } = useLocalSearchParams<{
    teamId: string;
    membershipId: string;
    secret: string;
  }>();

  const [step, setStep] = useState<"loading" | "new_user" | "existing_user" | "error" | "success">("loading");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");

  useEffect(() => {
    async function checkAuthState() {
      try {
        // Check if user is already authenticated
        const currentUser = await account.get();

        // User is authenticated — check multi-team rejection
        const teamList = await teams.list({});
        if (teamList.total > 0) {
          setError("This account is already associated with another company. To join this company, your previous employer must complete your offboarding first, or use a different email address.");
          setStep("error");
          return;
        }

        // Check users table for orphan rows (non-terminated)
        const orphanRows = await tablesDB.listRows({
          databaseId: DATABASE_ID, tableId: "users", queries: [
            Query.equal("$id", currentUser.$id),
            Query.notEqual("employment_status", "terminated"),
          ],
        });
        if (orphanRows.rows.length > 0) {
          setError("Your previous employer must complete your offboarding first.");
          setStep("error");
          return;
        }

        // User is authenticated and not in any team — accept the membership directly
        setStep("existing_user");
      } catch (err: any) {
        // 401 = not authenticated → new user flow
        // Other errors (network, 500) → show error, don't assume new user
        if (err?.code === 401) {
          setStep("new_user");
        } else {
          setError("Network error. Please check your connection and try again.");
          setStep("error");
        }
      }
    }
    checkAuthState();
  }, []);

  const handleNewUserAccept = async () => {
    setError(null);
    setLoading(true);
    try {
      if (!password || !fullName || !email) {
        setError("Please fill in all fields.");
        return;
      }

      if (password.length < 8) {
        setError("Password must be at least 8 characters.");
        return;
      }

      // Step 1: Create the Appwrite account
      const newUser = await account.create({ userId: ID.unique(), email, password, name: fullName });

      // Step 2: Create the session
      await account.createEmailPasswordSession({ email, password });

      // Step 3: Accept the team membership — use newUser.$id (already in hand)
      // instead of calling account.get() again (saves 1 read).
      if (teamId && membershipId && secret) {
        await teams.updateMembershipStatus({ teamId, membershipId, userId: newUser.$id, secret });
      }

      // Step 4: Sync labels (server-side — call API route at /api/auth/sync-labels)
      // Reuse newUser.$id instead of calling account.get() again (saves 1 read).
      try {
        const jwt = await account.createJWT();
        await fetch(apiUrl("/api/auth/sync-labels"), {
          method: "POST",
          headers: { Authorization: `Bearer ${jwt.jwt}`, "Content-Type": "application/json" },
          body: JSON.stringify({ userId: newUser.$id }),
        });
      } catch {
        // Label sync can fail gracefully — it'll be retried on next app open
      }

      setStep("success");
      setTimeout(() => router.replace("/(tabs)"), 1500);
    } catch (err: any) {
      if (err.code === 409) {
        setError("An account with this email already exists. Please sign in first.");
      } else {
        setError(err.message || "Failed to accept invite. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleExistingUserAccept = async () => {
    setError(null);
    setLoading(true);
    try {
      // Validate that invite URL params are present
      if (!teamId || !membershipId || !secret) {
        setError("Invalid invite link. Please ask your HR to resend the invitation.");
        setLoading(false);
        return;
      }

      const currentUser = await account.get();

      // Accept the team membership
      await teams.updateMembershipStatus({ teamId, membershipId, userId: currentUser.$id, secret });

      // Sync labels (server-side — call API route at /api/auth/sync-labels)
      try {
        const jwt = await account.createJWT();
        await fetch(apiUrl("/api/auth/sync-labels"), {
          method: "POST",
          headers: { Authorization: `Bearer ${jwt.jwt}`, "Content-Type": "application/json" },
          body: JSON.stringify({ userId: currentUser.$id }),
        });
      } catch {
        // Graceful failure
      }

      setStep("success");
      setTimeout(() => router.replace("/(tabs)"), 1500);
    } catch (err: any) {
      setError(err.message || "Failed to accept invite. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (step === "loading") {
    return (
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
        <StatusBar />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#FF5A1F" size="large" />
        </View>
      </View>
    );
  }

  if (step === "success") {
    return (
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <StatusBar />
        <View className="flex-1 items-center justify-center px-7">
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 36,
              backgroundColor: "#22C55E",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 24,
            }}
          >
            <StyledFeather name="check" size={36} color="#FFFFFF" />
          </View>
          <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 26, color: foreground, marginBottom: 8 }}>
            Welcome to the team!
          </Text>
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 14, color: mutedForeground, textAlign: "center" }}>
            Your invite has been accepted. Redirecting you to your dashboard...
          </Text>
        </View>
      </View>
    );
  }

  if (step === "error") {
    return (
      <View className="flex-1 bg-background">
        <StatusBar />
        <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
            <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 }}>
              <BackButton onPress={() => router.replace("/(auth)/login")} />
            </View>
            <View style={{ paddingHorizontal: 28, paddingTop: 40, flex: 1, alignItems: "center" }}>
              <View
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 36,
                  backgroundColor: "rgba(239, 68, 68, 0.1)",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 24,
                }}
              >
                <StyledFeather name="alert-triangle" size={36} color="#EF4444" />
              </View>
              <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 22, color: foreground, marginBottom: 12, textAlign: "center" }}>
                Cannot Accept Invite
              </Text>
              <Text style={{ fontFamily: "Inter-Regular", fontSize: 14, color: mutedForeground, textAlign: "center", lineHeight: 20, marginBottom: 32 }}>
                {error}
              </Text>
              <Pressable
                onPress={() => router.replace("/(auth)/login")}
                style={({ pressed }) => ({
                  width: "100%",
                  height: 52,
                  backgroundColor: "#0E0F0C",
                  borderRadius: 16,
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: pressed ? 0.92 : 1,
                })}
              >
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 15, color: "#FFFFFF" }}>
                  Use a Different Email
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>
    );
  }

  // new_user or existing_user step
  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 }}>
            <BackButton onPress={() => router.back()} />
          </View>

          <View style={{ paddingHorizontal: 28, paddingTop: 24 }}>
            <KeystoneLogo size={42} />

            <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 28, color: foreground, marginTop: 24, marginBottom: 8, letterSpacing: -0.5 }}>
              {step === "new_user" ? "Join your team" : "Accept Invite"}
            </Text>

            <Text style={{ fontFamily: "Inter-Regular", fontSize: 14, color: mutedForeground, marginBottom: 32, lineHeight: 20 }}>
              {step === "new_user"
                ? "Create your account to join the company."
                : "You're signed in. Confirm to accept the invitation."}
            </Text>

            {step === "new_user" && (
              <View style={{ gap: 16 }}>
                <View>
                  <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground, marginBottom: 8, paddingLeft: 4 }}>
                    Full Name
                  </Text>
                  <View style={{
                    height: 54, flexDirection: "row", alignItems: "center", paddingLeft: 18, paddingRight: 16,
                    backgroundColor: surface, borderRadius: 16, borderWidth: 2, borderColor: border,
                  }}>
                    <StyledFeather name="user" size={18} color="#8A8A82" />
                    <TextInput
                      value={fullName}
                      onChangeText={setFullName}
                      placeholder="John Doe"
                      placeholderTextColor="#C4C4BE"
                      selectionColor="#FF5A1F"
                      style={{ flex: 1, marginLeft: 12, fontFamily: "Inter-Regular", fontSize: 15, color: foreground }}
                    />
                  </View>
                </View>

                <View>
                  <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground, marginBottom: 8, paddingLeft: 4 }}>
                    Email
                  </Text>
                  <View style={{
                    height: 54, flexDirection: "row", alignItems: "center", paddingLeft: 18, paddingRight: 16,
                    backgroundColor: surface, borderRadius: 16, borderWidth: 2, borderColor: border,
                  }}>
                    <StyledFeather name="mail" size={18} color="#8A8A82" />
                    <TextInput
                      value={email}
                      onChangeText={setEmail}
                      placeholder="you@company.com"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      placeholderTextColor="#C4C4BE"
                      selectionColor="#FF5A1F"
                      style={{ flex: 1, marginLeft: 12, fontFamily: "Inter-Regular", fontSize: 15, color: foreground }}
                    />
                  </View>
                </View>

                <View>
                  <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground, marginBottom: 8, paddingLeft: 4 }}>
                    Password
                  </Text>
                  <View style={{
                    height: 54, flexDirection: "row", alignItems: "center", paddingLeft: 18, paddingRight: 16,
                    backgroundColor: surface, borderRadius: 16, borderWidth: 2, borderColor: border,
                  }}>
                    <StyledFeather name="lock" size={18} color="#8A8A82" />
                    <TextInput
                      value={password}
                      onChangeText={setPassword}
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
                  <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: mutedForeground, marginTop: 6, paddingLeft: 4 }}>
                    Min 8 chars, with uppercase, lowercase, number, and special character.
                  </Text>
                </View>
              </View>
            )}

            {error && (
              <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: "#EF4444", marginTop: 16 }}>
                {error}
              </Text>
            )}

            <Pressable
              onPress={step === "new_user" ? handleNewUserAccept : handleExistingUserAccept}
              disabled={loading}
              style={({ pressed }) => ({
                width: "100%",
                height: 56,
                backgroundColor: "#0E0F0C",
                borderRadius: 18,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                marginTop: 32,
                opacity: pressed ? 0.92 : loading ? 0.5 : 1,
              })}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 15, color: "#FFFFFF", letterSpacing: 0.3 }}>
                  {step === "new_user" ? "Create Account & Accept" : "Accept Invite"}
                </Text>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
