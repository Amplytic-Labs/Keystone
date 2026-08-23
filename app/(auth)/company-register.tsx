import React, { useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { BackButton } from "@/components/common/BackButton";
import { useThemeColor } from "heroui-native";
import {
  IndustryDropdown,
  CompanySizeSelector,
} from "@/components/screens/auth/company-registration";

const StyledFeather = withUniwind(Feather);

const LABEL_CLASS = "text-[13px] font-semibold text-foreground uppercase tracking-[0.6px]";

const FIELD_WRAPPER_CLASS =
  "h-[52px] flex-row items-center gap-3 px-[18px] bg-surface rounded-2xl";

export default function CompanyRegistrationScreen() {
  const router = useRouter();
  const [accent, background, foreground, muted] = useThemeColor(["accent", "background", "foreground", "muted"]);

  const [companyName, setCompanyName] = useState("");
  const [industry, setIndustry] = useState("");
  const [size, setSize] = useState("");
  const [country, setCountry] = useState("");
  const insets = useSafeAreaInsets();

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

            <Text className="text-[13px] font-semibold text-muted-foreground tracking-[0.5px] mb-2" style={{fontFamily: "Inter-SemiBold"}}>
              Step 1 of 2
            </Text>

            <Text
              className="text-[30px] font-bold text-foreground"
              style={{fontFamily: "SpaceGrotesk-Bold", letterSpacing: -0.75, lineHeight: 36 }}
            >
              Set up your company
            </Text>

            <Text
              className="text-sm text-muted-foreground mt-1"
              style={{ lineHeight: 20 }}
            >
              Tell us about your organization
            </Text>
          </View>

          <View className="flex-1 px-6 gap-[18px]">
            <View className="flex-col gap-2">
              <Text className={LABEL_CLASS}>Company Name</Text>
              <View
                className={FIELD_WRAPPER_CLASS}
                style={{
                  borderWidth: companyName ? 2 : 1.5,
                  borderColor: companyName ? "#FF5A1F" : "#E3E0D7",
                }}
              >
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
              <View
                className={FIELD_WRAPPER_CLASS}
                style={{
                  borderWidth: country ? 2 : 1.5,
                  borderColor: country ? "#FF5A1F" : "#E3E0D7",
                }}
              >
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
              onPress={() => router.push("/(admin)/company-setup")}
              className="w-full h-14 rounded-[28px] bg-foreground flex-row items-center justify-center mt-4"
              style={({ pressed }) => ({ opacity: pressed ? 0.92 : 1 })}
            >
              <Text className="text-[15px] font-semibold text-background tracking-[0.3px]" style={{fontFamily: "Inter-SemiBold"}}>
                Continue
              </Text>
            </Pressable>

            <Pressable onPress={() => router.push("/(auth)/login")} hitSlop={8} className="items-center my-4">
              <Text className="text-sm text-muted-foreground">
                Already have an account?{" "}
                <Text className="font-semibold text-accent" style={{fontFamily: "Inter-SemiBold"}}>Sign in</Text>
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
