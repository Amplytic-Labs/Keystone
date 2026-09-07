# Keystone Cloud Functions — Separate Repo

## Structure

```
keystone-functions/
├── send-push-notification/
│   ├── src/main.js          (Appwrite 2.0 ESM, Expo Push API only)
│   └── package.json         (@keystone/cf-send-push-notification, type: module, node-appwrite)
├── auto-accrue-leave/       (scheduled: 0 0 1 * * — monthly leave accrual)
│   ├── src/main.js
│   └── package.json
├── send-pending-reminders/  (scheduled: 0 9 * * * — daily reminder emails)
│   ├── src/main.js
│   └── package.json
├── revoke-access-safety-net/ (scheduled: 0 0 * * * — daily safety net)
│   ├── src/main.js
│   └── package.json
├── bulk-import-employees/    (on-demand — called from API route for large CSVs)
│   ├── src/main.js
│   └── package.json
├── run-payroll/             (on-demand — called from API route for payroll runs)
│   ├── src/main.js
│   └── package.json
├── mark-overdue-tasks/      (scheduled: 0 0 * * * — daily overdue check)
│   ├── src/main.js
│   └── package.json
├── appwrite.config.json     (projectId, Frankfurt endpoint, all CF configs)
└── README.md
```

## send-push-notification (already built, migrate to this repo)

```javascript
// src/main.js
import { Client, TablesDB, Query } from "node-appwrite";

export default async ({ req, res, log, error }) => {
  const event = req.headers["x-appwrite-event"] || "";
  const notification = req.bodyJson || {};

  if (!event.includes("notifications") || !event.includes("create")) {
    return res.json({ ok: true, skipped: "not a notification create event" });
  }

  const targetUserId = notification.target_user_id;
  const title = notification.title || "Keystone";
  const body = notification.body || "";
  const type = notification.type || "default";
  const notificationId = notification.$id;
  const companyId = notification.company_id;

  if (!targetUserId) return res.json({ ok: true, skipped: "no target user" });

  try {
    const client = new Client()
      .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
      .setKey(req.headers["x-appwrite-key"]);
    const tablesDB = new TablesDB(client);
    const DB_ID = process.env.APPWRITE_DATABASE_ID || "69930d6100289effdb90";

    const tokensResult = await tablesDB.listRows({
      databaseId: DB_ID,
      tableId: "device_tokens",
      queries: [
        Query.equal("company_id", companyId),
        Query.equal("user_id", targetUserId),
        Query.equal("is_active", true),
        Query.limit(10),
      ],
    });

    if (tokensResult.rows.length === 0) {
      return res.json({ ok: true, skipped: "no active device tokens" });
    }

    const expoTokens = tokensResult.rows.map((r) => r.expo_token).filter(Boolean);
    if (expoTokens.length === 0) return res.json({ ok: true, skipped: "no expo tokens" });

    for (const token of expoTokens) {
      try {
        await fetch("https://exp.host/--/api/v2/push/send", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            to: token, title, body,
            data: { type, notification_id: notificationId, company_id: companyId },
            sound: "default", badge: 1,
          }),
        });
      } catch (err) { error(`Failed: ${err.message}`); }
    }

    log(`Sent ${expoTokens.length} push notification(s) via Expo`);
    return res.json({ ok: true, sent: true, count: expoTokens.length });
  } catch (err) {
    error(`Push failed: ${err.message}`);
    return res.json({ ok: false, error: err.message });
  }
};
```

```json
{
  "name": "@keystone/cf-send-push-notification",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "main": "src/main.js",
  "dependencies": { "node-appwrite": "^29.0.0" }
}
```

## appwrite.config.json

