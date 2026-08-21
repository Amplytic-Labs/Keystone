import React, { useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { BackButton } from "@/components/common/BackButton";

const StyledFeather = withUniwind(Feather);

const ForgotPasswordScreen = () => {
  const [background, muted] = useThemeColor(["background", "muted"]);

  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [emailFocused, setEmailFocused] = useState(false);
  const [sent, setSent] = useState(false);
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");

  const handleSend = () => {
    if (email.trim()) {
      setSent(true);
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

          <View style={{ paddingHorizontal: 28, paddingTop: 32 }}>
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
                <StyledFeather name="mail" size={32} color="#FF5A1F" />
              </View>

              <Text
                style={{
                  fontFamily: "SpaceGrotesk-Bold",
                  fontSize: 28,
                  color: foreground,
                  letterSpacing: -0.5,
                  marginBottom: 8,
                }}
              >
                Forgot Password?
              </Text>
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 14,
                  color: mutedForeground,
                  textAlign: "center",
                  lineHeight: 20,
                }}
              >
                Enter your work email and we'll send you a verification code to reset your password.
              </Text>
            </View>

            {!sent ? (
              <>
                <View style={{ marginBottom: 24 }}>
                  <Text
                    style={{
                      fontFamily: "Inter-SemiBold",
                      fontSize: 13,
                      color: foreground,
                      marginBottom: 8,
                      paddingLeft: 4,
                    }}
                  >
                    Work Email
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
                      borderColor: emailFocused ? "#FF5A1F" : border,
                    }}
                  >
                    <StyledFeather
                      name="mail"
                      size={18}
                      color={emailFocused ? "#FF5A1F" : "#8A8A82"}
                    />
                    <TextInput
                      value={email}
                      onChangeText={setEmail}
                      onFocus={() => setEmailFocused(true)}
                      onBlur={() => setEmailFocused(false)}
                      placeholder="you@company.com"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      inputMode="email"
                      placeholderTextColor="#C4C4BE"
                      selectionColor="#FF5A1F"
                      style={{
                        flex: 1,
                        marginLeft: 12,
                        fontFamily: "Inter-Regular",
                        fontSize: 15,
                        color: foreground,
                      }}
                    />
                  </View>
                </View>

                <Pressable
                  onPress={handleSend}
                  style={({ pressed }) => ({
                    width: "100%",
                    height: 56,
                    backgroundColor: "#0E0F0C",
                    borderRadius: 18,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 10,
                    opacity: pressed ? 0.92 : 1,
                  })}
                >
                  <Text
                    style={{
                      fontFamily: "Inter-SemiBold",
                      fontSize: 15,
                      color: "#FFFFFF",
                      letterSpacing: 0.3,
                    }}
                  >
                    Send Reset Code
                  </Text>
                  <StyledFeather name="arrow-right" size={18} color="#FFFFFF" />
                </Pressable>
              </>
            ) : (
              <View style={{ alignItems: "center", paddingVertical: 20 }}>
                <View
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 32,
                    backgroundColor: "#22C55E",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 20,
                  }}
                >
                  <StyledFeather name="check" size={32} color="#FFFFFF" />
                </View>
                <Text
                  style={{
                    fontFamily: "SpaceGrotesk-Bold",
                    fontSize: 22,
                    color: foreground,
                    marginBottom: 8,
                  }}
                >
                  Check Your Email
                </Text>
                <Text
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 14,
                    color: mutedForeground,
                    textAlign: "center",
                    lineHeight: 20,
                    marginBottom: 24,
                  }}
                >
                  We've sent a password reset code to{"\n"}{email}
                </Text>
                <Pressable
                  onPress={() => router.back()}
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
                  <Text
                    style={{
                      fontFamily: "Inter-SemiBold",
                      fontSize: 14,
                      color: "#FFFFFF",
                    }}
                  >
                    Back to Login
                  </Text>
                </Pressable>
              </View>
            )}
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

export default ForgotPasswordScreen;
