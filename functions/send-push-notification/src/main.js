/**
 * Cloud Function: send-push-notification
 * Trigger: Event — databases.{DB_ID}.tables.notifications.rows.*.create
 * 
 * When a new notification row is created, this CF:
 * 1. Looks up the target user's active device tokens
 * 2. Sends a push notification via Appwrite Messaging (messaging.createPush)
 * 3. The push appears in the OS notification area (not just in-app)
 */

const { Client, Databases, Messaging, Query } = require("node-appwrite");

const client = new Client()
  .setEndpoint(process.env.APPWRITE_ENDPOINT || "https://cloud.appwrite.io/v1")
  .setProject(process.env.APPWRITE_PROJECT_ID || "698a0975000d2b5a47df")
  .setKey(process.env.APPWRITE_API_KEY);

const databases = new Databases(client);
const messaging = new Messaging(client);

const DB_ID = process.env.APPWRITE_DATABASE_ID || "69930d6100289effdb90";

module.exports = async function (req, res) {
  const event = req.headers["x-appwrite-event"];
  const eventData = JSON.parse(req.body || "{}");

  // Only handle notification creation events
  if (!event || !event.includes("notifications") || !event.includes("create")) {
    return res.json({ ok: true, skipped: "not a notification create event" });
  }

  const notification = eventData;
  const targetUserId = notification.target_user_id;
  const title = notification.title || "Keystone";
  const body = notification.body || "";
  const type = notification.type || "default";
  const notificationId = notification.$id;
  const companyId = notification.company_id;

  if (!targetUserId) {
    return res.json({ ok: true, skipped: "no target user" });
  }

  try {
    // Step 1: Get active device tokens for the target user
    const tokensResult = await databases.listDocuments(DB_ID, "device_tokens", [
      Query.equal("user_id", targetUserId),
      Query.equal("is_active", true),
      Query.limit(10),
    ]);

    if (tokensResult.documents.length === 0) {
      return res.json({ ok: true, skipped: "no active device tokens" });
    }

    // Step 2: Get push targets from Appwrite Messaging for this user
    let pushTargets = [];
    try {
      const targetsResult = await messaging.listTargets({
        queries: [Query.equal("target_id", targetUserId), Query.limit(10)],
      });
      pushTargets = targetsResult.targets || [];
    } catch {
      // messaging.listTargets might not be available — fall back to expo-server-sdk
    }

    // Step 3: Send push notification via Appwrite Messaging
    if (pushTargets.length > 0) {
      // Use Appwrite Messaging to send the push
      const message = await messaging.createPush({
        title: title,
        body: body,
        data: {
          type: type,
          notification_id: notificationId,
          company_id: companyId,
        },
        targets: pushTargets.map((t: any) => t.$id),
      });
      return res.json({ ok: true, sent: true, messageId: message.$id });
    }

    // Step 4: Fallback — if no Appwrite Messaging targets, try Expo Push API
    // This uses the expo_token stored in device_tokens table
    const expoTokens = tokensResult.documents.map((d: any) => d.expo_token).filter(Boolean);
    if (expoTokens.length === 0) {
      return res.json({ ok: true, skipped: "no expo tokens either" });
    }

    // Send via Expo Push API (HTTP)
    for (const token of expoTokens) {
      try {
        await fetch("https://exp.host/--/api/v2/push/send", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json",
          },
          body: JSON.stringify({
            to: token,
            title: title,
            body: body,
            data: {
              type: type,
              notification_id: notificationId,
              company_id: companyId,
            },
            sound: "default",
            badge: 1,
          }),
        });
      } catch (err) {
        // Continue with other tokens
      }
    }

    return res.json({ ok: true, sent: true, method: "expo-relay", count: expoTokens.length });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
};
