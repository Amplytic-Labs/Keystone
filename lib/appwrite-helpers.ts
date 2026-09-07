import { Permission, Role } from "react-native-appwrite";

export type TeamAction = "read" | "update" | "delete" | "create";

export function teamPermission(action: TeamAction, companyId: string, roles: string[]): string[] {
  const perm = Permission[action];
  const out: string[] = [];
  for (const r of roles) out.push(perm(Role.team(companyId, r)));
  return out;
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
