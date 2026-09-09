import { Permission, Role } from "react-native-appwrite";

export type TeamAction = "read" | "update" | "delete" | "create";

/**
 * Build a list of permission strings granting `action` to each of `roles`
 * within the team `companyId`. Convenience wrapper around Permission[action]
 * + Role.team(companyId, role).
 *
 * Example:
 *   teamPermission("read", companyId, ["hr", "administrator", "owner"])
 *   // → ["read(\"team:companyId/role:hr\")", "read(\"team:companyId/role:administrator\")", "read(\"team:companyId/role:owner\")"]
 */
export function teamPermission(action: TeamAction, companyId: string, roles: string[]): string[] {
  const perm = Permission[action];
  const out: string[] = [];
  for (const r of roles) out.push(perm(Role.team(companyId, r)));
  return out;
}

/**
 * Build a self-only permission using `Role.member(membershipId)` instead of
 * `Role.user(userId)`.
 *
 * WHY Role.member instead of Role.user:
 *   Per Appwrite docs (https://appwrite.io/docs/advanced/security/permissions):
 *     "Role.member([MEMBERSHIP_ID]) — Grants access to a specific member of a
 *      team. When the member is removed from the team, they will no longer
 *      have access."
 *
 *   When you `teams.deleteMembership()`, Appwrite auto-revokes access to
 *   EVERY row whose permissions referenced that membership ID — across all
 *   tables, with zero row rewrites. For a company with millions of historical
 *   payslips/documents, this is the only sane offboarding path.
 *
 *   Role.user(userId) — by contrast — grants access forever and requires
 *   rewriting permissions on every row the user could read, which doesn't
 *   scale past a few thousand rows.
 *
 * Use this for any row that should be "self-only" readable (notifications,
 * payslips, documents, leave_requests, leave_balances, salary_changes after
 * apply, etc.).
 *
 * If membershipId is null/undefined (e.g. user not yet a team member),
 * falls back to Role.user(userId) — caller should pass userId for that case.
 */
export function selfPermission(
  action: TeamAction,
  membershipId: string | null | undefined,
  fallbackUserId?: string
): string[] {
  const perm = Permission[action];
  if (membershipId) {
    return [perm(Role.member(membershipId))];
  }
  if (fallbackUserId) {
    return [perm(Role.user(fallbackUserId))];
  }
  return [];
}

/**
 * Convenience: self read permission via membership.
 */
export function selfRead(membershipId: string | null | undefined, fallbackUserId?: string): string[] {
  return selfPermission("read", membershipId, fallbackUserId);
}

/**
 * Convenience: self read + update permission via membership (for rows the
 * user owns and can mutate, like notifications mark-as-read).
 */
export function selfReadWrite(
  membershipId: string | null | undefined,
  fallbackUserId?: string
): string[] {
  return [
    ...selfPermission("read", membershipId, fallbackUserId),
    ...selfPermission("update", membershipId, fallbackUserId),
  ];
}

export function teamAllRoles(): string[] {
  return ["hr", "administrator", "owner"];
}

export function teamAdminRoles(): string[] {
  return ["administrator", "owner"];
}

export function teamOwnerOnly(): string[] {
  return ["owner"];
}
