import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "expo-router";
import { Client, Account, Teams, TablesDB, Storage, Query, ID } from "react-native-appwrite";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface SessionUser {
  $id: string;
  email: string;
  name: string;
}

export interface SessionProfile {
  $id: string;
  email: string;
  full_name: string;
  avatar_file_id: string | null;
  company_id: string;
  job_title: string | null;
  level: number | null;
  reports_to: string | null;
  department_id: string | null;
  location_id: string | null;
  employment_type: string | null;
  employment_status: string;
  join_date: string | null;
  exit_date: string | null;
}

export interface SessionCompany {
  $id: string;
  name: string;
  plan_tier: "free" | "starter" | "pro" | "enterprise";
  plan_status: string;
  employee_cap: number;
  storage_cap_bytes: number;
  storage_used_bytes: number;
  owner_pending_email: string | null;
  setup_status: "pending" | "complete";
  setup_completed_at: string | null;
}

export interface SessionContextType {
  // Identity
  user: SessionUser | null;
  loading: boolean;

  // Tenant
  activeTenantId: string | null;
  company: SessionCompany | null;

  // Role (per active tenant)
  roles: string[];
  isOwner: boolean;
  isAdministrator: boolean;
  isHR: boolean;
  isManager: boolean;
  isEmployee: boolean;

  // Team membership ID — used for Role.member(membershipId) permissions.
  // Per Appwrite docs (https://appwrite.io/docs/advanced/security/permissions):
  //   "Role.member([MEMBERSHIP_ID]) — Grants access to a specific member of a
  //    team. When the member is removed from the team, they will no longer
  //    have access."
  // This is preferred over Role.user(userId) for self-only row permissions
  // (notifications, payslips, documents, leave_requests) because deleting
  // the team membership (e.g. during offboarding) auto-revokes access to
  // every row that referenced the membership — no row permission rewriting
  // needed. For a company with millions of historical payslips, this is the
  // difference between a 30s offboarding and an impossible one.
  membershipId: string | null;

  // User profile
  profile: SessionProfile | null;

  // Tier / features
  planTier: "free" | "starter" | "pro" | "enterprise";
  enabledFeatures: string[];
  enabledLevels: number[];

  // Direct reports (for managers)
  directReports: string[];

  // Actions
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}

// ─── Appwrite client (shared) ────────────────────────────────────────────────

export const appwriteClient = new Client()
  .setEndpoint(process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT || "https://fra.cloud.appwrite.io/v1")
  .setProject(process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID || "698a0975000d2b5a47df");

export const account = new Account(appwriteClient);
export const teams = new Teams(appwriteClient);
export const tablesDB = new TablesDB(appwriteClient);
export const storage = new Storage(appwriteClient);

export const DATABASE_ID = "69930d6100289effdb90";

// ─── Context ─────────────────────────────────────────────────────────────────

const SessionContext = createContext<SessionContextType>({
  user: null,
  loading: true,
  activeTenantId: null,
  company: null,
  roles: [],
  isOwner: false,
  isAdministrator: false,
  isHR: false,
  isManager: false,
  isEmployee: false,
  membershipId: null,
  profile: null,
  planTier: "free",
  enabledFeatures: [],
  enabledLevels: [],
  directReports: [],
  refresh: async () => {},
  signOut: async () => {},
});

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within a SessionProvider");
  return ctx;
}

