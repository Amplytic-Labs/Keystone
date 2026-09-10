import React, { useState } from "react";
import { apiUrl } from "@/lib/api-url";
import { View, Text, TextInput, Pressable, ScrollView, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { BackButton } from "@/components/common/BackButton";
import { useThemeColor } from "heroui-native";
import { account, teams, tablesDB, DATABASE_ID, useSession } from "@/components/common/SessionProvider";
import { ID, Permission, Role } from "react-native-appwrite";
import {
  IndustryDropdown,
  CompanySizeSelector,
} from "@/components/screens/auth/company-registration";

const StyledFeather = withUniwind(Feather);

const LABEL_CLASS = "text-[13px] font-semibold text-foreground uppercase tracking-[0.6px]";
const FIELD_WRAPPER_CLASS = "h-[52px] flex-row items-center gap-3 px-[18px] bg-surface rounded-2xl";

const INDUSTRIES = ["technology", "healthcare", "finance", "education", "retail", "manufacturing", "consulting", "other"];
const SIZES = ["1-10", "11-50", "51-200", "200+"];

const PLAN_TIERS = [
  { id: "free", name: "Free", price: "$0/mo", features: "Up to 5 employees, 100MB storage, core features", color: "#6B7280" },
  { id: "starter", name: "Starter", price: "$29/mo", features: "Up to 50 employees, 2GB storage, + wellness, recruitment", color: "#3B82F6" },
  { id: "pro", name: "Pro", price: "$99/mo", features: "Up to 200 employees, 10GB storage, + analytics, offboarding", color: "#8B5CF6" },
  { id: "enterprise", name: "Enterprise", price: "Custom", features: "500+ employees, custom storage, + SSO, dedicated support", color: "#FF5A1F" },
];

export default function CompanyRegistrationScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { refresh } = useSession();
  const [accent, background, foreground, muted, surface, border] = useThemeColor(["accent", "background", "foreground", "muted", "surface", "border"]);

  // Step 1: Company basics
  const [companyName, setCompanyName] = useState("");
  const [industry, setIndustry] = useState("");
  const [size, setSize] = useState("");
  const [country, setCountry] = useState("");

  // Step 1.5: Tier picker
  const [planTier, setPlanTier] = useState<string>("free");

  // Step 2: Account + Owner designation
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminFullName, setAdminFullName] = useState("");
  const [ownershipMode, setOwnershipMode] = useState<"myself" | "behalf_of">("myself");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [myRole, setMyRole] = useState<"administrator" | "hr" | "manager" | "employee">("administrator");
  const [showPassword, setShowPassword] = useState(false);

  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ─── Resumable flow detection ───────────────────────────────────────
  // If the user already has an active Appwrite session (because they
  // completed Step 1 of registration on a previous attempt but the
  // company-setup API call failed), we DON'T need to create a new
  // account or log them in again. We skip Steps 1-3 of handleCreateCompany
  // and go straight to the API call.
  //
  // We detect this by calling account.get() on mount. If it succeeds,
  // there's an active session — we pre-fill adminEmail + adminFullName
  // from the existing account, hide the password field, and remember
  // the user's $id for the API call. If it fails (401), this is a
  // fresh registration — the user must fill in everything.
  //
  // The SessionProvider routes orphaned users (logged in + no team)
  // to this screen. So this is the "Complete company setup" wizard
  // entry point for them.
  const [existingUserId, setExistingUserId] = useState<string | null>(null);
  const [existingSessionChecked, setExistingSessionChecked] = useState(false);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const existingUser = await account.get();
        if (cancelled) return;
        setExistingUserId(existingUser.$id);
        // Pre-fill email + name from the existing account so the user
        // doesn't have to re-type them. They CAN still edit if they want.
        setAdminEmail(existingUser.email || "");
        setAdminFullName(existingUser.name || "");
      } catch {
        // No active session — fresh registration. Fields stay empty.
      } finally {
        if (!cancelled) setExistingSessionChecked(true);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const isResumable = existingUserId !== null;

  const canProceedStep1 = companyName.trim() && industry && size;
  const canProceedStep1_5 = !!planTier;
  // Password validation: min 8 chars + at least one uppercase, lowercase, number
  const hasUppercase = /[A-Z]/.test(adminPassword);
  const hasLowercase = /[a-z]/.test(adminPassword);
  const hasNumber = /[0-9]/.test(adminPassword);
  const passwordValid = adminPassword.length >= 8 && hasUppercase && hasLowercase && hasNumber;
  const canProceedStep2 = adminEmail.trim() &&
    (isResumable || passwordValid) && // skip password check if resumable
    adminFullName.trim() &&
    (ownershipMode === "myself" || ownerEmail.trim());

  const handleCreateCompany = async () => {
    setError(null);
    setLoading(true);
    // In resumable flow, no account to create — just call the API.
    // We don't set accountCreated because there's nothing to roll back
    // or warn about if the API fails.
    try {
      let userIdForApi: string;
      let jwt: string;

      if (isResumable) {
        // ─── RESUMABLE FLOW: skip Steps 1-3 ───────────────────────
        // Account already exists, session already active. Just fetch
        // a fresh JWT for the API call. (The existing session JWT we
        // have in storage may be close to expiry.)
        userIdForApi = existingUserId!;
        const jwtResponse = await account.createJWT();
        jwt = jwtResponse.jwt;
      } else {
        // ─── FRESH FLOW: original Steps 1-3 ──────────────────────
        // Create the Appwrite account, log in, get a JWT.
        const newUser = await account.create({
          userId: ID.unique(),
          email: adminEmail,
          password: adminPassword,
          name: adminFullName,
        });
        userIdForApi = newUser.$id;
        await account.createEmailPasswordSession({ email: adminEmail, password: adminPassword });
        const jwtResponse = await account.createJWT();
        jwt = jwtResponse.jwt;
      }

      // Step 4: Call the server-side API route to create the company.
      // This is the SAME call in both flows.
      const response = await fetch(apiUrl("/api/auth/register-company"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwt}`,
        },
        body: JSON.stringify({
          companyName,
          industry,
          size,
          country,
          planTier,
          ownershipMode,
          ownerEmail: ownershipMode === "behalf_of" ? ownerEmail : null,
          myRole: ownershipMode === "behalf_of" ? myRole : "owner",
          adminEmail,
          adminFullName,
          adminUserId: userIdForApi,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to create company. Please try again.");
      }

      const data = await response.json();

      // Step 5: Refresh the session context so that profile.company_id is
      // populated (the API route created the users table row + team membership).
      await refresh();

      // Step 6: Navigate to the company-setup wizard (Steps 3-6)
      router.replace("/(admin)/company-setup");
    } catch (err: any) {
      if (err.code === 409 && !isResumable) {
        // 409 only matters in fresh flow — in resumable flow, the account
        // already existing is the expected state.
        setError("An account with this email already exists. Please sign in instead.");
      } else {
        setError(err.message || "Registration failed. Please try again.");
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
          className="flex-1"
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="pt-3 px-6 pb-6">
            <View className="mb-5">
              <BackButton onPress={() => router.back()} />
            </View>

            <Text className="text-[13px] font-semibold text-muted-foreground tracking-[0.5px] mb-2" style={{ fontFamily: "Inter-SemiBold" }}>
              {currentStep === 1 ? "Step 1 of 3" : currentStep === 1.5 ? "Step 2 of 3" : "Step 3 of 3"}
            </Text>

            <Text className="text-[30px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold", letterSpacing: -0.75, lineHeight: 36 }}>
              {currentStep === 1 ? "Company basics" : currentStep === 1.5 ? "Choose your plan" : isResumable ? "Complete setup" : "Your account"}
            </Text>

            <Text className="text-sm text-muted-foreground mt-1" style={{ lineHeight: 20 }}>
              {currentStep === 1 ? "Tell us about your organization" : currentStep === 1.5 ? "Pick the plan that fits your team" : isResumable ? "Create your company — your account is ready" : "Create your admin account"}
            </Text>
          </View>

          {/* ─── Step 1: Company Basics ─────────────────────────── */}
          {currentStep === 1 && (
            <View className="flex-1 px-6 gap-[18px]">
              <View className="flex-col gap-2">
                <Text className={LABEL_CLASS}>Company Name</Text>
                <View className={FIELD_WRAPPER_CLASS} style={{ borderWidth: companyName ? 2 : 1.5, borderColor: companyName ? "#FF5A1F" : border }}>
                  <StyledFeather name="briefcase" size={18} className="text-muted-foreground" />
                  <TextInput
                    value={companyName}
                    onChangeText={setCompanyName}
                    placeholder="Acme Inc."
                    className="flex-1 text-[15px] text-foreground"
                    placeholderTextColor="#C4C4BE"
                  />
                </View>
              </View>

              <View className="flex-col gap-2">
                <Text className={LABEL_CLASS}>Industry</Text>
                <IndustryDropdown value={industry} onChange={setIndustry} />
              </View>

              <View className="flex-col gap-2">
                <Text className={LABEL_CLASS}>Company Size</Text>
                <CompanySizeSelector value={size} onChange={setSize} />
              </View>

              <View className="flex-col gap-2">
                <Text className={LABEL_CLASS}>Country / Region</Text>
                <View className={FIELD_WRAPPER_CLASS} style={{ borderWidth: country ? 2 : 1.5, borderColor: country ? "#FF5A1F" : border }}>
                  <StyledFeather name="globe" size={18} className="text-muted-foreground" />
                  <TextInput
                    value={country}
                    onChangeText={setCountry}
                    placeholder="United States"
                    className="flex-1 text-[15px] text-foreground"
                    placeholderTextColor="#C4C4BE"
                  />
                </View>
              </View>

              <View className="flex-1" />

              <Pressable
                onPress={() => canProceedStep1 && setCurrentStep(1.5)}
                disabled={!canProceedStep1}
                className="w-full h-14 rounded-[28px] bg-foreground flex-row items-center justify-center mt-4"
                style={({ pressed }) => ({ opacity: pressed ? 0.92 : !canProceedStep1 ? 0.5 : 1 })}
              >
                <Text className="text-[15px] font-semibold text-background tracking-[0.3px]" style={{ fontFamily: "Inter-SemiBold" }}>
                  Continue
                </Text>
              </Pressable>
            </View>
          )}

          {/* ─── Step 1.5: Tier Picker ───────────────────────────── */}
          {currentStep === 1.5 && (
            <View className="flex-1 px-6 gap-3">
              {PLAN_TIERS.map((tier) => (
                <Pressable
                  key={tier.id}
                  onPress={() => setPlanTier(tier.id)}
                  style={({ pressed }) => ({
                    backgroundColor: surface,
                    borderRadius: 20,
                    padding: 20,
                    borderWidth: planTier === tier.id ? 2.5 : 1.5,
                    borderColor: planTier === tier.id ? tier.color : border,
                    opacity: pressed ? 0.92 : 1,
                  })}
                >
                  <View className="flex-row items-center justify-between mb-2">
                    <View className="flex-row items-center gap-2">
                      <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: tier.color }} />
                      <Text className="text-[18px] font-bold text-foreground" style={{ fontFamily: "SpaceGrotesk-Bold" }}>
                        {tier.name}
                      </Text>
                    </View>
                    <Text className="text-[16px] font-semibold" style={{ color: tier.color, fontFamily: "Inter-SemiBold" }}>
                      {tier.price}
                    </Text>
                  </View>
                  <Text className="text-[13px] text-muted-foreground" style={{ fontFamily: "Inter-Regular", lineHeight: 18 }}>
                    {tier.features}
                  </Text>
                  {tier.id === "enterprise" && (
                    <View className="flex-row items-center gap-1 mt-2">
                      <StyledFeather name="info" size={12} className="text-accent" />
                      <Text className="text-[11px] text-accent" style={{ fontFamily: "Inter-SemiBold" }}>
                        Contact sales — we'll reach out within 24 hours
                      </Text>
                    </View>
                  )}
                </Pressable>
              ))}

              <View className="flex-1" />

              <View className="flex-row gap-3">
                <Pressable
                  onPress={() => setCurrentStep(1)}
                  className="h-14 rounded-[28px] flex-row items-center justify-center px-6"
                  style={({ pressed }) => ({ backgroundColor: surface, opacity: pressed ? 0.92 : 1 })}
                >
                  <Text className="text-[15px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>Back</Text>
                </Pressable>
                <Pressable
                  onPress={() => canProceedStep1_5 && setCurrentStep(2)}
                  disabled={!canProceedStep1_5}
                  className="flex-1 h-14 rounded-[28px] bg-foreground flex-row items-center justify-center"
                  style={({ pressed }) => ({ opacity: pressed ? 0.92 : !canProceedStep1_5 ? 0.5 : 1 })}
                >
                  <Text className="text-[15px] font-semibold text-background tracking-[0.3px]" style={{ fontFamily: "Inter-SemiBold" }}>
                    Continue
                  </Text>
                </Pressable>
              </View>
            </View>
          )}

          {/* ─── Step 2: Account + Owner Designation ────────────── */}
          {currentStep === 2 && (
            <View className="flex-1 px-6 gap-[18px]">
              {/* Resumable banner — shown when we detected an existing session */}
              {isResumable && (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                    paddingHorizontal: 14,
                    paddingVertical: 12,
                    borderRadius: 14,
                    backgroundColor: "rgba(34, 197, 94, 0.10)",
                    borderWidth: 1,
                    borderColor: "rgba(34, 197, 94, 0.30)",
                  }}
                >
                  <StyledFeather name="check-circle" size={18} color="#22C55E" />
                  <Text
                    style={{
                      fontFamily: "Inter-Regular",
                      fontSize: 13,
                      color: foreground,
                      flex: 1,
                      lineHeight: 18,
                    }}
                  >
                    You're already signed in as <Text style={{ fontFamily: "Inter-SemiBold" }}>{adminEmail}</Text>. We'll just create your company — no need to re-enter your password.
                  </Text>
                </View>
              )}

              <View className="flex-col gap-2">
                <Text className={LABEL_CLASS}>Full Name</Text>
                <View className={FIELD_WRAPPER_CLASS} style={{ borderWidth: adminFullName ? 2 : 1.5, borderColor: adminFullName ? "#FF5A1F" : border }}>
                  <StyledFeather name="user" size={18} className="text-muted-foreground" />
                  <TextInput
                    value={adminFullName}
                    onChangeText={setAdminFullName}
                    placeholder="John Doe"
                    className="flex-1 text-[15px] text-foreground"
                    placeholderTextColor="#C4C4BE"
                  />
                </View>
              </View>

              <View className="flex-col gap-2">
                <Text className={LABEL_CLASS}>Email</Text>
                <View className={FIELD_WRAPPER_CLASS} style={{ borderWidth: adminEmail ? 2 : 1.5, borderColor: adminEmail ? "#FF5A1F" : border }}>
                  <StyledFeather name="mail" size={18} className="text-muted-foreground" />
                  <TextInput
                    value={adminEmail}
                    onChangeText={setAdminEmail}
                    placeholder="you@company.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    className="flex-1 text-[15px] text-foreground"
                    placeholderTextColor="#C4C4BE"
                  />
                </View>
              </View>

              {/* Password field — HIDDEN in resumable flow because the
                  account already exists and the password is already set.
                  We only show it for fresh registrations. */}
              {!isResumable && (
                <View className="flex-col gap-2">
                  <Text className={LABEL_CLASS}>Password</Text>
                  <View className={FIELD_WRAPPER_CLASS} style={{ borderWidth: adminPassword ? 2 : 1.5, borderColor: adminPassword ? "#FF5A1F" : border }}>
                    <StyledFeather name="lock" size={18} className="text-muted-foreground" />
                    <TextInput
                      value={adminPassword}
                      onChangeText={setAdminPassword}
                      placeholder="••••••••"
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      className="flex-1 text-[15px] text-foreground"
                      placeholderTextColor="#C4C4BE"
                    />
                    <Pressable onPress={() => setShowPassword((s) => !s)} hitSlop={8}>
                      <StyledFeather name={showPassword ? "eye-off" : "eye"} size={18} className="text-muted-foreground" />
                    </Pressable>
                  </View>
                  <Text className="text-[11px] text-muted-foreground pl-1">Min 8 chars, with uppercase, lowercase, number, and special character.</Text>
                </View>
              )}

              {/* Owner designation */}
              <View className="mt-2 gap-3">
                <Text className={LABEL_CLASS}>Who owns this company?</Text>
                <Pressable
                  onPress={() => setOwnershipMode("myself")}
                  style={({ pressed }) => ({
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                    padding: 16,
                    borderRadius: 16,
                    backgroundColor: surface,
                    borderWidth: ownershipMode === "myself" ? 2.5 : 1.5,
                    borderColor: ownershipMode === "myself" ? "#FF5A1F" : border,
                    opacity: pressed ? 0.92 : 1,
                  })}
                >
                  <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 2.5, borderColor: ownershipMode === "myself" ? "#FF5A1F" : border, alignItems: "center", justifyContent: "center" }}>
                    {ownershipMode === "myself" && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: "#FF5A1F" }} />}
                  </View>
                  <View>
                    <Text className="text-[15px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>I am registering my own company</Text>
                    <Text className="text-[13px] text-muted-foreground">You will be the owner</Text>
                  </View>
                </Pressable>

                <Pressable
                  onPress={() => setOwnershipMode("behalf_of")}
                  style={({ pressed }) => ({
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                    padding: 16,
                    borderRadius: 16,
                    backgroundColor: surface,
                    borderWidth: ownershipMode === "behalf_of" ? 2.5 : 1.5,
                    borderColor: ownershipMode === "behalf_of" ? "#FF5A1F" : border,
                    opacity: pressed ? 0.92 : 1,
                  })}
                >
                  <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 2.5, borderColor: ownershipMode === "behalf_of" ? "#FF5A1F" : border, alignItems: "center", justifyContent: "center" }}>
                    {ownershipMode === "behalf_of" && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: "#FF5A1F" }} />}
                  </View>
                  <View>
                    <Text className="text-[15px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>I'm registering on behalf of someone else</Text>
                    <Text className="text-[13px] text-muted-foreground">The owner will get an invite email</Text>
                  </View>
                </Pressable>
              </View>

              {ownershipMode === "behalf_of" && (
                <View className="gap-3">
                  <View className="flex-col gap-2">
                    <Text className={LABEL_CLASS}>Owner's Email</Text>
                    <View className={FIELD_WRAPPER_CLASS} style={{ borderWidth: ownerEmail ? 2 : 1.5, borderColor: ownerEmail ? "#FF5A1F" : border }}>
                      <StyledFeather name="mail" size={18} className="text-muted-foreground" />
                      <TextInput
                        value={ownerEmail}
                        onChangeText={setOwnerEmail}
                        placeholder="owner@company.com"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                        className="flex-1 text-[15px] text-foreground"
                        placeholderTextColor="#C4C4BE"
                      />
                    </View>
                  </View>

                  <View className="flex-col gap-2">
                    <Text className={LABEL_CLASS}>Your Role</Text>
                    <View className="flex-row gap-2 flex-wrap">
                      {(["administrator", "hr", "manager", "employee"] as const).map((role) => (
                        <Pressable
                          key={role}
                          onPress={() => setMyRole(role)}
                          style={{
                            paddingHorizontal: 16,
                            paddingVertical: 10,
                            borderRadius: 12,
                            backgroundColor: myRole === role ? "#FF5A1F" : surface,
                            borderWidth: 1.5,
                            borderColor: myRole === role ? "#FF5A1F" : border,
                          }}
                        >
                          <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: myRole === role ? "#FFFFFF" : foreground, textTransform: "capitalize" }}>
                            {role}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                </View>
              )}

              {error && (
                <Text className="text-[13px] text-red-500" style={{ fontFamily: "Inter-Regular" }}>
                  {error}
                </Text>
              )}

              <View className="flex-1" />

              <View className="flex-row gap-3">
                <Pressable
                  onPress={() => setCurrentStep(1.5)}
                  className="h-14 rounded-[28px] flex-row items-center justify-center px-6"
                  style={({ pressed }) => ({ backgroundColor: surface, opacity: pressed ? 0.92 : 1 })}
                >
                  <Text className="text-[15px] font-semibold text-foreground" style={{ fontFamily: "Inter-SemiBold" }}>Back</Text>
                </Pressable>
                <Pressable
                  onPress={handleCreateCompany}
                  disabled={loading || !canProceedStep2}
                  className="flex-1 h-14 rounded-[28px] bg-foreground flex-row items-center justify-center gap-2.5"
                  style={({ pressed }) => ({ opacity: pressed ? 0.92 : loading || !canProceedStep2 ? 0.5 : 1 })}
                >
                  {loading ? (
                    <ActivityIndicator color={background} size="small" />
                  ) : (
                    <>
                      <Text className="text-[15px] font-semibold text-background tracking-[0.3px]" style={{ fontFamily: "Inter-SemiBold" }}>
                        {isResumable ? "Create Company" : "Create Account"}
                      </Text>
                      <StyledFeather name="arrow-right" size={18} className="text-background" />
                    </>
                  )}
                </Pressable>
              </View>
            </View>
          )}
        </ScrollView>
      </View>
    </View>
  );
}
