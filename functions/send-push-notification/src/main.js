import { Client, TablesDB, Query } from "node-appwrite";

const DB_ID = process.env.APPWRITE_DATABASE_ID || "69930d6100289effdb90";

export default async ({ req, res, log, error }: any) => {
  const event = req.headers["x-appwrite-event"];
  const eventData = req.bodyJson || {};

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

  const apiKey = req.headers["x-appwrite-key"];
  if (!apiKey) {
    return res.status(401).json({ ok: false, error: "missing x-appwrite-key header" });
  }

  try {
    const client = new Client()
      .setEndpoint(process.env.APPWRITE_ENDPOINT || "https://fra.cloud.appwrite.io/v1")
      .setProject(process.env.APPWRITE_PROJECT_ID || "698a0975000d2b5a47df")
      .setKey(apiKey);

    const tablesDB = new TablesDB(client);

    const tokensResult = await tablesDB.listRows({
      databaseId: DB_ID,
      tableId: "device_tokens",
      queries: [
        Query.equal("user_id", targetUserId),
        Query.equal("is_active", true),
        Query.limit(10),
      ],
    });

    if (tokensResult.rows.length === 0) {
      return res.json({ ok: true, skipped: "no active device tokens" });
    }

    const expoTokens = (tokensResult.rows as any[]).map((d) => d.expo_token).filter(Boolean);
    if (expoTokens.length === 0) {
      return res.json({ ok: true, skipped: "no expo tokens" });
    }

    let sentCount = 0;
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
        sentCount++;
      } catch (err: any) {
        log?.(`Failed to send to token ${token}: ${err?.message || err}`);
      }
    }

    return res.json({ ok: true, sent: true, method: "expo-relay", count: sentCount });
  } catch (err: any) {
    error?.(`send-push-notification error: ${err?.message || err}`);
    return res.status(500).json({ ok: false, error: err?.message || "internal error" });
  }
};
