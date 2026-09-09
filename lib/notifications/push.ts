import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { account, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { ID, Permission, Role, Query } from "react-native-appwrite";
import { teamPermission, teamAllRoles, teamOwnerOnly, selfPermission } from "@/lib/appwrite-helpers";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/**
 * Optional context passed by the caller (SessionProvider) to avoid re-fetching
 * the user + companyId + membershipId we already have. Saves 2 reads
 * (account.get + listRows(users)) on every app launch.
 */
export interface PushContext {
  userId: string;
  companyId: string;
  membershipId: string | null;
}

/**
 * Register for push notifications + store the device token.
 *
 * If `ctx` is provided, uses it directly (saves 2 reads). Otherwise falls
 * back to fetching account.get() + listRows(users) — kept for backwards
 * compatibility but should be avoided in hot paths.
 */
export async function registerForPushNotifications(ctx?: PushContext): Promise<void> {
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

    await storeDeviceToken(pushToken, ctx);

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

async function storeDeviceToken(token: string, ctx?: PushContext): Promise<void> {
  try {
    let userId: string;
    let companyId: string;
    let membershipId: string | null = null;

    if (ctx) {
      // Fast path — caller already has this info, skip 2 reads
      userId = ctx.userId;
      companyId = ctx.companyId;
      membershipId = ctx.membershipId;
    } else {
      // Slow path — fetch from Appwrite (2 reads)
      const user = await account.get();
      userId = user.$id;
      const profileResult = await tablesDB.listRows({
        databaseId: DATABASE_ID, tableId: "users", queries: [
          Query.equal("$id", user.$id),
          Query.limit(1),
        ],
      });
      if (profileResult.rows.length === 0) return;
      companyId = (profileResult.rows[0] as any).company_id;
    }

    // Check if this token already exists for this user (1 read, indexed)
    const existing = await tablesDB.listRows({
      databaseId: DATABASE_ID, tableId: "device_tokens", queries: [
        Query.equal("user_id", userId),
        Query.equal("company_id", companyId),
        Query.equal("expo_token", token),
        Query.limit(1),
      ],
    });

    if (existing.rows.length > 0) {
      // Update existing — single write
      await tablesDB.updateRow({
        databaseId: DATABASE_ID, tableId: "device_tokens",
        rowId: (existing.rows[0] as any).$id,
        data: { is_active: true, updated_at: new Date().toISOString() },
      });
    } else {
      // Create new — single write, using Role.member for self-permissions
      await tablesDB.createRow({
        databaseId: DATABASE_ID, tableId: "device_tokens", rowId: ID.unique(),
        data: {
          company_id: companyId, user_id: userId, expo_token: token,
          platform: Platform.OS, is_active: true,
          created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
        },
        permissions: [
          // Self via Role.member — auto-revoked when team membership is deleted
          ...selfPermission("read", membershipId, userId),
          ...selfPermission("update", membershipId, userId),
          ...selfPermission("delete", membershipId, userId),
          ...teamPermission("read", companyId, teamAllRoles()),
          ...teamPermission("delete", companyId, teamOwnerOnly()),
        ],
      });
    }
  } catch {}
}

/**
 * Deactivate all active device tokens for the current user (called on sign-out).
 *
 * Optimization: uses `updateRows` (batch) instead of N individual `updateRow`
 * calls. A user typically has 1-3 device tokens (phone + tablet + web), so
 * the savings are small, but `updateRows` is also a single network round-trip
 * vs N round-trips — latency win matters on sign-out.
 *
 * If `ctx` is provided, skips the account.get + listRows(users) reads.
 */
export async function deactivateDeviceToken(ctx?: PushContext): Promise<void> {
  try {
    let userId: string;
    let companyId: string;

    if (ctx) {
      userId = ctx.userId;
      companyId = ctx.companyId;
    } else {
      const user = await account.get();
      userId = user.$id;
      const profileResult = await tablesDB.listRows({
        databaseId: DATABASE_ID, tableId: "users", queries: [
          Query.equal("$id", user.$id), Query.limit(1),
        ],
      });
      companyId = (profileResult.rows[0] as any)?.company_id || "";
    }

    // Deactivate all active tokens for this user.
    // react-native-appwrite (client SDK) doesn't have updateRows batch —
    // only node-appwrite does. So we fetch + loop. A user typically has
    // 1-3 tokens (phone + tablet + web), so the loop is small.
    // Fire all updateRow calls in PARALLEL via Promise.all for speed.
    const tokens = await tablesDB.listRows({
      databaseId: DATABASE_ID, tableId: "device_tokens", queries: [
        Query.equal("user_id", userId),
        Query.equal("company_id", companyId),
        Query.equal("is_active", true),
        Query.limit(20),
      ],
    });
    const nowIso = new Date().toISOString();
    await Promise.all(
      (tokens.rows as any[]).map((token) =>
        tablesDB.updateRow({
          databaseId: DATABASE_ID, tableId: "device_tokens",
          rowId: token.$id,
          data: { is_active: false, updated_at: nowIso },
        })
      )
    );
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
