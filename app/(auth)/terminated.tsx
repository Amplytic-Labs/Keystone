import React, { useState, useEffect } from "react";
import { View, Text, Pressable, ScrollView, ActivityIndicator, Linking } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { StatusBar } from "@/components/common/StatusBar";
import { KeystoneLogo } from "@/components/common/KeystoneLogo";
import { account, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { Query } from "react-native-appwrite";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

interface TerminationRecord {
  company_name: string;
  terminated_by_name: string;
  terminated_by_email: string;
  hr_contact_email: string | null;
  reason: string | null;
  terminated_at: string;
  target_user_email: string;
}

export default function TerminatedScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [record, setRecord] = useState<TerminationRecord | null>(null);
  const [userEmail, setUserEmail] = useState<string>("");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");

  useEffect(() => {
    async function fetchTerminationRecord() {
      try {
        const user = await account.get();
        setUserEmail(user.email);

        // Query termination_records table (per-row RLS: Role.user(targetUserId))
        const result = await tablesDB.listRows({
          databaseId: DATABASE_ID, tableId: "termination_records", queries: [
            Query.equal("target_user_id", user.$id),
            Query.orderDesc("terminated_at"),
            Query.limit(1),
          ],
        });

        if (result.rows.length > 0) {
          const r = result.rows[0] as any;
          setRecord({
            company_name: r.company_name,
            terminated_by_name: r.terminated_by_name,
            terminated_by_email: r.terminated_by_email,
            hr_contact_email: r.hr_contact_email,
            reason: r.reason,
            terminated_at: r.terminated_at,
            target_user_email: r.target_user_email,
          });
        }
      } catch {
        // If we can't fetch the record, show a generic message
      } finally {
        setLoading(false);
      }
    }
    fetchTerminationRecord();
  }, []);

  const handleSignOut = async () => {
    try {
      await account.deleteSession({ sessionId: "current" });
    } catch {
      // Session may already be invalid — proceed to login anyway
    }
    // Always navigate to login, even if deleteSession failed
    router.replace("/(auth)/login");
  };

  const handleContactEmail = (email: string) => {
    Linking.openURL(`mailto:${email}`);
  };

  if (loading) {
    return (
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <StatusBar />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#FF5A1F" size="large" />
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
          <View style={{ paddingHorizontal: 28, paddingTop: 60, flex: 1, alignItems: "center" }}>
            <KeystoneLogo size={42} />

            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 40,
                backgroundColor: "rgba(239, 68, 68, 0.1)",
                alignItems: "center",
                justifyContent: "center",
                marginTop: 40,
                marginBottom: 24,
              }}
            >
              <StyledFeather name="user-x" size={36} color="#EF4444" />
            </View>

            <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 26, color: foreground, textAlign: "center", marginBottom: 8, letterSpacing: -0.5 }}>
              Account Terminated
            </Text>

            <Text style={{ fontFamily: "Inter-Regular", fontSize: 14, color: mutedForeground, textAlign: "center", lineHeight: 20, marginBottom: 32 }}>
              Your access to{" "}
              <Text style={{ fontFamily: "Inter-SemiBold", color: foreground }}>
                {record?.company_name || "your company"}
              </Text>{" "}
              has been revoked.
            </Text>

            {record && (
              <View style={{ width: "100%", backgroundColor: surface, borderRadius: 16, padding: 20, marginBottom: 24, gap: 16 }}>
                <View style={{ gap: 4 }}>
                  <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: mutedForeground, textTransform: "uppercase", letterSpacing: 1 }}>
                    Terminated By
                  </Text>
                  <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: foreground }}>
                    {record.terminated_by_name}
                  </Text>
                </View>

                <View style={{ gap: 4 }}>
                  <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: mutedForeground, textTransform: "uppercase", letterSpacing: 1 }}>
                    Date
                  </Text>
                  <Text style={{ fontFamily: "Inter-Regular", fontSize: 14, color: foreground }}>
                    {new Date(record.terminated_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                  </Text>
                </View>

                {record.reason && (
                  <View style={{ gap: 4 }}>
                    <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: mutedForeground, textTransform: "uppercase", letterSpacing: 1 }}>
                      Reason
                    </Text>
                    <Text style={{ fontFamily: "Inter-Regular", fontSize: 14, color: foreground }}>
                      {record.reason}
                    </Text>
                  </View>
                )}

                <View style={{ gap: 4 }}>
                  <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: mutedForeground, textTransform: "uppercase", letterSpacing: 1 }}>
                    Your Email
                  </Text>
                  <Text style={{ fontFamily: "Inter-Regular", fontSize: 14, color: foreground }}>
                    {record.target_user_email || userEmail}
                  </Text>
                </View>
              </View>
            )}

            <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: mutedForeground, textAlign: "center", lineHeight: 20, marginBottom: 24 }}>
              If you think this is a mistake, please contact{" "}
              {record ? record.company_name : "your company"}{" "}
              {record?.hr_contact_email ? "HR" : record?.terminated_by_email ? "administration" : ""}.
            </Text>

            {record?.hr_contact_email && (
              <Pressable
                onPress={() => handleContactEmail(record.hr_contact_email!)}
                style={({ pressed }) => ({
                  width: "100%",
                  height: 48,
                  backgroundColor: surface,
                  borderRadius: 14,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  marginBottom: 12,
                  borderWidth: 1,
                  borderColor: border,
                  opacity: pressed ? 0.92 : 1,
                })}
              >
                <StyledFeather name="mail" size={16} color="#FF5A1F" />
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FF5A1F" }}>
                  Contact HR
                </Text>
              </Pressable>
            )}

            {record?.terminated_by_email && (
              <Pressable
                onPress={() => handleContactEmail(record.terminated_by_email)}
                style={({ pressed }) => ({
                  width: "100%",
                  height: 48,
                  backgroundColor: surface,
                  borderRadius: 14,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  marginBottom: 24,
                  borderWidth: 1,
                  borderColor: border,
                  opacity: pressed ? 0.92 : 1,
                })}
              >
                <StyledFeather name="mail" size={16} color={foreground} />
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: foreground }}>
                  Contact Administrator
                </Text>
              </Pressable>
            )}

            <Pressable
              onPress={handleSignOut}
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
                Sign Out
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