// ─── Provider ────────────────────────────────────────────────────────────────

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTenantId, setActiveTenantId] = useState<string | null>(null);
  const [company, setCompany] = useState<SessionCompany | null>(null);
  const [roles, setRoles] = useState<string[]>([]);
  const [membershipId, setMembershipId] = useState<string | null>(null);
  const [profile, setProfile] = useState<SessionProfile | null>(null);
  const [enabledFeatures, setEnabledFeatures] = useState<string[]>([]);
  const [enabledLevels, setEnabledLevels] = useState<number[]>([]);
  const [directReports, setDirectReports] = useState<string[]>([]);

  const loadSession = useCallback(async () => {
    try {
      // Step 1: Check if user is authenticated
      const currentUser = await account.get();

      // Step 2: List teams (must be exactly 1 — no multi-team)
      const teamList = await teams.list({});
      if (teamList.total === 0) {
        // User has no team membership. Two possible causes:
        //
        //  (a) Orphaned registration — they completed Step 1 of
        //      company-register.tsx (account.create) but Step 4 (the
        //      /api/auth/register-company call) failed. Their Appwrite
        //      account exists with no team. They should be routed back
        //      to the "Complete company setup" wizard (skip Step 1,
        //      go straight to the company form).
        //
        //  (b) Real termination — they were previously in a team and
        //      were removed via offboarding. The offboarding flow writes
        //      a row to termination_records with target_user_id = their $id.
        //      They should land on /terminated which shows the termination
        //      details + contact info.
        //
        // Differentiate by querying termination_records. If a record exists
        // for this user, it's case (b). Otherwise, it's case (a) — resumable.
        //
        // NOTE: this query runs as the user (their JWT). The termination_records
        // table has per-row RLS Role.user(targetUserId) so they can read their
        // own record. If the query fails for any reason (e.g. table missing,
        // RLS misconfig), default to RESUMABLE — better to send an orphaned
        // user back to setup than to wrongly tell a real orphan they're
        // "terminated" with no record to show.
        let isTerminated = false;
        try {
          const termResult = await tablesDB.listRows({
            databaseId: DATABASE_ID,
            tableId: "termination_records",
            queries: [
              Query.equal("target_user_id", currentUser.$id),
              Query.orderDesc("terminated_at"),
              Query.limit(1),
            ],
          });
          isTerminated = termResult.rows.length > 0;
        } catch {
          // Couldn't query termination_records — assume resumable.
          isTerminated = false;
        }

        if (isTerminated) {
          router.replace("/(auth)/terminated");
        } else {
          // Resumable flow: send them back to company-register. The
          // screen detects the existing session and skips account
          // creation (Steps 1-3) — goes straight to the company form.
          router.replace("/(auth)/company-register");
        }
        return;
      }

      // Now safe to set user — we know they have a valid team membership.
      const sessionUser: SessionUser = {
        $id: currentUser.$id,
        email: currentUser.email,
        name: currentUser.name,
      };
      setUser(sessionUser);

      // Multi-team is not allowed — if >1, pick the first and log a warning
      // (This shouldn't happen due to accept-invite check, but handle gracefully)
      const teamId = teamList.teams[0].$id;
      setActiveTenantId(teamId);

      // Step 3: Get the user's membership + roles in this team
      const membershipList = await teams.listMemberships({ teamId });
      const userMembership = membershipList.memberships.find(
        (m: any) => m.userId === currentUser.$id
      );
      // If the user is not a member of this team, redirect to terminated.
      // Previously defaulted to ["employee"] which granted unauthorized
      // access to a team the user doesn't belong to.
      if (!userMembership) {
        router.replace("/(auth)/terminated");
        return;
      }
      const userRoles: string[] = userMembership.roles || ["employee"];
      setRoles(userRoles);
      // Capture the membership ID — used for Role.member(membershipId) so
      // deleting this team membership auto-revokes access to all self-only
      // rows (notifications, payslips, documents, leave_requests, etc.).
      setMembershipId(userMembership?.$id || null);

      // ─── BATCH STEPS 4-6 into a single round-trip ─────────────────────
      // Previously these were 4 sequential listRows calls (profile → company →
      // prefs → direct reports). Each call is ~150-300ms latency to Appwrite
      // Cloud = ~1s of pure latency on every app launch. Running them in
      // parallel cuts this to ~300ms.
      //
      // NOTE: direct_reports is NOT fetched on login anymore — it's lazy-fetched
      // by the dashboard screen when needed (useCachedQuery("users", [...reports_to...]))
      // This saves 1 read per login for every manager/HR/admin/owner.
      const batchPromises: Promise<any>[] = [
        // Step 4: user profile
        tablesDB.listRows({
          databaseId: DATABASE_ID,
          tableId: "users",
          queries: [
            Query.equal("$id", currentUser.$id),
            Query.equal("company_id", teamId),
            Query.limit(1),
          ],
        }),
        // Step 5: company info
        tablesDB.listRows({
          databaseId: DATABASE_ID,
          tableId: "companies",
          queries: [Query.equal("$id", teamId), Query.limit(1)],
        }),
        // Step 6: company preferences (features + levels)
        tablesDB.listRows({
          databaseId: DATABASE_ID,
          tableId: "company_preferences",
          queries: [Query.equal("company_id", teamId), Query.limit(1)],
        }),
      ];
      // Use allSettled so a single failure (e.g. company_preferences not yet
      // created during initial setup) doesn't reject the entire batch.
      const [profileSettled, companySettled, prefsSettled] =
        await Promise.allSettled(batchPromises);

      const profileResult = profileSettled.status === "fulfilled" ? profileSettled.value : { rows: [] };
      const companyResult = companySettled.status === "fulfilled" ? companySettled.value : { rows: [] };
      const prefsResult = prefsSettled.status === "fulfilled" ? prefsSettled.value : { rows: [] };

      if (profileResult.rows.length > 0) {
        const p = profileResult.rows[0];
        setProfile({
          $id: p.$id,
          email: p.email,
          full_name: p.full_name,
          avatar_file_id: p.avatar_file_id,
          company_id: p.company_id,
          job_title: p.job_title,
          level: p.level,
          reports_to: p.reports_to,
          department_id: p.department_id,
          location_id: p.location_id,
          employment_type: p.employment_type,
          employment_status: p.employment_status,
          join_date: p.join_date,
          exit_date: p.exit_date,
        });
      }

      if (companyResult.rows.length > 0) {
        const c = companyResult.rows[0];
        setCompany({
          $id: c.$id,
          name: c.name,
          plan_tier: c.plan_tier || "free",
          plan_status: c.plan_status || "active",
          employee_cap: c.employee_cap || 5,
          storage_cap_bytes: c.storage_cap_bytes || 104857600,
          storage_used_bytes: c.storage_used_bytes || 0,
          owner_pending_email: c.owner_pending_email || null,
          setup_status: c.setup_status || "pending",
          setup_completed_at: c.setup_completed_at || null,
        });
      }

      if (prefsResult.rows.length > 0) {
        const prefs = prefsResult.rows[0];
        try {
          setEnabledFeatures(
            typeof prefs.enabled_features === "string"
              ? JSON.parse(prefs.enabled_features)
              : prefs.enabled_features || []
          );
        } catch { setEnabledFeatures([]); }
        try {
          setEnabledLevels(
            typeof prefs.enabled_levels === "string"
              ? JSON.parse(prefs.enabled_levels)
              : prefs.enabled_levels || [0, 3, 5, 11]
          );
        } catch { setEnabledLevels([0, 3, 5, 11]); }
      }

      // ─── Fetch direct reports for managerial roles ────────────────────
      // This is needed by multiple screens (expenses, travel, dashboard) to
      // filter "my reports" data. We fetch it here so it's available in the
      // context immediately — screens don't need to each do their own query.
      const isManagerial = userRoles.some((r) =>
        ["manager", "hr", "administrator", "owner"].includes(r)
      );
      if (isManagerial) {
        try {
          const reportsResult = await tablesDB.listRows({
            databaseId: DATABASE_ID,
            tableId: "users",
            queries: [
              Query.equal("company_id", teamId),
              Query.equal("reports_to", currentUser.$id),
              Query.equal("employment_status", "active"),
              Query.limit(25),
            ],
          });
          setDirectReports(reportsResult.rows.map((d: any) => d.$id));
        } catch {}
      }

      // Step 8: Register for push notifications (OS-level) — async, don't block
      try {
        const { registerForPushNotifications } = await import("@/lib/notifications/push");
        // Fire and forget — pass user + companyId so push.ts doesn't have to
        // re-fetch them (saves 2 reads: account.get + listRows(users))
        registerForPushNotifications({
          userId: currentUser.$id,
          companyId: teamId,
          membershipId: userMembership?.$id || null,
        }).catch(() => {});
      } catch {
        // Push registration failed — non-critical
      }
    } catch (err: any) {
      // 401 = not authenticated → clear session, let user see login screen
      // 403 = forbidden (terminated) → redirect to terminated screen
      // Other errors (network, 500, 429) → keep existing session, don't clear
      if (err.code === 401) {
        setUser(null);
        setActiveTenantId(null);
        setMembershipId(null);
        setProfile(null);
        setRoles([]);
        setCompany(null);
      } else if (err.code === 403) {
        router.replace("/(auth)/terminated");
      }
      // For other errors, keep showing whatever data we have — don't clear.
      // The user may be on a flaky network; clearing their session would
      // force them to re-login unnecessarily.
    } finally {
      setLoading(false);
    }
  }, [router]);

  const refreshInProgress = useRef(false);
  const refresh = useCallback(async () => {
    // Prevent concurrent refresh calls — if a refresh is already in
    // progress, wait for it instead of starting another one.
    if (refreshInProgress.current) return;
    refreshInProgress.current = true;
    setLoading(true);
    await loadSession();
    refreshInProgress.current = false;
  }, [loadSession]);

  const signOut = useCallback(async () => {
    // Deactivate device token (stop push notifications for this device).
    // Pass ctx so deactivateDeviceToken can use updateRows (batch) and skip
    // the account.get + listRows(users) reads — we already have them.
    try {
      const { deactivateDeviceToken } = await import("@/lib/notifications/push");
      await deactivateDeviceToken(
        user?.$id
          ? {
              userId: user.$id,
              companyId: activeTenantId || "",
              membershipId: membershipId,
            }
          : undefined
      );
    } catch {
      // Non-critical
    }
    try {
      await account.deleteSession({ sessionId: "current" });
    } catch {
      // Ignore errors — session might already be invalid
    }
    // Clear local SQLite cache
    try {
      const { dropCacheDb } = await import("@/lib/local-cache/db");
      await dropCacheDb();
    } catch {
      // Cache might not be initialized yet
    }
    setUser(null);
    setActiveTenantId(null);
    setMembershipId(null);
    setProfile(null);
    setRoles([]);
    setCompany(null);
    router.replace("/(auth)/login");
  }, [router, user, activeTenantId, membershipId]);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  // Derived values
  const isOwner = roles.includes("owner");
  const isAdministrator = roles.includes("administrator");
  const isHR = roles.includes("hr");
  const isManager = roles.includes("manager");
  const isEmployee = roles.includes("employee") || roles.length === 0;

  const planTier = company?.plan_tier || "free";

  const value: SessionContextType = {
    user,
    loading,
    activeTenantId,
    company,
    roles,
    isOwner,
    isAdministrator,
    isHR,
    isManager,
    isEmployee,
    membershipId,
    profile,
    planTier,
    enabledFeatures,
    enabledLevels,
    directReports,
    refresh,
    signOut,
  };

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