```json
{
  "projectId": "698a0975000d2b5a47df",
  "endpoint": "https://fra.cloud.appwrite.io/v1",
  "functions": [
    {
      "$id": "send-push-notification",
      "name": "send-push-notification",
      "runtime": "node-22",
      "entrypoint": "src/main.js",
      "commands": "pnpm install --frozen-lockfile",
      "path": "send-push-notification",
      "execute": ["any"],
      "events": [],
      "schedule": "",
      "timeout": 15,
      "enabled": true,
      "logging": true,
      "version": "v3"
    },
    {
      "$id": "auto-accrue-leave",
      "name": "auto-accrue-leave",
      "runtime": "node-22",
      "entrypoint": "src/main.js",
      "commands": "pnpm install --frozen-lockfile",
      "path": "auto-accrue-leave",
      "execute": ["any"],
      "events": [],
      "schedule": "0 0 1 * *",
      "timeout": 300,
      "enabled": true,
      "logging": true,
      "version": "v3"
    },
    {
      "$id": "send-pending-reminders",
      "name": "send-pending-reminders",
      "runtime": "node-22",
      "entrypoint": "src/main.js",
      "commands": "pnpm install --frozen-lockfile",
      "path": "send-pending-reminders",
      "execute": ["any"],
      "events": [],
      "schedule": "0 9 * * *",
      "timeout": 60,
      "enabled": true,
      "logging": true,
      "version": "v3"
    },
    {
      "$id": "revoke-access-safety-net",
      "name": "revoke-access-safety-net",
      "runtime": "node-22",
      "entrypoint": "src/main.js",
      "commands": "pnpm install --frozen-lockfile",
      "path": "revoke-access-safety-net",
      "execute": ["any"],
      "events": [],
      "schedule": "0 0 * * *",
      "timeout": 120,
      "enabled": true,
      "logging": true,
      "version": "v3"
    },
    {
      "$id": "bulk-import-employees",
      "name": "bulk-import-employees",
      "runtime": "node-22",
      "entrypoint": "src/main.js",
      "commands": "pnpm install --frozen-lockfile",
      "path": "bulk-import-employees",
      "execute": ["any"],
      "events": [],
      "schedule": "",
      "timeout": 300,
      "enabled": true,
      "logging": true,
      "version": "v3"
    },
    {
      "$id": "run-payroll",
      "name": "run-payroll",
      "runtime": "node-22",
      "entrypoint": "src/main.js",
      "commands": "pnpm install --frozen-lockfile",
      "path": "run-payroll",
      "execute": ["any"],
      "events": [],
      "schedule": "",
      "timeout": 300,
      "enabled": true,
      "logging": true,
      "version": "v3"
    },
    {
      "$id": "mark-overdue-tasks",
      "name": "mark-overdue-tasks",
      "runtime": "node-22",
      "entrypoint": "src/main.js",
      "commands": "pnpm install --frozen-lockfile",
      "path": "mark-overdue-tasks",
      "execute": ["any"],
      "events": [],
      "schedule": "0 0 * * *",
      "timeout": 60,
      "enabled": true,
      "logging": true,
      "version": "v3"
    }
  ]
}
```

## Deploy

Each CF is configured in Appwrite Console → Functions → Settings:
- Git settings: connect the keystone-functions repo, branch main
- Root directory: /
- Build commands: `cd <function-dir> && pnpm install --frozen-lockfile`
- Entrypoint: `<function-dir>/src/main.js`

## Scopes (per CF, least-privilege)

| CF | Scopes |
|---|---|
| send-push-notification | device_tokens.read, notifications.read |
| auto-accrue-leave | leave_balances.read, leave_balances.write |
| send-pending-reminders | leave_requests.read, notifications.read, messaging.write |
| revoke-access-safety-net | users.read, users.write, teams.read, teams.write, users.updateLabels |
| bulk-import-employees | users.write, teams.write, users.read, teams.read, users.updateLabels |
| run-payroll | payslips.write, payroll_runs.write, users.read, attendance_records.read, pay_components.read |
| mark-overdue-tasks | onboarding_tasks.read, onboarding_tasks.write |

## Environment

| Variable | Value |
|---|---|
| APPWRITE_DATABASE_ID | 69930d6100289effdb90 |
| APPWRITE_ENDPOINT | https://fra.cloud.appwrite.io/v1 |
| APPWRITE_PROJECT_ID | 698a0975000d2b5a47df |
