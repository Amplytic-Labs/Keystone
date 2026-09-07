import React, { useState } from "react";
import { View, Text, Pressable, ScrollView, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { KeystoneLogo } from "@/components/common/KeystoneLogo";
import { useThemeColor } from "heroui-native";
import { useSession, account, teams } from "@/components/common/SessionProvider";
import { useSession as useAuthSession } from "@/components/common/SessionProvider";
import { OAuthProvider } from "react-native-appwrite";
import { EmailField, PasswordField, GoogleButton, MicrosoftButton, RegisterCompanyCta } from "@/components/screens/auth/login";

const StyledFeather = withUniwind(Feather);

export default function LoginScreen() {
  const [accent, background, border, foreground, muted] = useThemeColor(["accent", "background", "border", "foreground", "muted"]);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { refresh } = useAuthSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      // Step 1: Create session via Appwrite client SDK
      await account.createEmailPasswordSession({ email, password });

      // Step 2: Refresh the session context (loads user, roles, company, etc.)
      await refresh();

      // Step 3: Route based on role
      try {
        const currentUserId = (await account.get()).$id;
        const teamList = await teams.list({});
        if (teamList.total === 0) {
          router.replace("/(auth)/terminated");
          return;
        }
        const teamId = teamList.teams[0].$id;
        const membershipList = await teams.listMemberships({ teamId });
        const userMembership = membershipList.memberships.find((m: any) => m.userId === currentUserId);
        const userRoles = userMembership?.roles || ["employee"];

        if (userRoles.includes("owner") || userRoles.includes("administrator")) {
          router.replace("/(admin-tabs)");
        } else {
          router.replace("/(tabs)");
        }
      } catch {
        // If we can't determine role, default to employee tabs
        router.replace("/(tabs)");
      }
    } catch (err: any) {
      if (err.code === 401) {
        setError("Invalid email or password.");
      } else if (err.code === 429) {
        setError("Too many attempts. Please try again later.");
      } else {
        setError(err.message || "Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = async (provider: "google" | "microsoft") => {
    setError(null);
    try {
      const oauthProvider = provider === "google" ? OAuthProvider.Google : OAuthProvider.Microsoft;
      await account.createOAuth2Session({ provider: oauthProvider, success: "keystone://(tabs)", failure: "keystone://(auth)/login" });
      // After OAuth redirect, the session will be created
      // The app will reload and SessionProvider will pick it up
    } catch (err: any) {
      setError(err.message || `${provider} login failed.`);
    }
  };

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="pt-5 px-7">
            <KeystoneLogo size={48} />

            <Text
              className="text-[34px] font-bold text-foreground mt-3 mb-2.5"
              style={{ fontFamily: "SpaceGrotesk-Bold", letterSpacing: -1, lineHeight: 40 }}
            >
              Welcome <Text className="text-accent">back</Text>
            </Text>

            <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 22 }}>
              Sign in to continue to Keystone
            </Text>
          </View>

          <View className="px-7 mt-9 gap-5">
            <EmailField
              value={email}
              onChangeText={setEmail}
              onFocus={() => setEmailFocused(true)}
              onBlur={() => setEmailFocused(false)}
              focused={emailFocused}
            />

            <PasswordField
              value={password}
              onChangeText={setPassword}
              onFocus={() => setPasswordFocused(true)}
              onBlur={() => setPasswordFocused(false)}
              focused={passwordFocused}
              showPassword={showPassword}
              onTogglePassword={() => setShowPassword((s) => !s)}
            />

            {error && (
              <Text className="text-[13px] text-red-500" style={{ fontFamily: "Inter-Regular" }}>
                {error}
              </Text>
            )}

            <Pressable
              onPress={handleLogin}
              disabled={loading || !email || !password}
              className="w-full h-14 rounded-[18px] bg-foreground flex-row items-center justify-center gap-2.5 mt-1.5"
              style={({ pressed }) => ({ opacity: pressed ? 0.92 : loading || !email || !password ? 0.5 : 1 })}
            >
              {loading ? (
                <ActivityIndicator color={background} size="small" />
              ) : (
                <>
                  <Text className="text-[15px] font-semibold text-background tracking-[0.3px]" style={{ fontFamily: "Inter-SemiBold" }}>
                    Sign In
                  </Text>
                  <StyledFeather name="arrow-right" size={18} className="text-background" />
                </>
              )}
            </Pressable>

            <View className="flex-row items-center gap-4 mt-2">
              <View className="flex-1 h-px bg-border" />
              <Text className="text-[13px] text-muted-foreground">or continue with</Text>
              <View className="flex-1 h-px bg-border" />
            </View>

            <View className="flex-row gap-3">
              <GoogleButton onPress={() => handleOAuth("google")} />
              <MicrosoftButton onPress={() => handleOAuth("microsoft")} />
            </View>
          </View>

          <View className="mt-auto px-7 pt-8 pb-8">
            <RegisterCompanyCta onRegisterCompany={() => router.push("/(auth)/company-register")} />

            <Pressable
              onPress={() => router.push("/(auth)/accept-invite")}
              hitSlop={8}
              className="items-center mt-4"
            >
              <Text className="text-sm text-muted-foreground text-center" style={{ lineHeight: 20 }}>
                Have an invite?{" "}
                <Text className="font-semibold text-accent" style={{ fontFamily: "Inter-SemiBold" }}>
                  Join your team
                </Text>
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
