import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { account, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { ID, Permission, Role, Query } from "react-native-appwrite";

// ─── Configure notification behavior ─────────────────────────
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// ─── Register for push notifications ──────────────────────────
export async function registerForPushNotifications(): Promise<void> {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") return;

    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId: process.env.EXPO_PUBLIC_PROJECT_ID || "keystone",
    });
    const pushToken = tokenData.data;
    if (!pushToken) return;

    // Register with Appwrite Messaging
    try {
      await account.createPushTarget({
        targetId: ID.unique(),
        identifier: pushToken,
        providerId: Platform.OS === "ios" ? "apns" : "fcm",
      });
    } catch {
      // If createPushTarget isn't available, fall back to device_tokens table
    }

    // Store in device_tokens table
    await storeDeviceToken(pushToken);

    // Android notification channels
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "Keystone", importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250], lightColor: "#FF5A1F",
      });
      await Notifications.setNotificationChannelAsync("leave", {
        name: "Leave Requests", importance: Notifications.AndroidImportance.HIGH, lightColor: "#FF5A1F",
      });
      await Notifications.setNotificationChannelAsync("announcements", {
        name: "Announcements", importance: Notifications.AndroidImportance.DEFAULT, lightColor: "#3B82F6",
      });
      await Notifications.setNotificationChannelAsync("payroll", {
        name: "Payroll", importance: Notifications.AndroidImportance.HIGH, lightColor: "#22C55E",
      });
    }
  } catch {}
}

async function storeDeviceToken(token: string): Promise<void> {
  try {
    const user = await account.get();
    const profileResult = await tablesDB.listRows(DATABASE_ID, "users", [Query.equal("$id", user.$id), Query.limit(1)]);
    if (profileResult.rows.length === 0) return;
    const profile = profileResult.rows[0] as any;

    const existing = await tablesDB.listRows(DATABASE_ID, "device_tokens", [
      Query.equal("user_id", user.$id), Query.equal("expo_token", token), Query.limit(1),
    ]);

    if (existing.rows.length > 0) {
      await tablesDB.updateRow(DATABASE_ID, "device_tokens", (existing.rows[0] as any).$id, {
        is_active: true, updated_at: new Date().toISOString(),
      });
    } else {
      await tablesDB.createRow(DATABASE_ID, "device_tokens", ID.unique(), {
        company_id: profile.company_id, user_id: user.$id, expo_token: token,
        platform: Platform.OS, is_active: true,
        created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
      }, [
        Permission.read(Role.user(user.$id)),
        Permission.read(Role.team(profile.company_id, ["hr", "administrator", "owner"])),
        Permission.update(Role.user(user.$id)),
        Permission.delete(Role.user(user.$id)),
        Permission.delete(Role.team(profile.company_id, "owner")),
      ]);
    }
  } catch {}
}

export async function deactivateDeviceToken(): Promise<void> {
  try {
    const user = await account.get();
    const tokens = await tablesDB.listRows(DATABASE_ID, "device_tokens", [
      Query.equal("user_id", user.$id), Query.equal("is_active", true),
    ]);
    for (const token of tokens.rows) {
      await tablesDB.updateRow(DATABASE_ID, "device_tokens", (token as any).$id, {
        is_active: false, updated_at: new Date().toISOString(),
      });
    }
  } catch {}
}

export function setupNotificationTapHandler(navigate: (route: string) => void) {
  Notifications.addNotificationResponseReceivedListener((response) => {
    const data = response.notification.request.content.data;
    if (data?.type === "leave_request" || data?.type === "leave_approved" || data?.type === "leave_rejected") {
      navigate("/(tabs)/calendar");
    } else if (data?.type === "announcement") {
      navigate("/(tabs)/announcements");
    } else if (data?.type === "payslip_ready") {
      navigate("/(helper)/payroll");
    } else if (data?.type === "onboarding_task") {
      navigate("/(hr)/onboarding");
    } else {
      navigate("/(settings)/notifications");
    }
  });
}

export async function checkInitialNotification(navigate: (route: string) => void) {
  const lastNotification = await Notifications.getLastNotificationResponseAsync();
  if (lastNotification) {
    const data = lastNotification.notification.request.content.data;
    if (data?.type === "leave_request" || data?.type === "leave_approved" || data?.type === "leave_rejected") {
      navigate("/(tabs)/calendar");
    } else if (data?.type === "announcement") {
      navigate("/(tabs)/announcements");
    } else if (data?.type === "payslip_ready") {
      navigate("/(helper)/payroll");
    } else {
      navigate("/(settings)/notifications");
    }
  }
}
